import "server-only";
import { z } from "zod";
import { detectCrisis, type CrisisOptions } from "@/lib/crisisRadar";
import { CRISIS_CLASSIFIER_SYSTEM } from "@/lib/prompts/crisisClassifier";
import { aiJSON } from "./claude";

export type GuardResult = "ok" | "crisis" | "unverified";

const ClassifierOut = z.object({ risiko: z.boolean() });

/**
 * Pemeriksaan krisis di server, SEBELUM teks diteruskan ke Claude.
 * Lapis 1: Radar deterministik (selalu).
 * Lapis 2 (opsional, CRISIS_AI_CHECK=on): klasifikasi intensi oleh Claude.
 *   Fail-safe: bila lapis 2 gagal/timeout → "unverified" (TIDAK diteruskan).
 */
export async function guardText(texts: string[], opts: CrisisOptions = {}): Promise<GuardResult> {
  for (const t of texts) if (detectCrisis(t, opts).flagged) return "crisis";
  if (process.env.CRISIS_AI_CHECK !== "on") return "ok";
  const joined = texts.filter(Boolean).join("\n---\n").slice(0, 6000);
  if (!joined.trim()) return "ok";
  try {
    const out = await aiJSON(ClassifierOut, {
      system: CRISIS_CLASSIFIER_SYSTEM + (opts.mode === "self" ? "\n\nPenulis berperan sebagai PENOLONG. Pertanyaan penolong tentang keamanan teman BUKAN risiko; nilai hanya pernyataan tentang diri penulis sendiri." : ""),
      messages: [{ role: "user", content: joined }],
      effort: "low",
      maxTokens: 2000,
      timeoutMs: 8000,
    });
    return out.risiko ? "crisis" : "ok";
  } catch {
    return "unverified";
  }
}
