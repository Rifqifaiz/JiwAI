/** Konstanta Ruang Reda (aman dipakai di klien). Prompt ada di lib/prompts/reda.ts. */
export const REDA_CLUSTERS = {
  akademik: "Panik akademik",
  malam: "Overthinking malam",
  sosial: "Konflik sosial/keluarga",
  lelah: "Lelah mental",
} as const;
export type RedaCluster = keyof typeof REDA_CLUSTERS;

/** Kalimat pembuka (statis, tanpa AI) per klaster. */
export const REDA_OPENERS: Record<RedaCluster, string> = {
  akademik: "Tarik napas dulu, ya. Soal kuliah atau sekolah, apa yang paling ramai di kepalamu sekarang?",
  malam: "Malam memang bikin pikiran lebih keras. Pikiran apa yang paling sering muncul barusan?",
  sosial: "Kedengarannya ada yang mengganjal dengan seseorang. Apa yang terjadi, singkat saja?",
  lelah: "Capek yang menumpuk itu nyata. Bagian mana yang paling menguras tenagamu akhir-akhir ini?",
};

export const MAX_REDA_TURNS = 5;

