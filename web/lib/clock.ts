/**
 * Jam aplikasi untuk Sistem Tumbuh. Saat pengembangan (atau bila
 * NEXT_PUBLIC_SIMULASI_WAKTU=true) waktu bisa dimajukan untuk menguji
 * istirahat 150 hari / kuis ulang 30 hari tanpa menunggu.
 * Hanya memengaruhi perhitungan di perangkat; server selalu memakai waktu nyata.
 */
const KEY = "jiwai:simulasi-hari";

export const simulationAllowed =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SIMULASI_WAKTU === "true";

export function simulatedOffsetDays(): number {
  if (!simulationAllowed || typeof window === "undefined") return 0;
  try {
    return Number(window.localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

/** Majukan jam simulasi (hari). `null` = kembali ke waktu nyata. */
export function setSimulatedOffsetDays(days: number | null) {
  if (!simulationAllowed) return;
  try {
    if (days) window.localStorage.setItem(KEY, String(days));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* abaikan */
  }
}

export function now(): Date {
  return new Date(Date.now() + simulatedOffsetDays() * 24 * 60 * 60 * 1000);
}
