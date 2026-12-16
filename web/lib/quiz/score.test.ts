import { describe, expect, it } from "vitest";
import { characters } from "@/data/characters";
import { questions } from "@/data/questions";
import {
  SCORE_TABLE,
  computeResult,
  decodeRadar,
  dimensionScore,
  encodeRadar,
  optionIndex,
  salingMelengkapi,
  shuffle,
  temanSeirama,
} from "./score";

describe("tabel skor", () => {
  it("cocok dengan 8 pertanyaan × 4 pilihan", () => {
    expect(SCORE_TABLE).toHaveLength(questions.length);
    questions.forEach((q, i) => expect(SCORE_TABLE[i]).toHaveLength(q.pilihan.length));
  });
  it("id pilihan diterjemahkan ke indeks", () => {
    expect(optionIndex("1a")).toBe(0);
    expect(optionIndex("8d")).toBe(3);
  });
  it("skor dimensi dibatasi 10–95", () => {
    expect(dimensionScore(0)).toBe(50);
    expect(dimensionScore(6)).toBe(95);
    expect(dimensionScore(-6)).toBe(10);
  });
});

describe("tiap sumbu (menang 2–0)", () => {
  // basis: semua pilihan pertama → R-T-H-G
  const base = [0, 0, 0, 0, 0, 0, 0, 0];
  it("semua pilihan pertama → R-T-H-G dengan radar yang benar", () => {
    const r = computeResult(base);
    expect(r.code).toBe("R-T-H-G");
    // dgr 1+2+1=4 → 90; val 2+1+1+1+1=6 → 95 (clamp); sol 0 → 50; ten 2+1=3 → 80; bts -2-2-1-1=-6 → 10; tny 0 → 50
    expect(r.radar).toEqual({ dgr: 90, val: 95, sol: 50, ten: 80, bts: 10, tny: 50 });
    expect(r.bateraiEmpati).toBe(10);
  });
  it("Fokus: Q1+Q2 pilihan Langkah → L", () => {
    expect(computeResult([2, 3, 0, 0, 0, 0, 0, 0]).code[0]).toBe("L");
  });
  it("Tempo: Q3+Q4 pilihan Sigap → S", () => {
    expect(computeResult([0, 0, 2, 2, 0, 0, 0, 0]).code[2]).toBe("S");
  });
  it("Energi: Q5+Q6 pilihan Jaga → J", () => {
    expect(computeResult([0, 0, 0, 0, 2, 2, 0, 0]).code[4]).toBe("J");
  });
  it("Arah: Q7+Q8 pilihan Rujuk → U", () => {
    expect(computeResult([0, 0, 0, 0, 0, 0, 2, 2]).code[6]).toBe("U");
  });
  it("semua pilihan terakhir → L-S-J-U", () => {
    expect(computeResult([3, 3, 3, 3, 3, 3, 3, 3]).code).toBe("L-S-J-U");
  });
});

describe("kasus seri 1–1", () => {
  it("Fokus seri: val ≥ sol → R", () => {
    // Q1a (R, val+2) + Q2c (L, sol+1) → val 2+... ≥ sol 1
    expect(computeResult([0, 2, 0, 0, 0, 0, 0, 0]).code[0]).toBe("R");
  });
  it("Fokus seri: val < sol → L", () => {
    // Q1b (R) + Q2d (L, sol+2); pilihan lain tidak menambah val
    const r = computeResult([1, 3, 0, 1, 2, 2, 2, 1]);
    expect(r.radar.val).toBeLessThan(r.radar.sol);
    expect(r.code[0]).toBe("L");
  });
  it("Tempo seri: ten ≥ 60 → T, selain itu S", () => {
    // Q3a (T, ten+2) + Q4c (S, ten-1) → ten 1 (+Q1/Q2 lain 0) = 60 → T
    expect(computeResult([0, 0, 0, 2, 0, 0, 0, 0]).code[2]).toBe("T");
    // Q3c (S) + Q4a (T, ten+1) → ten 1 → 60 → T ; tambahkan Q7b (ten-1) → 50 → S
    expect(computeResult([0, 0, 2, 0, 0, 0, 1, 0]).code[2]).toBe("S");
  });
  it("Energi seri: bts ≥ 50 → J, selain itu H", () => {
    // Q5b (H, bts-1) + Q6d (J, bts+1) → bts 0 → 50 → J (Q7/Q8 netral: Q7c, Q8b)
    expect(computeResult([0, 0, 0, 0, 1, 3, 2, 1]).code[4]).toBe("J");
    // Q5a (H, bts-2) + Q6d (J, bts+1) → -1 → 40 → H
    expect(computeResult([0, 0, 0, 0, 0, 3, 2, 1]).code[4]).toBe("H");
  });
  it("Arah seri: tny ≥ 60 → U, selain itu G", () => {
    // Q7c (U, tny+2) + Q8b (G) → tny 2 → 70 → U
    expect(computeResult([0, 0, 0, 0, 0, 0, 2, 1]).code[6]).toBe("U");
    // Q7a (G) + Q8d (U, tny+1) → tny 60 → U.
    // Catatan: dengan tabel ini, seri Arah selalu berakhir U karena tiap pilihan U memberi tny ≥ +1.
    expect(computeResult([0, 0, 0, 0, 0, 0, 0, 3]).code[6]).toBe("U");
  });
});

describe("relasi", () => {
  it("Teman Seirama: balik Tempo, balik Energi", () => {
    expect(temanSeirama("R-T-H-G")).toEqual(["R-S-H-G", "R-T-J-G"]);
  });
  it("Saling Melengkapi: balik Fokus, balik Fokus + Arah", () => {
    expect(salingMelengkapi("R-T-H-G")).toEqual(["L-T-H-G", "L-T-H-U"]);
    expect(salingMelengkapi("L-S-J-U")).toEqual(["R-S-J-U", "R-S-J-G"]);
  });
  it("semua relasi menunjuk ke karakter yang ada", () => {
    const codes = new Set(characters.map((c) => c.code));
    for (const c of characters) {
      [...temanSeirama(c.code), ...salingMelengkapi(c.code)].forEach((k) => expect(codes.has(k)).toBe(true));
    }
  });
});

describe("radar di URL", () => {
  it("encode → decode bolak-balik", () => {
    const r = { dgr: 85, val: 80, sol: 40, ten: 75, bts: 45, tny: 40 };
    expect(encodeRadar(r)).toBe("85-80-40-75-45-40");
    expect(decodeRadar("85-80-40-75-45-40")).toEqual(r);
  });
  it("parameter rusak ditolak", () => {
    expect(decodeRadar("85-80")).toBeNull();
    expect(decodeRadar("85-80-40-75-45-999")).toBeNull();
    expect(decodeRadar("a-b-c-d-e-f")).toBeNull();
    expect(decodeRadar(null)).toBeNull();
  });
});

it("shuffle tidak kehilangan elemen", () => {
  expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
});
