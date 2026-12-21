import { describe, expect, it } from "vitest";
import { plants } from "@/data/plants";
import { questions } from "@/data/questions";
import {
  SCORE_TABLE,
  computeResult,
  decodeRadar,
  dimensionScore,
  encodeRadar,
  optionIndex,
  resilienceScore,
  salingMelengkapi,
  shuffle,
  temanSeirama,
} from "./score";

describe("tabel skor SJT terkalibrasi", () => {
  it("cocok dengan 8 pertanyaan × 4 pilihan", () => {
    expect(SCORE_TABLE).toHaveLength(questions.length);
    questions.forEach((q, i) => expect(SCORE_TABLE[i]).toHaveLength(q.pilihan.length));
  });
  it("id pilihan diterjemahkan ke indeks", () => {
    expect(optionIndex("1a")).toBe(0);
    expect(optionIndex("8d")).toBe(3);
  });
  it("skor dimensi dibatasi 24–96 dengan baseline 52", () => {
    expect(dimensionScore(0)).toBe(52);
    expect(dimensionScore(7)).toBe(96);
    expect(dimensionScore(-6)).toBe(24);
  });
  it("resiliensi empati memadukan batas diri (62%) dan regulasi tenang (38%)", () => {
    expect(resilienceScore({ dgr: 70, val: 80, sol: 60, ten: 90, bts: 30, tny: 60 })).toBe(53);
  });
});

describe("tiap sumbu (menang 2–0)", () => {
  const base = [0, 0, 0, 0, 0, 0, 0, 0];
  it("semua pilihan pertama → R-T-H-G dengan profil radar terkalibrasi", () => {
    const r = computeResult(base);
    expect(r.code).toBe("R-T-H-G");
    expect(r.radar).toEqual({ dgr: 96, val: 96, sol: 52, ten: 78, bts: 24, tny: 49 });
    expect(r.bateraiEmpati).toBe(45);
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
    expect(computeResult([0, 2, 0, 0, 0, 0, 0, 0]).code[0]).toBe("R");
  });
  it("Fokus seri: val < sol → L", () => {
    const r = computeResult([1, 3, 0, 1, 2, 2, 2, 1]);
    expect(r.radar.val).toBeLessThan(r.radar.sol);
    expect(r.code[0]).toBe("L");
  });
  it("Tempo seri: ten ≥ 58 → T, selain itu S", () => {
    expect(computeResult([0, 0, 0, 2, 0, 0, 0, 0]).code[2]).toBe("T");
    expect(computeResult([2, 3, 2, 0, 0, 0, 1, 0]).code[2]).toBe("S");
  });
  it("Energi seri: bts ≥ 52 → J, selain itu H", () => {
    expect(computeResult([0, 0, 0, 0, 1, 3, 2, 1]).code[4]).toBe("J");
    expect(computeResult([0, 0, 0, 0, 0, 3, 2, 1]).code[4]).toBe("H");
  });
  it("Arah seri: tny ≥ 58 → U, selain itu G", () => {
    expect(computeResult([0, 0, 0, 0, 0, 0, 2, 1]).code[6]).toBe("U");
    expect(computeResult([2, 3, 0, 1, 2, 2, 3, 0]).code[6]).toBe("G");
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
    const codes = new Set(plants.map((c) => c.code));
    for (const c of plants) {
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
