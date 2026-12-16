"use client";
import { readJSON, writeJSON } from "@/lib/storage";

/** Progres Lab di perangkat (tanpa server): skor terbaik per skenario. */
export interface LabProgress {
  [scenarioId: string]: { skor: number; lulus: boolean; certId?: string };
}
const PROGRESS = "jiwai:lab-progress";
export const readProgress = () => readJSON<LabProgress>(PROGRESS, {});
export function saveProgress(id: string, entry: LabProgress[string]) {
  const p = readProgress();
  const prev = p[id];
  p[id] = { ...entry, skor: Math.max(entry.skor, prev?.skor ?? 0), certId: entry.certId ?? prev?.certId, lulus: entry.lulus || !!prev?.lulus };
  writeJSON(PROGRESS, p);
}

/** Rapor terakhir + token kelulusan (disimpan lokal agar bisa diklaim setelah login). */
export interface StoredRapor {
  scenarioId: string;
  lulus: boolean;
  passToken: string | null;
  rapor: {
    skorTotal: number;
    indikator: { mendengarValidasi: number; hindariMenghakimi: number; beraniBertanya: number; ketepatanRujukan: number };
    kutipan: { kalimatPengguna: string; catatan: string; jenis: "baik" | "perbaiki" }[];
    saranUtama: string;
  };
  certId?: string;
  certNama?: string;
  at: string;
}
const raporKey = (id: string) => `jiwai:rapor:${id}`;
export const readRapor = (id: string) => readJSON<StoredRapor | null>(raporKey(id), null);
export const saveRapor = (r: StoredRapor) => writeJSON(raporKey(r.scenarioId), r);

/** Sesi berjalan (hanya selama tab terbuka). */
export function readSession(id: string): { token: string; messages: { id: string; from: "me" | "them"; text: string }[] } | null {
  try {
    const raw = sessionStorage.getItem(`jiwai:lab-sesi:${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function saveSession(id: string, v: ReturnType<typeof readSession>) {
  try {
    if (v) sessionStorage.setItem(`jiwai:lab-sesi:${id}`, JSON.stringify(v));
    else sessionStorage.removeItem(`jiwai:lab-sesi:${id}`);
  } catch {
    /* abaikan */
  }
}
