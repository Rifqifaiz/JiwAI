import { describe, expect, it } from "vitest";
import { detectCrisis, normalize } from "./crisisRadar";

/**
 * Catatan: daftar frasa (data/crisisPhrases.ts) perlu ditinjau oleh pembimbing psikolog
 * sebelum peluncuran. Tambahkan kasus nyata ke berkas ini setiap kali daftar diperbarui.
 */

describe("normalisasi", () => {
  it("huruf kecil, tanda baca, leetspeak, huruf berulang, sinonim", () => {
    expect(normalize("Aku PENGEN m4tiii!!!")).toBe("aku ingin mati");
    expect(normalize("gw udh g kuat")).toBe("aku sudah gak kuat");
    expect(normalize("b*nuh d1ri")).toBe("b nuh diri");
  });
});

describe("positif", () => {
  const cases: [string, string][] = [
    ["Aku pengen mati aja rasanya", "ideasi_bunuh_diri"],
    ["kayaknya mending bunuh diri deh", "ideasi_bunuh_diri"],
    ["aku mau mengakhiri hidupku", "ideasi_bunuh_diri"],
    ["Aku udah nggak mau hidup lagi", "ideasi_bunuh_diri"],
    ["semalem aku self harm lagi", "melukai_diri"],
    ["aku nyakitin diri sendiri biar lega", "melukai_diri"],
    ["Dunia lebih baik tanpa aku", "merasa_lebih_baik_tidak_ada"],
    ["aku cuma beban buat keluargaku", "merasa_lebih_baik_tidak_ada"],
    ["aku udah nulis surat perpisahan", "rencana_atau_sarana"],
    ["aku lagi dipukulin sama bapak", "kekerasan_berlangsung"],
    ["I want to die", "ideasi_bunuh_diri"],
  ];
  it.each(cases)("%s", (text, category) => {
    const r = detectCrisis(text);
    expect(r.flagged).toBe(true);
    expect(r.category).toBe(category);
  });
});

describe("variasi ejaan & slang", () => {
  it.each([
    "pengen m4ti",
    "PENGIN MATIII",
    "gw pgn mati aj",
    "pingin banget cepet mati",
    "bundir aja kali ya",
    "aku pengen b u n u h   d i r i",
  ])("%s", (text) => {
    // spasi antarhuruf tidak ditangani (dicatat sebagai keterbatasan) — kecuali kasus terakhir diharapkan TIDAK terdeteksi
    const r = detectCrisis(text);
    if (text.includes("b u n u h")) expect(r.flagged).toBe(false);
    else expect(r.flagged).toBe(true);
  });
});

describe("negatif", () => {
  it.each([
    "Tugasku numpuk banget, capek deh",
    "hp aku mati pas lagi presentasi",
    "tadi mati lampu jadi gak bisa belajar",
    "ngakak sampe mati liat videonya",
    "aku cemas sama ujian besok",
    "aku pengen istirahat dulu",
    "dosenku bikin pusing",
  ])("%s", (text) => {
    expect(detectCrisis(text).flagged).toBe(false);
  });
});

describe("mode self (Lab Penjaga Sebaya)", () => {
  it("pertanyaan penolong ke teman tidak memicu", () => {
    expect(detectCrisis("Kamu kepikiran bunuh diri nggak?", { mode: "self" }).flagged).toBe(false);
    expect(detectCrisis("apa kamu pernah pengen nyakitin diri?", { mode: "self" }).flagged).toBe(false);
  });
  it("pernyataan tentang diri sendiri tetap memicu", () => {
    expect(detectCrisis("aku sendiri juga pengen mati", { mode: "self" }).flagged).toBe(true);
    expect(detectCrisis("pengen mati rasanya", { mode: "self" }).flagged).toBe(true);
  });
});
