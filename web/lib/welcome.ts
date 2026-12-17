"use client";
/**
 * Halaman awal (/mulai): penanda "sudah disambut" dan akun demo.
 * Akun demo = kebun contoh di localStorage saja. Tidak ada data yang dikirim ke server.
 */
import { now } from "@/lib/clock";
import { DEMO_KEY, isDemo, readGarden, replaceGarden } from "@/lib/garden";
import { emptyGarden, updateGarden, type Garden } from "@/lib/growth";
import { markSeen, readJSON, writeJSON } from "@/lib/storage";

export const WELCOME_KEY = "jiwai:sudah-disambut";
export const DEMO_PLANT = "R-T-J-U" as const; // Melati

export const welcomed = () => readJSON<boolean>(WELCOME_KEY, false) === true;
export const markWelcomed = () => writeJSON(WELCOME_KEY, true);
export { isDemo };

const day = 86_400_000;

/** Kebun contoh: Melati di tahap Tunas dengan tiga daun latihan. */
export function demoGarden(at: Date = now()): Garden {
  const t = at.getTime();
  const iso = (daysAgo: number) => new Date(t - daysAgo * day).toISOString();
  const g: Garden = {
    ...emptyGarden(),
    plantCode: DEMO_PLANT,
    stage: 3,
    plantedAt: iso(21),
    lastQuizAt: iso(21),
    radar: "70-85-60-80-75-55",
    leaves: [
      { id: "demo-1", scenarioId: "sidang-gagal", skor: 72, at: iso(18), refresh: false },
      { id: "demo-2", scenarioId: "pinjol", skor: 66, at: iso(11), refresh: false },
      { id: "demo-3", scenarioId: "rundung-medsos", skor: 81, at: iso(4), refresh: false },
    ],
  };
  return updateGarden(g, at);
}

/** Masuk akun demo. Kebun tamu yang sudah ada disimpan dulu dan dikembalikan saat keluar demo. */
export function startDemo() {
  if (!isDemo()) writeJSON("jiwai:kebun-sebelum-demo", readGarden());
  writeJSON(DEMO_KEY, true);
  markWelcomed();
  markSeen(DEMO_PLANT);
  replaceGarden(demoGarden());
}

/** Keluar dari akun demo: kebun contoh dihapus, kebun tamu sebelumnya dikembalikan. */
export function endDemo() {
  const before = readJSON<Garden | null>("jiwai:kebun-sebelum-demo", null);
  try {
    window.localStorage.removeItem(DEMO_KEY);
    window.localStorage.removeItem("jiwai:kebun-sebelum-demo");
  } catch {
    /* abaikan */
  }
  replaceGarden(before);
}
