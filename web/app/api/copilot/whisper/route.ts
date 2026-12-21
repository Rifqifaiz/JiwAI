/**
 * Bisikan Pelatih: hanya untuk penolong yang sah dalam sesi aktif (mode Supabase).
 * AI TIDAK PERNAH mengirim pesan ke pencari cerita; hasil hanya tampil di layar penolong.
 * Mendukung draf kosong (ketika penolong bingung harus menjawab apa).
 */
import { z } from "zod";
import { whisperSystem } from "@/lib/prompts/whisper";
import { AiError, aiConfigured, aiJSON } from "@/lib/server/claude";
import { readKey } from "@/lib/server/copilot";
import { guardText } from "@/lib/server/guard";
import { aiError, badRequest, crisis, forbidden, limited, ok, readBody, unauthorized, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { userFromRequest } from "@/lib/server/supabase";

const Body = z.object({
  key: z.string(),
  draft: z.string().trim().max(800).optional(),
  recent: z.array(z.object({ from: z.enum(["seeker", "helper"]), text: z.string().max(1000) })).max(8),
  lang: z.enum(["id", "en"]).optional(),
});

const Out = z.object({
  peringatan: z.enum(["toxic_positivity", "menghakimi", "terlalu_cepat_solusi", "batas_diri"]).optional(),
  saran: z.string().min(4).max(260),
  pilihan: z.array(z.string().min(4).max(260)).min(1).max(3).optional(),
  contohKalimat: z.string().max(260).optional(),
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
  if (body.draft) {
    const g2 = await guardText([body.draft], { mode: "self" });
    if (g2 === "crisis") return crisis();
    if (g2 === "unverified") return unverified();
  }
  if (g1 === "unverified") return unverified();

  const convo = body.recent.map((m) => `${m.from === "seeker" ? "TEMAN" : "PENOLONG"}: ${m.text}`).join("\n");
  const draftLine = body.draft
    ? `DRAF penolong:\n${body.draft}`
    : "DRAF penolong: (kosong — penolong sedang bingung harus menjawab apa, bantu beri 2 ide balasan yang hangat dan aman).";

  try {
    const out = await aiJSON(Out, {
      system: whisperSystem(body.lang ?? "id"),
      messages: [{ role: "user", content: `Pesan terakhir:\n${convo || "(belum ada)"}\n\n${draftLine}` }],
      effort: "low",
      maxTokens: 2500,
      timeoutMs: 12_000,
    });
    const pilihan = (out.pilihan ?? (out.contohKalimat ? [out.contohKalimat] : []))
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 2);
    return ok({
      peringatan: out.peringatan,
      saran: out.saran.trim(),
      pilihan,
      contohKalimat: out.contohKalimat?.trim() || pilihan[0],
    });
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
    return aiError();
  }
}
