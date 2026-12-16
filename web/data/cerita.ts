/** Topik Ruang Cerita (dipakai lobi & validasi server). */
export const CERITA_TOPICS = ["Burnout kuliah", "Cemas ujian", "Konflik teman", "Lelah mental"] as const;
export type CeritaTopic = (typeof CERITA_TOPICS)[number];

/** Kunci sesi pencari cerita: hanya di sessionStorage (hilang saat tab ditutup). */
export const SEEKER_KEY_STORAGE = "jiwai:cerita-kunci";
