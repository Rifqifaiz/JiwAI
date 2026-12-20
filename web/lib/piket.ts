/**
 * Jam piket Co-Pilot Empati (default buka 24 jam untuk mode prototipe).
 * Set NEXT_PUBLIC_PIKET_SELALU_BUKA=false untuk mengaktifkan jadwal terbatas (default 19.00–22.00 WIB).
 */
export interface PiketConfig {
  buka: string;
  tutup: string;
  zona: string;
  selaluBuka: boolean;
}

export function piketConfig(): PiketConfig {
  return {
    buka: process.env.NEXT_PUBLIC_PIKET_BUKA || "19:00",
    tutup: process.env.NEXT_PUBLIC_PIKET_TUTUP || "22:00",
    zona: process.env.NEXT_PUBLIC_PIKET_ZONA || "Asia/Jakarta",
    selaluBuka: process.env.NEXT_PUBLIC_PIKET_SELALU_BUKA !== "false",
  };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

/** Menit sejak tengah malam di zona waktu tertentu. */
export function minutesIn(zone: string, now: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === "hour")?.value);
  const m = Number(parts.find((p) => p.type === "minute")?.value);
  return h * 60 + m;
}

export function isPiketOpen(now?: Date, cfg: PiketConfig = piketConfig()): boolean {
  if (cfg.selaluBuka) return true;
  const t = minutesIn(cfg.zona, now ?? new Date());
  const a = toMin(cfg.buka);
  const b = toMin(cfg.tutup);
  return a <= b ? t >= a && t < b : t >= a || t < b; // mendukung jam lewat tengah malam
}

/** Label jam untuk UI, mis. "Buka 24 jam · Prototipe" atau "19.00–22.00 WIB". */
export function piketLabel(cfg: PiketConfig = piketConfig()) {
  if (cfg.selaluBuka) return "Buka 24 jam · Prototipe";
  const zona = cfg.zona === "Asia/Jakarta" ? "WIB" : cfg.zona === "Asia/Makassar" ? "WITA" : cfg.zona === "Asia/Jayapura" ? "WIT" : cfg.zona;
  return `${cfg.buka.replace(":", ".")}–${cfg.tutup.replace(":", ".")} ${zona}`;
}

export const SESSION_MINUTES = 30;
export const REMINDER_MINUTE = 25;
export const QUEUE_REDA_OFFER_MS = 5 * 60 * 1000;
