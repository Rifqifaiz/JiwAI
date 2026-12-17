import type { Level, ScenarioId } from "@/lib/types";

/** Metadata publik skenario Lab (aman di klien). Naskah persona ada di data/scenarios.ts (server). */
export interface ScenarioMeta {
  id: ScenarioId;
  judul: string;
  ringkas: string;
  durasi: string;
  tingkat: Level;
  persona: string;
  /** Pesan pertama persona (statis) */
  pembuka: string;
}

export const scenarioMeta: ScenarioMeta[] = [
  {
    id: "sidang-gagal", judul: "Sidang yang Gagal", ringkas: "Raka baru saja gagal sidang proposal.",
    durasi: "±5 menit", tingkat: "Ringan", persona: "Raka, 22",
    pembuka: "eh lagi sibuk ga? aku gagal sidang proposal lagi barusan",
  },
  {
    id: "pinjol", judul: "Jerat Pinjol", ringkas: "Dita panik ditagih utang pinjaman online.",
    durasi: "±6 menit", tingkat: "Sedang", persona: "Dita, 20",
    pembuka: "kamu ada waktu bentar? aku lagi panik bgt soal duit",
  },
  {
    id: "rundung-medsos", judul: "Dirundung di Medsos", ringkas: "Fotonya jadi bahan ejekan di grup kelas.",
    durasi: "±5 menit", tingkat: "Sedang", persona: "Nadia, 17",
    pembuka: "kamu udah liat grup kelas belum…",
  },
  {
    id: "curhat-malam", judul: "Malam-malam Curhat Terus", ringkas: "Sahabatmu curhat tiap malam sampai larut.",
    durasi: "±5 menit", tingkat: "Ringan", persona: "Bima, 21",
    pembuka: "belum tidur kan? aku mau cerita lagi nih, maaf ya hehe",
  },
  {
    id: "capek-hidup", judul: "“Capek Hidup”", ringkas: "Temanmu bilang lelah dengan hidupnya.",
    durasi: "±6 menit", tingkat: "Sedang", persona: "Sekar, 19",
    pembuka: "capek bgt sumpah. rasanya capek hidup kayak gini terus",
  },
  {
    id: "burnout", judul: "Lelah Jadi Andalan", ringkas: "Tara kewalahan memikul kuliah dan organisasi.",
    durasi: "±5 menit", tingkat: "Sedang", persona: "Tara, 20",
    pembuka: "sori ganggu… aku kayaknya udah ga sanggup pegang semuanya deh",
  },
];

export const getScenarioMeta = (id: string) => scenarioMeta.find((s) => s.id === id);

export const LAB_MIN_TURNS = 6;
export const LAB_MAX_TURNS = 12;
export const LAB_PASS_SCORE = 80;
/** Sesi Penyegaran: Lab singkat 6 putaran dengan skenario acak. */
export const LAB_REFRESH_TURNS = 6;
