/**
 * Pemetaan Gaya Pendamping Sebaya berbasis Situational Judgment Test (SJT; McDaniel dkk., 2007).
 * 100% berjalan di browser: jawaban tidak pernah dikirim ke server dan tidak disimpan.
 *
 * Landasan literatur psikologi:
 * - Fokus (R/L): Empathic-Affective vs Instrumental Support (Cutrona & Suhr, 1992; Davis, 1983 IRI)
 * - Tempo (T/S): Receptive Silence Tolerance vs Active Prompting (Rogers, 1957; Weger dkk., 2014 AEL)
 * - Energi (H/J): Affective Contagion vs Self-Other Distinction (Decety & Jackson, 2004; Figley, 1995)
 * - Arah (G/U): Direct Companionship vs Gatekeeper Referral / Link (WHO PFA, 2011; Quinnett, 1995 QPR)
 */
import { DIMENSION_ORDER, type PlantCode, type DimensionKey, type QuizResult, type RadarScores } from "@/lib/types";

type Pole = "R" | "L" | "T" | "S" | "H" | "J" | "G" | "U";
type Delta = Partial<Record<DimensionKey, number>>;
interface Effect {
  pole: Pole;
  d: Delta;
}

const e = (pole: Pole, d: Delta): Effect => ({ pole, d });

/**
 * Bobot SJT terkalibrasi (baris = Q1–Q8, kolom = pilihan a–d di data/questions.ts).
 * Tampilan pilihan diacak, tetapi skor terikat ke id pilihan, bukan ke urutan tampil.
 */
export const SCORE_TABLE: Effect[][] = [
  /* Q1: Fokus — respons awal terhadap kegagalan teman (Cutrona & Suhr, 1992) */
  [
    e("R", { val: 2.2, dgr: 1.5, tny: 0.4 }),
    e("R", { ten: 1.6, dgr: 1.5, val: 1.0 }),
    e("L", { sol: 2.3, val: -0.4 }),
    e("L", { sol: 1.6, dgr: 1.2 }),
  ],
  /* Q2: Fokus — orientasi empati afektif vs perspektif kognitif (Davis, 1983 IRI) */
  [
    e("R", { dgr: 2.3, val: 0.8, ten: 0.5 }),
    e("R", { val: 2.2, dgr: 0.8 }),
    e("L", { sol: 1.6, ten: 1.3 }),
    e("L", { sol: 2.4, dgr: -0.3 }),
  ],
  /* Q3: Tempo — toleransi jeda hening vs dorongan percakapan aktif (Rogers, 1957; Weger dkk., 2014) */
  [
    e("T", { ten: 2.2, dgr: 1.4 }),
    e("T", { ten: 1.5, val: 1.4, dgr: 0.8 }),
    e("S", { tny: 1.2, dgr: 0.9, sol: 0.7 }),
    e("S", { dgr: -1.2, val: 0.5, ten: -0.4 }),
  ],
  /* Q4: Tempo — asesmen tenang (PFA Look) vs intervensi segera (WHO, 2011) */
  [
    e("T", { val: 1.4, ten: 1.3, tny: 1.1 }),
    e("T", { ten: 2.1, bts: 0.7, tny: -0.4 }),
    e("S", { sol: 1.4, ten: -1.1, bts: -0.5 }),
    e("S", { tny: 1.3, val: 0.9, ten: -0.9 }),
  ],
  /* Q5: Energi — penularan afektif vs diferensiasi diri-orang lain (Decety & Jackson, 2004) */
  [
    e("H", { bts: -1.8, val: 0.9, ten: -0.6 }),
    e("H", { bts: -1.4, sol: 0.8 }),
    e("J", { bts: 2.2, ten: 1.1 }),
    e("J", { bts: 1.7, sol: 1.2, ten: 0.6 }),
  ],
  /* Q6: Energi — permeabilitas batas vs asertivitas rawat diri (Figley, 1995; Stamm, 2010) */
  [
    e("H", { bts: -1.8, dgr: 0.9 }),
    e("H", { bts: -1.3, val: 0.8 }),
    e("J", { bts: 2.3, ten: 0.8, val: 0.5 }),
    e("J", { bts: 1.7, sol: 1.1 }),
  ],
  /* Q7: Arah — validasi vs invalidasi & kepekaan QPR saat ada sinyal kelelahan hidup (Quinnett, 1995; Linehan, 1997) */
  [
    e("G", { val: 1.3, dgr: 0.8, bts: -0.8, tny: -0.5 }),
    e("G", { val: -2.2, dgr: -1.1, ten: -0.6 }),
    e("U", { tny: 2.4, ten: 1.3, val: 1.1, dgr: 0.8 }),
    e("U", { tny: 1.3, sol: 0.7, val: -1.2, dgr: -0.6 }),
  ],
  /* Q8: Arah — batas peran sebaya & rujukan profesional hangat (WHO PFA Link, 2011) */
  [
    e("G", { bts: -1.2, val: 0.7, tny: -1.4 }),
    e("G", { sol: 1.2, dgr: 0.6, tny: -0.4 }),
    e("U", { tny: 2.3, val: 1.1, bts: 0.8 }),
    e("U", { tny: 1.5, sol: 1.3, bts: 0.6 }),
  ],
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Skor dimensi terkalibrasi SJT pada rentang psikometrik non-ekstrem 24–96 (baseline netral = 52). */
export const dimensionScore = (points: number) => clamp(Math.round(52 + 7.5 * points), 24, 96);

/**
 * Indeks Resiliensi Empati (Stamm, 2010 ProQOL; Decety & Lamm, 2006):
 * gabungan diferensiasi batas diri (62%) dan ko-regulasi ketenangan emosi (38%).
 */
export const resilienceScore = (r: RadarScores) => clamp(Math.round(0.62 * r.bts + 0.38 * r.ten), 20, 96);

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
  const tempo = pick("T", "S", () => (radar.ten >= 58 ? "T" : "S"));
  const energi = pick("H", "J", () => (radar.bts >= 52 ? "J" : "H"));
  const arah = pick("G", "U", () => (radar.tny >= 58 ? "U" : "G"));

  return {
    code: `${fokus}-${tempo}-${energi}-${arah}` as PlantCode,
    radar,
    bateraiEmpati: resilienceScore(radar),
  };
}

/* ---------- Relasi antarkarakter ---------- */

const FLIP: Record<string, string> = { R: "L", L: "R", T: "S", S: "T", H: "J", J: "H", G: "U", U: "G" };

function flip(code: PlantCode, positions: number[]): PlantCode {
  const parts = code.split("-");
  positions.forEach((i) => (parts[i] = FLIP[parts[i]]));
  return parts.join("-") as PlantCode;
}

/** Teman Seirama = huruf Tempo dibalik, dan huruf Energi dibalik. */
export const temanSeirama = (code: PlantCode): [PlantCode, PlantCode] => [flip(code, [1]), flip(code, [2])];

/** Saling Melengkapi = huruf Fokus dibalik, dan huruf Fokus + Arah dibalik. */
export const salingMelengkapi = (code: PlantCode): [PlantCode, PlantCode] => [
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
