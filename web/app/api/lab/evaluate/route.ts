/**
 * Agen B — Evaluator. Menilai transkrip dari state bertanda tangan (bukan dari klien),
 * memvalidasi keluaran dengan zod, menerbitkan token kelulusan bila skor ≥ 80,
 * dan token daun latihan untuk Sistem Tumbuh.
 */
import { z } from "zod";
import { LAB_MIN_TURNS, LAB_PASS_SCORE } from "@/data/scenarioMeta";
import { scenarioScripts } from "@/data/scenarios";
import { labEvaluatorSystem } from "@/lib/prompts/labEvaluator";
import { AiError, aiConfigured, aiJSON } from "@/lib/server/claude";
import { aiError, badRequest, limited, ok, readBody, unavailable } from "@/lib/server/http";
import { readLabState, signLeaf, signPass, turnsOf } from "@/lib/server/labState";
import { rateLimit } from "@/lib/server/rateLimit";

const Body = z.object({ state: z.string(), lang: z.enum(["id", "en"]).optional() });

const Indikator = z.number().int().min(0).max(25);
const Rapor = z.object({
  skorTotal: z.number().int().min(0).max(100),
  indikator: z.object({
    mendengarValidasi: Indikator,
    hindariMenghakimi: Indikator,
    beraniBertanya: Indikator,
    ketepatanRujukan: Indikator,
  }),
  kutipan: z
    .array(z.object({ kalimatPengguna: z.string().min(1), catatan: z.string().min(1), jenis: z.enum(["baik", "perbaiki"]) }))
    .min(2)
    .max(4),
  saranUtama: z.string().min(1),
});
export type RaporOut = z.infer<typeof Rapor>;

const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!rateLimit(req, "lab-eval", 6)) return limited();
  const body = await readBody(req, Body);
  const state = body ? readLabState(body.state) : null;
  if (!state || turnsOf(state) < LAB_MIN_TURNS) return badRequest();
  if (!aiConfigured()) return unavailable();

  const script = scenarioScripts[state.scenarioId];
  const transcript = state.transcript.map((t) => `${t.from === "penolong" ? "PENOLONG" : "TEMAN"}: ${t.text}`).join("\n");
  const userLines = state.transcript.filter((t) => t.from === "penolong").map((t) => squash(t.text));

  try {
    const raw = await aiJSON(Rapor, {
      system: labEvaluatorSystem(script, body?.lang ?? "id"),
      messages: [{ role: "user", content: `Transkrip latihan:\n\n${transcript}` }],
      effort: "medium",
      maxTokens: 16000,
      timeoutMs: 60_000,
    });

    // Kutipan harus benar-benar kalimat pengguna
    const kutipan = raw.kutipan.filter((k) => {
      const q = squash(k.kalimatPengguna);
      return q.length > 0 && userLines.some((u) => u.includes(q) || (u.length >= 8 && q.includes(u)));
    });
    if (kutipan.length === 0) return aiError();

    // Skor total = jumlah indikator; ≥80 hanya bila keempat indikator terpenuhi (≥15/25)
    const ind = raw.indikator;
    let skorTotal = ind.mendengarValidasi + ind.hindariMenghakimi + ind.beraniBertanya + ind.ketepatanRujukan;
    if (Object.values(ind).some((v) => v < 15)) skorTotal = Math.min(skorTotal, LAB_PASS_SCORE - 1);
    const lulus = skorTotal >= LAB_PASS_SCORE;

    const rapor: RaporOut = { ...raw, skorTotal, kutipan };
    const refresh = !!state.refresh;
    // Sertifikat hanya dari latihan penuh; Sesi Penyegaran tetap menumbuhkan daun.
    const passToken = lulus && !refresh ? signPass({ jti: crypto.randomUUID(), scenarioId: state.scenarioId, skor: skorTotal }) : null;
    const leaf = { jti: state.sid, scenarioId: state.scenarioId, skor: skorTotal, refresh, at: new Date().toISOString() };
    return ok({
      rapor,
      lulus,
      passToken,
      scenarioId: state.scenarioId,
      refresh,
      leaf: { id: leaf.jti, scenarioId: leaf.scenarioId, skor: leaf.skor, refresh, at: leaf.at, token: signLeaf(leaf) },
    });
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
    return aiError();
  }
}
