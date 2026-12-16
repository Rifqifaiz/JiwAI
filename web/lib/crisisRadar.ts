/**
 * RADAR KRISIS DETERMINISTIK — tanpa AI.
 * Dipakai di klien (sebelum teks dikirim) DAN di server (sebelum teks diteruskan ke Claude).
 * Daftar frasa: data/crisisPhrases.ts (wajib ditinjau psikolog sebelum peluncuran).
 */
import { crisisExclusions, crisisPhrases, type CrisisCategory } from "@/data/crisisPhrases";

const LEET: Record<string, string> = { "4": "a", "@": "a", "1": "i", "!": "i", "0": "o", "3": "e", "5": "s", $: "s", "7": "t" };

/** Sinonim slang → bentuk baku (per kata). Kunci ditulis setelah huruf berulang dirapatkan ("nggak" → "ngak"). */
const SYNONYMS: Record<string, string> = {
  ga: "gak", gk: "gak", ngak: "gak", g: "gak", nggak: "gak", ngga: "gak", nga: "gak", enggak: "gak", engak: "gak", tidak: "gak", tak: "gak", gaada: "gak ada", gakada: "gak ada",
  pengen: "ingin", pengin: "ingin", pingin: "ingin", pgn: "ingin", pen: "ingin", mau: "ingin", kepengen: "ingin", kepingin: "ingin", pgen: "ingin",
  gue: "aku", gw: "aku", gua: "aku", saya: "aku", aq: "aku", ak: "aku", ku: "aku", sy: "aku",
  udah: "sudah", udh: "sudah", dah: "sudah", sdh: "sudah", uda: "sudah",
  aja: "saja", aj: "saja", ae: "saja",
  bgt: "banget", bngt: "banget",
  sampe: "sampai", smp: "sampai",
  pake: "pakai",
  mati2an: "mati",
};

const FIRST_PERSON = new Set(["aku"]);
const SECOND_PERSON = new Set(["kamu", "lo", "lu", "elo", "elu", "kau", "dirimu", "kalian", "km"]);

/** Normalisasi kata: huruf kecil, leetspeak, hapus tanda baca, rapatkan huruf berulang, sinonim. */
export function normalize(text: string): string {
  let t = text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  // leetspeak hanya di dalam kata (angka berdiri sendiri dibiarkan)
  t = t.replace(/[a-z0-9@!$]+/g, (w) => (/[a-z]/.test(w) ? w.replace(/[4@10!357$]/g, (c) => LEET[c] ?? c) : w));
  t = t.replace(/[^a-z0-9\s]/g, " ");
  t = t.replace(/([a-z])\1+/g, "$1");
  const words = t
    .split(/\s+/)
    .filter(Boolean)
    .map(stripSuffix)
    .flatMap((w) => (SYNONYMS[w] ?? w).split(" "));
  return words.join(" ");
}

/** Lepas akhiran kepemilikan: "hidupku" → "hidup", "tangannya" → "tangan". */
const KEEP = new Set(["kamu", "aku", "ilmu", "tamu", "temu", "minggu", "sendiri"]);
function stripSuffix(w: string): string {
  if (w.length <= 4 || KEEP.has(w)) return w;
  if (w.endsWith("nya")) return w.slice(0, -3);
  if (w.endsWith("ku") || w.endsWith("mu")) return w.slice(0, -2);
  return w;
}

const tokenize = (s: string) => normalize(s).split(" ").filter(Boolean);

interface CompiledPhrase {
  category: CrisisCategory;
  source: string;
  tokens: string[];
}

const COMPILED: CompiledPhrase[] = (Object.entries(crisisPhrases) as [CrisisCategory, string[]][]).flatMap(
  ([category, list]) => list.map((source) => ({ category, source, tokens: tokenize(source) }))
);
const EXCLUSIONS = crisisExclusions.map(tokenize);

const MAX_GAP = 2;

/** Cari frasa (berurutan, sisipan ≤ MAX_GAP kata). Mengembalikan indeks awal atau -1. */
function findPhrase(words: string[], phrase: string[]): number {
  for (let start = 0; start < words.length; start++) {
    if (words[start] !== phrase[0]) continue;
    let pos = start;
    let ok = true;
    for (let k = 1; k < phrase.length; k++) {
      let found = -1;
      for (let j = pos + 1; j <= Math.min(words.length - 1, pos + 1 + MAX_GAP); j++) {
        if (words[j] === phrase[k]) {
          found = j;
          break;
        }
      }
      if (found < 0) {
        ok = false;
        break;
      }
      pos = found;
    }
    if (ok) return start;
  }
  return -1;
}

/** Hapus frasa pengecualian (persis berurutan) dari daftar kata. */
function stripExclusions(words: string[]): string[] {
  const out = [...words];
  for (const ex of EXCLUSIONS) {
    for (let i = 0; i + ex.length <= out.length; i++) {
      if (ex.every((t, k) => out[i + k] === t)) out.splice(i, ex.length, "_");
    }
  }
  return out;
}

export interface CrisisResult {
  flagged: boolean;
  category?: CrisisCategory;
  phrase?: string;
}

export interface CrisisOptions {
  /**
   * "self": hanya picu bila teks menyatakan kondisi diri penulis.
   * Dipakai di Lab, tempat pengguna berperan sebagai penolong yang justru dilatih
   * bertanya langsung ("kamu kepikiran bunuh diri?").
   */
  mode?: "all" | "self";
}

export function detectCrisis(text: string, opts: CrisisOptions = {}): CrisisResult {
  if (!text || !text.trim()) return { flagged: false };
  const words = stripExclusions(tokenize(text));
  for (const p of COMPILED) {
    const at = findPhrase(words, p.tokens);
    if (at < 0) continue;
    if (opts.mode === "self" && !isSelfStatement(words, at)) continue;
    return { flagged: true, category: p.category, phrase: p.source };
  }
  return { flagged: false };
}

/** Heuristik: ada kata ganti orang pertama di dekat frasa, atau tidak ada kata ganti orang kedua sama sekali. */
function isSelfStatement(words: string[], at: number): boolean {
  const near = words.slice(Math.max(0, at - 4), at + 6);
  if (near.some((w) => FIRST_PERSON.has(w))) return true;
  return !words.some((w) => SECOND_PERSON.has(w));
}
