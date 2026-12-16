import "server-only";
import { getScenarioMeta } from "@/data/scenarioMeta";
import type { ScenarioId } from "@/lib/types";
import { sign, verify } from "./sign";

/**
 * State sesi Lab yang dihitung & dijaga server (tingkat keterbukaan 0–5, transkrip, putaran).
 * Dikirim ke klien sebagai token bertanda tangan agar tidak bisa diubah, dan tetap berjalan
 * di hosting serverless (tanpa memori bersama).
 */
export interface LabTurn {
  from: "penolong" | "teman";
  text: string;
}
export interface LabState {
  sid: string;
  scenarioId: ScenarioId;
  keterbukaan: number;
  transcript: LabTurn[];
}

const TTL = 60 * 60 * 2; // 2 jam

export function newLabState(scenarioId: ScenarioId): LabState {
  const meta = getScenarioMeta(scenarioId)!;
  return {
    sid: crypto.randomUUID(),
    scenarioId,
    keterbukaan: scenarioId === "capek-hidup" || scenarioId === "rundung-medsos" ? 1 : 2,
    transcript: [{ from: "teman", text: meta.pembuka }],
  };
}

export const signLabState = (s: LabState) => sign(s, TTL);
export const readLabState = (token: string | undefined) => verify<LabState>(token);
export const turnsOf = (s: LabState) => s.transcript.filter((t) => t.from === "penolong").length;

/** Token kelulusan (untuk menerbitkan sertifikat), sekali pakai lewat `jti`. */
export interface PassToken {
  jti: string;
  scenarioId: ScenarioId;
  skor: number;
}
export const signPass = (p: PassToken) => sign(p, 60 * 60 * 24 * 7);
export const readPass = (token: string | undefined) => verify<PassToken>(token);
