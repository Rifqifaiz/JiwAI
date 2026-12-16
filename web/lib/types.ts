/** Tipe data bersama JiwAI. */

export type CharacterCode =
  | "R-T-H-G" | "R-T-H-U" | "R-T-J-G" | "R-T-J-U"
  | "R-S-H-G" | "R-S-H-U" | "R-S-J-G" | "R-S-J-U"
  | "L-T-H-G" | "L-T-H-U" | "L-T-J-G" | "L-T-J-U"
  | "L-S-H-G" | "L-S-H-U" | "L-S-J-G" | "L-S-J-U";

/** 6 dimensi radar: Mendengar, Validasi Rasa, Arah Solusi, Ketenangan, Batas Diri, Berani Bertanya. */
export type DimensionKey = "dgr" | "val" | "sol" | "ten" | "bts" | "tny";
export const DIMENSION_ORDER: DimensionKey[] = ["dgr", "val", "sol", "ten", "bts", "tny"];

export type RadarScores = Record<DimensionKey, number>;

export type ScenarioId = "sidang-gagal" | "pinjol" | "rundung-medsos" | "curhat-malam" | "capek-hidup";

export interface Character {
  code: CharacterCode;
  nama: string;
  julukan: string;
  hashtag: [string, string];
  aksen: string;
  bendaPenenang: string;
  gaya: string;
  blindSpot: string;
  kalimatKhas: string;
  hatiHati: string;
  latihanLabId: ScenarioId;
  /** Urutan dgr-val-sol-ten-bts-tny. Dipakai bila tautan hasil tidak membawa ?r= */
  radarBawaan: RadarScores;
}

export interface QuizResult {
  code: CharacterCode;
  radar: RadarScores;
  bateraiEmpati: number;
}

export type Axis = "fokus" | "tempo" | "energi" | "arah";

export interface QuizOption {
  id: string;
  teks: string;
}

export interface QuizQuestion {
  id: number;
  sumbu: Axis;
  teks: string;
  pilihan: QuizOption[];
}

export type Level = "Ringan" | "Sedang";

export interface ChatMessage {
  id: string;
  from: "me" | "them" | "system";
  text: string;
}
