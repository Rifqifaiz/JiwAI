/** Topik Ruang Cerita (dipakai lobi & validasi server). */
export const CERITA_TOPICS = ["Burnout kuliah", "Cemas ujian", "Konflik teman", "Lelah mental"] as const;
export type CeritaTopic = (typeof CERITA_TOPICS)[number];

/** Kunci sesi pencari cerita: hanya di sessionStorage (hilang saat tab ditutup). */
export const SEEKER_KEY_STORAGE = "jiwai:cerita-kunci";
export const DEMO_KEY_PREFIX = "demo:";

/** Kalimat pembuka teman curhat (untuk Mode Penolong prototipe). */
export const CERITA_HELPER_OPENERS: Record<CeritaTopic, string> = {
  "Burnout kuliah":
    "hai… makasih udah mau dengerin. akhir-akhir ini aku capek banget sama tugas kuliah yang numpuk, rasanya otak udah penuh tapi tetep kepikiran terus.",
  "Cemas ujian":
    "halo, boleh cerita sebentar? besok ada ujian penting tapi aku malah panik dan susah fokus baca materi dari tadi.",
  "Konflik teman":
    "hai… aku lagi bingung banget. barusan ada salah paham sama teman dekatku dan sekarang rasanya canggung sekaligus sedih.",
  "Lelah mental":
    "halo… jujur aku lagi capek banget tapi bingung mau cerita ke siapa, rasanya semua energi udah habis minggu ini.",
};

/** Kalimat pembuka Penjaga Sebaya (untuk Pencari Cerita prototipe). */
export const CERITA_SEEKER_OPENERS: Record<CeritaTopic, string> = {
  "Burnout kuliah":
    "Hai, aku di sini. Nggak usah buru-buru ya — soal kuliah yang bikin capek akhir-akhir ini, apa yang paling terasa berat buat kamu?",
  "Cemas ujian":
    "Hai, tarik napas dulu ya. Aku siap dengerin. Apa yang paling bikin kamu kepikiran soal ujian ini?",
  "Konflik teman":
    "Hai, makasih sudah berani mampir. Ceritain pelan-pelan aja, apa yang lagi mengganjal sama temanmu?",
  "Lelah mental":
    "Hai, kamu nggak harus kuat terus di sini. Bagian mana dari minggu ini yang paling menguras tenagamu?",
};
