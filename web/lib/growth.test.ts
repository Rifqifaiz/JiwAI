import { describe, expect, it } from "vitest";
import {
  addLeaf,
  applyQuiz,
  canRequiz,
  emptyGarden,
  helperModeOpen,
  mergeGardens,
  nextStep,
  setHelperSessions,
  stageLabel,
  updateGarden,
  type Garden,
  type PracticeLeaf,
} from "./growth";
import type { ScenarioId } from "./types";

const T0 = new Date("2026-01-01T10:00:00Z");
const day = (n: number) => new Date(T0.getTime() + n * 86_400_000);
let n = 0;
const leaf = (scenarioId: ScenarioId, skor: number, at: Date, refresh = false): PracticeLeaf => ({
  id: `d${++n}`,
  scenarioId,
  skor,
  at: at.toISOString(),
  refresh,
});

/** Chamomile (R-T-H-G): blind spot = curhat-malam */
const planted = (): Garden => applyQuiz(emptyGarden(), "R-T-H-G", T0, "85-80-40-75-45-40").garden;

function toTanamanMuda(): Garden {
  let g = planted();
  g = addLeaf(g, leaf("sidang-gagal", 70, day(1)), day(1));
  g = addLeaf(g, leaf("pinjol", 65, day(2)), day(2));
  g = addLeaf(g, leaf("curhat-malam", 85, day(3)), day(3));
  return g;
}

describe("tahap tumbuh", () => {
  it("kebun kosong = tahap 0; kuis menanam Biji", () => {
    expect(emptyGarden().stage).toBe(0);
    const g = planted();
    expect(g.stage).toBe(1);
    expect(g.plantCode).toBe("R-T-H-G");
  });

  it("1 skenario selesai (skor berapa pun) → Kecambah", () => {
    const g = addLeaf(planted(), leaf("pinjol", 12, day(1)), day(1));
    expect(g.stage).toBe(2);
  });

  it("Tunas butuh ≥3 skenario BERBEDA dan rata-rata ≥60", () => {
    let g = planted();
    g = addLeaf(g, leaf("pinjol", 90, day(1)), day(1));
    g = addLeaf(g, leaf("pinjol", 90, day(2)), day(2));
    g = addLeaf(g, leaf("pinjol", 90, day(3)), day(3));
    expect(g.stage).toBe(2); // skenario sama tiga kali
    g = addLeaf(g, leaf("sidang-gagal", 40, day(4)), day(4));
    g = addLeaf(g, leaf("burnout", 40, day(5)), day(5));
    expect(g.stage).toBe(2); // rata-rata (90+40+40)/3 < 60
    g = addLeaf(g, leaf("burnout", 70, day(6)), day(6));
    expect(g.stage).toBe(3); // terbaik per skenario: (90+40+70)/3 = 66,7
  });

  it("Tanaman Muda: lulus skenario blind spot ≥80 (skenario lain tidak cukup)", () => {
    let g = planted();
    g = addLeaf(g, leaf("sidang-gagal", 95, day(1)), day(1));
    g = addLeaf(g, leaf("pinjol", 95, day(2)), day(2));
    g = addLeaf(g, leaf("burnout", 95, day(3)), day(3));
    expect(g.stage).toBe(3);
    g = addLeaf(g, leaf("curhat-malam", 79, day(4)), day(4));
    expect(g.stage).toBe(3);
    g = addLeaf(g, leaf("curhat-malam", 80, day(5)), day(5));
    expect(g.stage).toBe(4);
    expect(helperModeOpen(g)).toBe(true);
  });

  it("Sesi Penyegaran tidak dihitung sebagai skenario untuk Tunas / blind spot", () => {
    let g = planted();
    g = addLeaf(g, leaf("sidang-gagal", 90, day(1), true), day(1));
    g = addLeaf(g, leaf("pinjol", 90, day(2), true), day(2));
    g = addLeaf(g, leaf("curhat-malam", 90, day(3), true), day(3));
    expect(g.stage).toBe(2);
  });

  it("Mekar: ≥3 sesi penolong + Sesi Penyegaran dalam 150 hari", () => {
    let g = toTanamanMuda();
    g = setHelperSessions(g, 3, day(10));
    expect(g.stage).toBe(4);
    g = addLeaf(g, leaf("pinjol", 50, day(11), true), day(11));
    expect(g.stage).toBe(5);
  });

  it("Penyegaran yang lebih tua dari 150 hari tidak membuat mekar", () => {
    let g = toTanamanMuda();
    g = addLeaf(g, leaf("pinjol", 50, day(4), true), day(4));
    g = setHelperSessions(g, 3, day(200));
    expect(g.stage).toBe(4);
  });

  it("tahap tidak pernah turun", () => {
    let g = toTanamanMuda();
    g = setHelperSessions(g, 3, day(10));
    g = addLeaf(g, leaf("pinjol", 50, day(11), true), day(11));
    expect(g.stage).toBe(5);
    g = updateGarden(g, day(900)); // penyegaran sudah lama, tetap mekar
    expect(g.stage).toBe(5);
    expect(updateGarden({ ...g, leaves: [] }, day(901)).stage).toBe(5);
  });

  it("label tahap", () => {
    expect(stageLabel(1)).toBe("Tahap: Biji · tumbuhkan di Lab");
    expect(stageLabel(4)).toBe("Tahap: Tanaman Muda");
  });
});

describe("istirahat 150 hari", () => {
  it("belum istirahat di hari ke-150, istirahat setelahnya", () => {
    const g = toTanamanMuda(); // terakhir disiram hari 3
    expect(updateGarden(g, day(153)).resting).toBe(false);
    const r = updateGarden(g, day(154));
    expect(r.resting).toBe(true);
    expect(helperModeOpen(r)).toBe(false);
    expect(r.stage).toBe(4); // tahap tetap
  });

  it("skenario Lab biasa tidak membangunkan; hanya Sesi Penyegaran", () => {
    let g = updateGarden(toTanamanMuda(), day(200));
    expect(g.resting).toBe(true);
    g = addLeaf(g, leaf("pinjol", 90, day(201)), day(201));
    expect(g.resting).toBe(true);
    g = addLeaf(g, leaf("burnout", 30, day(202), true), day(202));
    expect(g.resting).toBe(false);
    expect(helperModeOpen(g)).toBe(true);
  });

  it("kebun tanpa tanaman tidak pernah istirahat", () => {
    expect(updateGarden(emptyGarden(), day(999)).resting).toBe(false);
  });
});

describe("kuis ulang", () => {
  it("terkunci sebelum tahap 4", () => {
    const g = addLeaf(planted(), leaf("pinjol", 50, day(1)), day(1));
    expect(canRequiz(g, day(100))).toBe(false);
    const { garden, outcome } = applyQuiz(g, "L-S-J-U", day(100));
    expect(outcome).toBe("locked");
    expect(garden.plantCode).toBe("R-T-H-G");
  });

  it("tahap 4: maksimal sekali tiap 30 hari", () => {
    const g = toTanamanMuda(); // kuis pertama di hari 0
    expect(canRequiz(g, day(29))).toBe(false);
    expect(canRequiz(g, day(30))).toBe(true);
  });

  it("ganti jenis: tahap & daun dibawa, perjalanan dicatat", () => {
    const g = toTanamanMuda();
    const { garden, outcome } = applyQuiz(g, "R-S-H-G", day(40));
    expect(outcome).toBe("changed");
    expect(garden.plantCode).toBe("R-S-H-G");
    expect(garden.stage).toBe(4);
    expect(garden.leaves).toHaveLength(3);
    expect(garden.journey).toEqual([{ from: "R-T-H-G", to: "R-S-H-G", at: day(40).toISOString() }]);
    expect(canRequiz(garden, day(41))).toBe(false);
  });

  it("jenis sama: hanya memperbarui tanggal kuis", () => {
    const { garden, outcome } = applyQuiz(toTanamanMuda(), "R-T-H-G", day(40));
    expect(outcome).toBe("same");
    expect(garden.journey).toHaveLength(0);
  });
});

describe("progres & penggabungan", () => {
  it("nextStep menyebut skenario blind spot di tahap Tunas", () => {
    let g = planted();
    g = addLeaf(g, leaf("sidang-gagal", 70, day(1)), day(1));
    g = addLeaf(g, leaf("pinjol", 70, day(2)), day(2));
    g = addLeaf(g, leaf("burnout", 70, day(3)), day(3));
    const s = nextStep(g, day(3));
    expect(s.target).toBe(4);
    expect(s.text).toContain("Malam-malam Curhat Terus");
  });

  it("gabung kebun tamu ke akun kosong tanpa kehilangan daun", () => {
    const local = toTanamanMuda();
    const merged = mergeGardens(null, local, day(5));
    expect(merged.plantCode).toBe("R-T-H-G");
    expect(merged.leaves).toHaveLength(3);
    expect(merged.stage).toBe(4);
  });

  it("gabung ke akun yang sudah punya tanaman: tanaman akun menang, daun disatukan", () => {
    const server = applyQuiz(emptyGarden(), "L-S-J-U", T0).garden;
    const local = toTanamanMuda();
    const merged = mergeGardens(server, { ...local, leaves: [...local.leaves, local.leaves[0]] }, day(5));
    expect(merged.plantCode).toBe("L-S-J-U");
    expect(merged.leaves).toHaveLength(3);
    expect(merged.stage).toBe(3); // blind spot Kaktus (capek-hidup) belum lulus
  });
});
