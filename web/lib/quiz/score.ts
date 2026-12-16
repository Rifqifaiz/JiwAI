/**
 * Logika skor Kartu Karakter. 100% berjalan di browser:
 * jawaban tidak pernah dikirim ke server dan tidak disimpan.
 */
import { DIMENSION_ORDER, type CharacterCode, type DimensionKey, type QuizResult, type RadarScores } from "@/lib/types";

type Pole = "R" | "L" | "T" | "S" | "H" | "J" | "G" | "U";
type Delta = Partial<Record<DimensionKey, number>>;
interface Effect {
  pole: Pole;
  d: Delta;
}

const e = (pole: Pole, d: Delta): Effect => ({ pole, d });

/**
 * Tabel skor. Baris = pertanyaan 1–8, kolom = urutan pilihan di data/questions.ts.
 * Tampilan pilihan diacak, tetapi skor terikat ke pilihan (id), bukan ke posisinya.
 */
export const SCORE_TABLE: Effect[][] = [
  /* Q1 */ [e("R", { val: 2, dgr: 1 }), e("R", { ten: 1, dgr: 1 }), e("L", { sol: 2 }), e("L", { sol: 1, dgr: 1 })],
  /* Q2 */ [e("R", { dgr: 2 }), e("R", { val: 2 }), e("L", { sol: 1, ten: 1 }), e("L", { sol: 2 })],
  /* Q3 */ [e("T", { ten: 2 }), e("T", { val: 1, ten: 1 }), e("S", { dgr: 1, sol: 1 }), e("S", { dgr: -1, val: 1 })],
  /* Q4 */ [e("T", { val: 1, ten: 1 }), e("T", { ten: 2 }), e("S", { sol: 1, ten: -1 }), e("S", { val: 1, ten: -1 })],
  /* Q5 */ [e("H", { bts: -2, val: 1 }), e("H", { bts: -1, sol: 1 }), e("J", { bts: 2 }), e("J", { bts: 1, sol: 1 })],
  /* Q6 */ [e("H", { bts: -2, dgr: 1 }), e("H", { bts: -1, val: 1 }), e("J", { bts: 2 }), e("J", { bts: 1, sol: 1 })],
  /* Q7 */ [e("G", { val: 1, bts: -1 }), e("G", { val: -2, ten: -1 }), e("U", { tny: 2, ten: 1 }), e("U", { tny: 1, val: -1 })],
  /* Q8 */ [e("G", { bts: -1, val: 1 }), e("G", { sol: 1 }), e("U", { tny: 2, val: 1 }), e("U", { tny: 1, sol: 1 })],
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Skor dimensi = clamp(50 + 10 × totalPoin, 10, 95). */
export const dimensionScore = (points: number) => clamp(50 + 10 * points, 10, 95);

/** Ubah id pilihan ("3c") menjadi indeks 0–3. */
export const optionIndex = (optionId: string) => "abcd".indexOf(optionId.slice(-1));

/**
 * @param answers indeks pilihan (0–3) untuk pertanyaan 1–8, berurutan.
 */
export function computeResult(answers: number[]): QuizResult {
  if (answers.length !== SCORE_TABLE.length || answers.some((a) => a < 0 || a > 3 || !Number.isInteger(a))) {
    throw new Error("Jawaban kuis tidak lengkap");
  }

  const points: Record<DimensionKey, number> = { dgr: 0, val: 0, sol: 0, ten: 0, bts: 0, tny: 0 };
  const poles: Partial<Record<Pole, number>> = {};

  answers.forEach((choice, q) => {
    const eff = SCORE_TABLE[q][choice];
    poles[eff.pole] = (poles[eff.pole] ?? 0) + 1;
    for (const [k, v] of Object.entries(eff.d) as [DimensionKey, number][]) points[k] += v;
  });

  const radar = Object.fromEntries(DIMENSION_ORDER.map((k) => [k, dimensionScore(points[k])])) as RadarScores;

  const pick = (a: Pole, b: Pole, tieBreak: () => Pole): Pole => {
    const pa = poles[a] ?? 0;
    const pb = poles[b] ?? 0;
    if (pa === pb) return tieBreak();
    return pa > pb ? a : b;
  };

  const fokus = pick("R", "L", () => (radar.val >= radar.sol ? "R" : "L"));
  const tempo = pick("T", "S", () => (radar.ten >= 60 ? "T" : "S"));
  const energi = pick("H", "J", () => (radar.bts >= 50 ? "J" : "H"));
  const arah = pick("G", "U", () => (radar.tny >= 60 ? "U" : "G"));

  return {
    code: `${fokus}-${tempo}-${energi}-${arah}` as CharacterCode,
    radar,
    bateraiEmpati: radar.bts,
  };
}

/* ---------- Relasi antarkarakter ---------- */

const FLIP: Record<string, string> = { R: "L", L: "R", T: "S", S: "T", H: "J", J: "H", G: "U", U: "G" };

function flip(code: CharacterCode, positions: number[]): CharacterCode {
  const parts = code.split("-");
  positions.forEach((i) => (parts[i] = FLIP[parts[i]]));
  return parts.join("-") as CharacterCode;
}

/** Teman Seirama = huruf Tempo dibalik, dan huruf Energi dibalik. */
export const temanSeirama = (code: CharacterCode): [CharacterCode, CharacterCode] => [flip(code, [1]), flip(code, [2])];

/** Saling Melengkapi = huruf Fokus dibalik, dan huruf Fokus + Arah dibalik. */
export const salingMelengkapi = (code: CharacterCode): [CharacterCode, CharacterCode] => [
  flip(code, [0]),
  flip(code, [0, 3]),
];

/* ---------- Radar di URL (?r=85-80-40-75-45-40) ---------- */

export function encodeRadar(r: RadarScores): string {
  return DIMENSION_ORDER.map((k) => Math.round(r[k])).join("-");
}

export function decodeRadar(param: string | null | undefined): RadarScores | null {
  if (!param) return null;
  const parts = param.split("-");
  if (parts.length !== DIMENSION_ORDER.length) return null;
  const nums = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : NaN));
  if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 100)) return null;
  return Object.fromEntries(DIMENSION_ORDER.map((k, i) => [k, nums[i]])) as RadarScores;
}

export const resultHref = (r: QuizResult) => `/hasil/${r.code}?r=${encodeRadar(r.radar)}`;

/** Acak urutan (Fisher–Yates). Hanya untuk tampilan pilihan. */
export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
