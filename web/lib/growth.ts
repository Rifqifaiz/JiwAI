/**
 * Sistem Tumbuh JiwAI (logika murni: dipakai di browser dan server, mudah diuji).
 * Semua fungsi menerima `now` agar tanggal bisa disimulasikan saat pengujian.
 *
 * Tahap:
 * 1 Biji          — kuis selesai (tanaman tertanam)
 * 2 Kecambah      — ≥1 skenario Lab selesai (skor berapa pun)
 * 3 Tunas         — ≥3 skenario berbeda selesai, rata-rata skor terbaik ≥60
 * 4 Tanaman Muda  — lulus skenario blind spot tanaman (latihanLabId) dengan skor ≥80
 * 5 Mekar         — ≥3 sesi Co-Pilot sebagai penolong + ≥1 Sesi Penyegaran dalam 150 hari terakhir
 * Tahap TIDAK PERNAH turun.
 */
import { getPlant } from "@/data/plants";
import { getScenarioMeta } from "@/data/scenarioMeta";
import type { PlantCode, ScenarioId } from "@/lib/types";

export type Stage = 0 | 1 | 2 | 3 | 4 | 5;

export const STAGE_NAMES: Record<Exclude<Stage, 0>, string> = {
  1: "Biji",
  2: "Kecambah",
  3: "Tunas",
  4: "Tanaman Muda",
  5: "Mekar",
};

export const REST_DAYS = 150;
export const REQUIZ_DAYS = 30;
export const MAX_LEAVES_SHOWN = 12;
export const TUNAS_MIN_SCENARIOS = 3;
export const TUNAS_MIN_AVG = 60;
export const BLIND_SPOT_PASS = 80;
export const BLOOM_HELPER_SESSIONS = 3;

const DAY = 24 * 60 * 60 * 1000;

/** Satu daun latihan = satu sesi Lab (atau Sesi Penyegaran) yang selesai dinilai. */
export interface PracticeLeaf {
  /** = jti token daun dari server (mencegah duplikasi) */
  id: string;
  scenarioId: ScenarioId;
  skor: number;
  at: string;
  /** Sesi Penyegaran (6 putaran) */
  refresh: boolean;
  /** Token bertanda tangan server; disimpan lokal agar bisa digabung ke akun saat login. */
  token?: string;
}

export interface JourneyStep {
  from: PlantCode;
  to: PlantCode;
  at: string;
}

export interface Garden {
  plantCode: PlantCode | null;
  stage: Stage;
  leaves: PracticeLeaf[];
  /** Sesi Co-Pilot sebagai penolong yang selesai (dihitung server). */
  helperSessions: number;
  plantedAt: string | null;
  lastQuizAt: string | null;
  /** Radar kuis terakhir (format ?r=) untuk kartu "Bagikan kebunku". */
  radar: string | null;
  resting: boolean;
  restingSince: string | null;
  journey: JourneyStep[];
}

export const emptyGarden = (): Garden => ({
  plantCode: null,
  stage: 0,
  leaves: [],
  helperSessions: 0,
  plantedAt: null,
  lastQuizAt: null,
  radar: null,
  resting: false,
  restingSince: null,
  journey: [],
});

const t = (iso: string | null | undefined) => (iso ? new Date(iso).getTime() : 0);
const maxStage = (a: Stage, b: Stage): Stage => (a > b ? a : b);

/** Skor terbaik per skenario (tanpa Sesi Penyegaran). */
export function bestScores(g: Pick<Garden, "leaves">): Partial<Record<ScenarioId, number>> {
  const best: Partial<Record<ScenarioId, number>> = {};
  for (const l of g.leaves) {
    if (l.refresh) continue;
    best[l.scenarioId] = Math.max(best[l.scenarioId] ?? 0, l.skor);
  }
  return best;
}

function practiceStats(g: Garden) {
  const best = bestScores(g);
  const scores = Object.values(best) as number[];
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  return { best, count: scores.length, avg };
}

const recentRefresh = (g: Garden, now: Date) =>
  g.leaves.some((l) => l.refresh && now.getTime() - t(l.at) <= REST_DAYS * DAY && t(l.at) <= now.getTime());

/** Tahap yang dicapai syarat saat ini (tanpa memperhitungkan tahap tersimpan). */
export function stageFromConditions(g: Garden, now: Date, floor: Stage = 0): Stage {
  if (!g.plantCode) return 0;
  let s: Stage = 1;
  const { best, count, avg } = practiceStats(g);
  if (g.leaves.length >= 1) s = 2;
  if (s === 2 && count >= TUNAS_MIN_SCENARIOS && avg >= TUNAS_MIN_AVG) s = 3;
  const plant = getPlant(g.plantCode);
  if (s === 3 && plant && (best[plant.latihanLabId] ?? 0) >= BLIND_SPOT_PASS) s = 4;
  // Mekar dibangun di atas Tanaman Muda (termasuk yang sudah dicapai sebelum ganti jenis)
  if (maxStage(s, floor) >= 4 && g.helperSessions >= BLOOM_HELPER_SESSIONS && recentRefresh(g, now)) s = 5;
  return s;
}

/** Kapan terakhir tanaman "disiram" (Lab / Sesi Penyegaran / tanam). */
export function lastWatered(g: Garden): number {
  return Math.max(t(g.plantedAt), ...g.leaves.map((l) => t(l.at)), 0);
}

/**
 * Hitung ulang tahap & keadaan istirahat. Tahap tidak pernah turun.
 * Istirahat dimulai setelah 150 hari tanpa Lab/Penyegaran dan hanya berakhir
 * lewat Sesi Penyegaran yang selesai sesudah istirahat dimulai.
 */
export function updateGarden(g: Garden, now: Date): Garden {
  const next: Garden = { ...g, leaves: [...g.leaves].sort((a, b) => t(a.at) - t(b.at)) };
  if (!next.plantCode) return { ...next, stage: 0, resting: false, restingSince: null };

  if (!next.resting) {
    const last = lastWatered(next);
    if (last && now.getTime() - last > REST_DAYS * DAY) {
      next.resting = true;
      next.restingSince = new Date(last + REST_DAYS * DAY).toISOString();
    }
  }
  if (next.resting && next.leaves.some((l) => l.refresh && t(l.at) >= t(next.restingSince))) {
    next.resting = false;
    next.restingSince = null;
  }
  next.stage = maxStage(next.stage, stageFromConditions(next, now, next.stage));
  return next;
}

/** Tambah daun latihan (abaikan duplikat id). */
export function addLeaf(g: Garden, leaf: PracticeLeaf, now: Date): Garden {
  if (g.leaves.some((l) => l.id === leaf.id)) return updateGarden(g, now);
  return updateGarden({ ...g, leaves: [...g.leaves, leaf] }, now);
}

export const setHelperSessions = (g: Garden, n: number, now: Date) =>
  updateGarden({ ...g, helperSessions: Math.max(g.helperSessions, n) }, now);

/** Kuis ulang: terbuka mulai tahap 4, maksimal sekali tiap 30 hari. */
export function canRequiz(g: Garden, now: Date): boolean {
  if (!g.plantCode) return true;
  if (g.stage < 4) return false;
  return !g.lastQuizAt || now.getTime() - t(g.lastQuizAt) >= REQUIZ_DAYS * DAY;
}

export function requizOpensAt(g: Garden): Date | null {
  if (!g.plantCode || g.stage < 4 || !g.lastQuizAt) return null;
  return new Date(t(g.lastQuizAt) + REQUIZ_DAYS * DAY);
}

export type QuizOutcome = "planted" | "same" | "changed" | "locked";

/**
 * Terapkan hasil kuis ke kebun. Kuis pertama menanam biji; kuis ulang hanya berlaku
 * bila `canRequiz`. Saat jenis berubah, tahap & daun dibawa dan perjalanan dicatat.
 */
export function applyQuiz(g: Garden, code: PlantCode, now: Date, radar: string | null = null): { garden: Garden; outcome: QuizOutcome } {
  const at = now.toISOString();
  if (!g.plantCode) {
    return { garden: updateGarden({ ...g, plantCode: code, plantedAt: at, lastQuizAt: at, radar }, now), outcome: "planted" };
  }
  if (!canRequiz(g, now)) return { garden: g, outcome: "locked" };
  if (g.plantCode === code) {
    return { garden: updateGarden({ ...g, lastQuizAt: at, radar: radar ?? g.radar }, now), outcome: "same" };
  }
  const journey = [...g.journey, { from: g.plantCode, to: code, at }];
  return { garden: updateGarden({ ...g, plantCode: code, lastQuizAt: at, radar: radar ?? g.radar, journey }, now), outcome: "changed" };
}

/** Mode Penolong: tahap ≥4 dan tidak sedang istirahat. */
export const helperModeOpen = (g: Garden) => g.stage >= 4 && !g.resting;

export interface NextStep {
  target: Stage | null;
  /** 0..1 */
  progress: number;
  text: string;
}

/** Progres menuju tahap berikutnya + satu kalimat syarat. */
export function nextStep(g: Garden, now: Date): NextStep {
  if (!g.plantCode) return { target: 1, progress: 0, text: "Ikuti kuis 1 menit untuk menanam bijimu." };
  const { best, count, avg } = practiceStats(g);
  switch (g.stage) {
    case 0:
    case 1:
      return { target: 2, progress: 0, text: "Selesaikan 1 skenario di Lab untuk berkecambah." };
    case 2: {
      const left = Math.max(0, TUNAS_MIN_SCENARIOS - count);
      const progress = Math.min(count / TUNAS_MIN_SCENARIOS, 1) * 0.7 + Math.min(avg / TUNAS_MIN_AVG, 1) * 0.3;
      const text =
        left > 0
          ? `Selesaikan ${left} skenario lagi dengan rata-rata skor ≥${TUNAS_MIN_AVG}.`
          : `Naikkan rata-rata skormu ke ${TUNAS_MIN_AVG} (sekarang ${Math.round(avg)}).`;
      return { target: 3, progress, text };
    }
    case 3: {
      const plant = getPlant(g.plantCode)!;
      const judul = getScenarioMeta(plant.latihanLabId)?.judul ?? plant.latihanLabId;
      const b = best[plant.latihanLabId] ?? 0;
      return {
        target: 4,
        progress: Math.min(b / BLIND_SPOT_PASS, 1),
        text: `Lulus skenario blind spot “${judul}” dengan skor ≥${BLIND_SPOT_PASS}${b ? ` (terbaikmu ${b})` : ""}.`,
      };
    }
    case 4: {
      const h = Math.min(g.helperSessions, BLOOM_HELPER_SESSIONS);
      const r = recentRefresh(g, now);
      const parts = [];
      if (h < BLOOM_HELPER_SESSIONS) parts.push(`temani ${BLOOM_HELPER_SESSIONS - h} sesi lagi di Co-Pilot`);
      if (!r) parts.push("ikuti 1 Sesi Penyegaran");
      const text = parts.length ? `${parts.join(" dan ")[0].toUpperCase()}${parts.join(" dan ").slice(1)}.` : "Hampir mekar.";
      return { target: 5, progress: (h / BLOOM_HELPER_SESSIONS) * 0.75 + (r ? 0.25 : 0), text };
    }
    default:
      return { target: null, progress: 1, text: "Tanamanmu sudah mekar. Rawat dengan Sesi Penyegaran sesekali." };
  }
}

/** Label tahap untuk kartu: "Tahap: Biji · tumbuhkan di Lab". */
export function stageLabel(stage: Stage): string {
  const s = (stage || 1) as Exclude<Stage, 0>;
  return `Tahap: ${STAGE_NAMES[s]}${s < 4 ? " · tumbuhkan di Lab" : ""}`;
}

export const leafIsBlindSpot = (g: Garden, leaf: PracticeLeaf) =>
  !!g.plantCode && getPlant(g.plantCode)?.latihanLabId === leaf.scenarioId;

/**
 * Gabungkan kebun lokal (tamu) ke kebun akun. Daun disatukan berdasarkan id;
 * identitas tanaman akun menang bila sudah ada. Tahap tidak turun.
 */
export function mergeGardens(server: Garden | null, local: Garden, now: Date): Garden {
  if (!server || !server.plantCode) {
    const base = server ?? emptyGarden();
    const leaves = unionLeaves(base.leaves, local.leaves);
    return updateGarden({ ...local, leaves, helperSessions: Math.max(base.helperSessions, local.helperSessions), stage: maxStage(base.stage, local.stage) }, now);
  }
  return updateGarden({ ...server, leaves: unionLeaves(server.leaves, local.leaves) }, now);
}

function unionLeaves(a: PracticeLeaf[], b: PracticeLeaf[]): PracticeLeaf[] {
  const map = new Map<string, PracticeLeaf>();
  for (const l of [...a, ...b]) map.set(l.id, { ...map.get(l.id), ...l });
  return [...map.values()];
}
