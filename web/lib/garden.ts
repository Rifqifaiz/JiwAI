"use client";
/**
 * Kebun di perangkat + sinkron ke akun.
 * - Tamu: disimpan di localStorage (aman bila penyimpanan diblokir).
 * - Login: tabel `gardens` lewat /api/garden. Saat login pertama, kebun tamu digabung.
 * Daun dikirim sebagai token bertanda tangan server, jadi progres akun tidak bisa dipalsukan.
 */
import { useEffect, useState } from "react";
import { getApi, postApi } from "@/lib/api";
import { now } from "@/lib/clock";
import { addLeaf, applyQuiz, emptyGarden, leafIsBlindSpot, updateGarden, type Garden, type PracticeLeaf, type QuizOutcome, type Stage } from "@/lib/growth";
import { readJSON, writeJSON } from "@/lib/storage";
import { accessToken, supabaseBrowser } from "@/lib/supabaseClient";
import type { PlantCode } from "@/lib/types";

const KEY = "jiwai:kebun";
const EVENT = "jiwai:kebun-berubah";
const GROWTH_KEY = "jiwai:tumbuh-baru";

export function readGarden(): Garden | null {
  dropLegacyDemo();
  const g = readJSON<Garden | null>(KEY, null);
  return g && typeof g === "object" ? { ...emptyGarden(), ...g } : null;
}

/**
 * Versi lama punya "akun demo" berisi kebun contoh. Kebun contoh itu dibuang sekali,
 * dan kebun tamu sebelumnya (bila ada) dikembalikan, supaya progres palsu tidak tersisa.
 */
let legacyChecked = false;
function dropLegacyDemo() {
  if (legacyChecked) return;
  legacyChecked = true;
  try {
    if (window.localStorage.getItem("jiwai:demo") === null) return;
    const before = window.localStorage.getItem("jiwai:kebun-sebelum-demo");
    if (before && before !== "null") window.localStorage.setItem(KEY, before);
    else window.localStorage.removeItem(KEY);
    window.localStorage.removeItem("jiwai:demo");
    window.localStorage.removeItem("jiwai:kebun-sebelum-demo");
  } catch {
    /* abaikan */
  }
}

function writeGarden(g: Garden) {
  writeJSON(KEY, g);
  try {
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* abaikan */
  }
}

/** Kebun saat ini, dihitung ulang dengan jam (simulasi) perangkat. */
export function currentGarden(): Garden | null {
  const g = readGarden();
  return g ? updateGarden(g, now()) : null;
}

/** Gabungkan hasil server ke lokal, tetap menyimpan token daun yang belum dikenal server. */
function adoptServer(server: Garden, local: Garden | null): Garden {
  const tokens = new Map((local?.leaves ?? []).map((l) => [l.id, l.token]));
  const ids = new Set(server.leaves.map((l) => l.id));
  const pending = (local?.leaves ?? []).filter((l) => !ids.has(l.id) && l.token);
  return updateGarden({ ...server, leaves: [...server.leaves.map((l) => ({ ...l, token: tokens.get(l.id) })), ...pending] }, now());
}

/**
 * Sinkron ke akun (bila login & Supabase aktif). Aman dipanggil kapan saja; idempoten.
 * `quiz` diteruskan agar aturan kuis ulang juga diperiksa server.
 */
export async function syncGarden(quiz?: { code: PlantCode; radar: string | null }): Promise<Garden | null> {
  const local = readGarden();
  const token = await accessToken();
  if (!token) return local;
  const res = await postApi<{ garden: Garden | null }>(
    "/api/garden",
    {
      leafTokens: (local?.leaves ?? []).map((l) => l.token).filter(Boolean),
      local: local
        ? { plantCode: local.plantCode, plantedAt: local.plantedAt, lastQuizAt: local.lastQuizAt, radar: local.radar, journey: local.journey }
        : undefined,
      quiz,
    },
    token
  );
  if (!res.ok || !res.data.garden) return local;
  const merged = adoptServer(res.data.garden, local);
  writeGarden(merged);
  return merged;
}

/** Ambil kebun dari akun tanpa mengirim apa pun (mis. setelah sesi Co-Pilot). */
export async function pullGarden(): Promise<Garden | null> {
  const token = await accessToken();
  if (!token) return readGarden();
  const res = await getApi<{ garden: Garden | null }>("/api/garden", token);
  if (!res.ok || !res.data.garden) return syncGarden();
  const merged = adoptServer(res.data.garden, readGarden());
  writeGarden(merged);
  return merged;
}

/** Hasil kuis → tanam / ganti jenis (bila kuis ulang terbuka). */
export function recordQuiz(code: PlantCode, radar: string | null): { garden: Garden; outcome: QuizOutcome } {
  const base = readGarden() ?? emptyGarden();
  const { garden, outcome } = applyQuiz(updateGarden(base, now()), code, now(), radar);
  if (outcome !== "locked") writeGarden(garden);
  void syncGarden(outcome === "locked" ? undefined : { code, radar });
  return { garden, outcome };
}

export interface GrowthEvent {
  before: Stage;
  after: Stage;
  leaf: { scenarioId: string; blind: boolean; refresh: boolean };
  plantCode: PlantCode | null;
  resting: boolean;
}

/** Rapor Lab tersimpan → tambah daun latihan, catat momen tumbuh untuk layar rapor. */
export function recordLeaf(leaf: PracticeLeaf): GrowthEvent {
  const base = updateGarden(readGarden() ?? emptyGarden(), now());
  const next = addLeaf(base, leaf, now());
  writeGarden(next);
  const ev: GrowthEvent = {
    before: base.stage,
    after: next.stage,
    leaf: { scenarioId: leaf.scenarioId, blind: leafIsBlindSpot(next, leaf), refresh: leaf.refresh },
    plantCode: next.plantCode,
    resting: next.resting,
  };
  try {
    sessionStorage.setItem(GROWTH_KEY, JSON.stringify(ev));
  } catch {
    /* abaikan */
  }
  void syncGarden();
  return ev;
}

/** Ambil (sekali) momen tumbuh terakhir. */
export function takeGrowthEvent(): GrowthEvent | null {
  try {
    const raw = sessionStorage.getItem(GROWTH_KEY);
    sessionStorage.removeItem(GROWTH_KEY);
    return raw ? (JSON.parse(raw) as GrowthEvent) : null;
  } catch {
    return null;
  }
}

/**
 * Hook kebun. `garden` undefined = belum dibaca (sebelum hidrasi), null = belum menanam.
 * Bila login, kebun diambil dari akun (dan kebun tamu digabung sekali).
 */
export function useGarden() {
  const [garden, setGarden] = useState<Garden | null | undefined>(undefined);
  const [loggedIn, setLoggedIn] = useState(false);
  const configured = !!supabaseBrowser();

  useEffect(() => {
    const read = () => setGarden(currentGarden());
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener("storage", read);
    const sb = supabaseBrowser();
    let alive = true;
    const onSession = (has: boolean) => {
      if (!alive) return;
      setLoggedIn(has);
      if (has) void syncGarden();
    };
    sb?.auth.getSession().then(({ data }) => onSession(!!data.session));
    const sub = sb?.auth.onAuthStateChange((e, s) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT") onSession(!!s);
    });
    return () => {
      alive = false;
      window.removeEventListener(EVENT, read);
      window.removeEventListener("storage", read);
      sub?.data.subscription.unsubscribe();
    };
  }, []);

  return { garden, loggedIn, configured, refresh: () => setGarden(currentGarden()) };
}
