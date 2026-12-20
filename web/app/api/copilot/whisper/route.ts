/**
 * Bisikan Pelatih: hanya untuk penolong yang sah dalam sesi aktif.
 * AI TIDAK PERNAH mengirim pesan ke pencari cerita; hasil hanya tampil di layar penolong.
 */
import { z } from "zod";
import { WHISPER_SYSTEM } from "@/lib/prompts/whisper";
import { AiError, aiConfigured, aiJSON } from "@/lib/server/claude";
import { readKey } from "@/lib/server/copilot";
import { guardText } from "@/lib/server/guard";
import { aiError, badRequest, crisis, forbidden, limited, ok, readBody, unauthorized, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { userFromRequest } from "@/lib/server/supabase";

const Body = z.object({
  key: z.string(),
  draft: z.string().trim().min(2).max(800),
  recent: z.array(z.object({ from: z.enum(["seeker", "helper"]), text: z.string().max(1000) })).max(6),
});

const Out = z.object({
  peringatan: z.enum(["toxic_positivity", "menghakimi", "terlalu_cepat_solusi", "batas_diri"]).optional(),
  saran: z.string().min(2).max(200),
  contohKalimat: z.string().max(240).optional(),
});

export const maxDuration = 30;

export async function POST(req: Request) {
  if (!rateLimit(req, "whisper", 40)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  if (!aiConfigured()) return unavailable();
  const user = await userFromRequest(req);
  if (!user) return unauthorized();
  const key = readKey(body.key);
  if (!key || key.role !== "helper" || key.uid !== user.id) return forbidden();

  // Radar: pesan pencari (mode penuh) dan draf penolong (mode self)
  const seekerTexts = body.recent.filter((m) => m.from === "seeker").map((m) => m.text);
  const g1 = await guardText(seekerTexts);
  if (g1 === "crisis") return crisis();
  const g2 = await guardText([body.draft], { mode: "self" });
  if (g2 === "crisis") return crisis();
  if (g1 === "unverified" || g2 === "unverified") return unverified();

  const convo = body.recent.map((m) => `${m.from === "seeker" ? "TEMAN" : "PENOLONG"}: ${m.text}`).join("\n");
  try {
    const out = await aiJSON(Out, {
      system: WHISPER_SYSTEM,
      messages: [{ role: "user", content: `Pesan terakhir:\n${convo || "(belum ada)"}\n\nDRAF penolong:\n${body.draft}` }],
      effort: "low",
      maxTokens: 2000,
      timeoutMs: 10_000,
    });
    return ok(out);
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
    return aiError();
  }
}
