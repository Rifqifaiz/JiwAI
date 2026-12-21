/**
 * Saran Tanaman Kecil AI (Co-Pilot Empati & Lab Penjaga Sebaya).
 * AI HANYA memberi saran balasan di layar penolong — tidak pernah mengirim pesan ke lawan bicara.
 */
import { z } from "zod";
import { whisperSystem } from "@/lib/prompts/whisper";
import { AiError, aiConfigured, aiJSON } from "@/lib/server/claude";
import { guardText } from "@/lib/server/guard";
import { aiError, badRequest, crisis, limited, ok, readBody, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";

const Body = z.object({
  topic: z.string().trim().max(120).optional(),
  draft: z.string().trim().max(800).optional(),
  recent: z
    .array(z.object({ from: z.enum(["seeker", "helper"]), text: z.string().trim().min(1).max(1000) }))
    .min(1)
    .max(8),
  lang: z.enum(["id", "en"]).optional(),
});

const Out = z.object({
  peringatan: z.enum(["toxic_positivity", "menghakimi", "terlalu_cepat_solusi", "batas_diri"]).optional(),
  saran: z.string().min(4).max(260),
  pilihan: z.array(z.string().min(4).max(260)).min(1).max(3),
  contohKalimat: z.string().max(260).optional(),
});

export const maxDuration = 30;

export async function POST(req: Request) {
  if (!rateLimit(req, "copilot-assist", 35)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  if (!aiConfigured()) return unavailable();

  // Radar Krisis memeriksa pesan curhatan (mode penuh) dan draf penolong (mode self)
  const seekerTexts = body.recent.filter((m) => m.from === "seeker").map((m) => m.text);
  const g1 = await guardText(seekerTexts);
  if (g1 === "crisis") return crisis();
  if (body.draft) {
    const g2 = await guardText([body.draft], { mode: "self" });
    if (g2 === "crisis") return crisis();
    if (g2 === "unverified") return unverified();
  }
  if (g1 === "unverified") return unverified();

  const convo = body.recent
    .map((m) => `${m.from === "seeker" ? "TEMAN" : "PENOLONG"}: ${m.text}`)
    .join("\n");
  const topicLine = body.topic ? `Topik: ${body.topic}\n` : "";
  const draftLine = body.draft
    ? `DRAF penolong yang belum dikirim:\n${body.draft}`
    : "DRAF penolong: (kosong — penolong sedang bingung harus membalas apa, bantu beri 2 ide balasan yang hangat dan aman).";

  try {
    const out = await aiJSON(Out, {
      system: whisperSystem(body.lang ?? "id"),
      messages: [{ role: "user", content: `${topicLine}Pesan terakhir:\n${convo}\n\n${draftLine}` }],
      effort: "low",
      maxTokens: 2500,
      timeoutMs: 12_000,
    });
    const pilihan = out.pilihan.map((s) => s.trim()).filter(Boolean).slice(0, 2);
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
