import "server-only";
import { emptyGarden, setHelperSessions, updateGarden, type Garden, type PracticeLeaf, type Stage } from "@/lib/growth";
import type { PlantCode } from "@/lib/types";
import { readLeaf } from "./labState";
import { supabaseAdmin } from "./supabase";

/** Sesi Co-Pilot dihitung untuk tahap Mekar bila berlangsung minimal 5 menit. */
export const HELPER_SESSION_MIN_SECONDS = 300;

interface GardenRow {
  user_id: string;
  plant_code: PlantCode | null;
  stage: number;
  leaves: PracticeLeaf[];
  last_refresh_at: string | null;
  resting: boolean;
  resting_since: string | null;
  journey: Garden["journey"];
  planted_at: string | null;
  last_quiz_at: string | null;
  radar: string | null;
  helper_sessions: number;
  updated_at?: string;
}

const fromRow = (r: GardenRow): Garden => ({
  plantCode: r.plant_code,
  stage: Math.max(0, Math.min(5, r.stage)) as Stage,
  leaves: Array.isArray(r.leaves) ? r.leaves : [],
  helperSessions: r.helper_sessions ?? 0,
  plantedAt: r.planted_at,
  lastQuizAt: r.last_quiz_at,
  radar: r.radar,
  resting: !!r.resting,
  restingSince: r.resting_since,
  journey: Array.isArray(r.journey) ? r.journey : [],
});

const toRow = (uid: string, g: Garden): GardenRow => {
  const refreshes = g.leaves.filter((l) => l.refresh).map((l) => l.at).sort();
  return {
    user_id: uid,
    plant_code: g.plantCode,
    stage: g.stage,
    // token tidak disimpan di database
    leaves: g.leaves.map((l) => ({ id: l.id, scenarioId: l.scenarioId, skor: l.skor, at: l.at, refresh: l.refresh })),
    last_refresh_at: refreshes.at(-1) ?? null,
    resting: g.resting,
    resting_since: g.restingSince,
    journey: g.journey,
    planted_at: g.plantedAt,
    last_quiz_at: g.lastQuizAt,
    radar: g.radar,
    helper_sessions: g.helperSessions,
    updated_at: new Date().toISOString(),
  };
};

export async function loadGarden(uid: string): Promise<Garden | null> {
  const sb = supabaseAdmin();
  if (!sb) return null;
  const { data } = await sb.from("gardens").select("*").eq("user_id", uid).maybeSingle();
  return data ? fromRow(data as GardenRow) : null;
}

export async function saveGarden(uid: string, g: Garden) {
  const sb = supabaseAdmin();
  if (!sb) return;
  await sb.from("gardens").upsert(toRow(uid, g));
}

export async function countHelperSessions(uid: string): Promise<number> {
  const sb = supabaseAdmin();
  if (!sb) return 0;
  const { count } = await sb
    .from("copilot_sessions")
    .select("id", { count: "exact", head: true })
    .eq("helper_id", uid)
    .eq("status", "ended")
    .gte("duration_seconds", HELPER_SESSION_MIN_SECONDS);
  return count ?? 0;
}

/** Daun dari token bertanda tangan server; token palsu/kedaluwarsa diabaikan. */
export function leavesFromTokens(tokens: string[]): PracticeLeaf[] {
  const out: PracticeLeaf[] = [];
  for (const t of tokens) {
    const l = readLeaf(t);
    if (l) out.push({ id: l.jti, scenarioId: l.scenarioId, skor: l.skor, at: l.at, refresh: l.refresh });
  }
  return out;
}

/** Muat, hitung ulang (istirahat + sesi penolong), simpan bila berubah. */
export async function freshGarden(uid: string, now = new Date()): Promise<Garden | null> {
  const g = await loadGarden(uid);
  if (!g) return null;
  const next = setHelperSessions(updateGarden(g, now), await countHelperSessions(uid), now);
  if (next.stage !== g.stage || next.resting !== g.resting || next.helperSessions !== g.helperSessions) await saveGarden(uid, next);
  return next;
}

export type HelperGate = "ok" | "not_ready" | "resting";

/** Mode Penolong: terbuka mulai tahap Tanaman Muda, dijeda saat tanaman istirahat. */
export async function helperGate(uid: string): Promise<{ gate: HelperGate; garden: Garden | null }> {
  const garden = await freshGarden(uid);
  if (!garden || garden.stage < 4) return { gate: "not_ready", garden };
  if (garden.resting) return { gate: "resting", garden };
  return { gate: "ok", garden };
}

export { emptyGarden };
