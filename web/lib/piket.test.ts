import { describe, expect, it } from "vitest";
import { isPiketOpen, piketLabel, type PiketConfig } from "./piket";

const cfg: PiketConfig = { buka: "19:00", tutup: "22:00", zona: "Asia/Jakarta", selaluBuka: false };
// WIB = UTC+7
const wib = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 16, h - 7, m));

describe("jam piket", () => {
  it("buka 19.00–22.00 WIB", () => {
    expect(isPiketOpen(wib(18, 59), cfg)).toBe(false);
    expect(isPiketOpen(wib(19, 0), cfg)).toBe(true);
    expect(isPiketOpen(wib(21, 59), cfg)).toBe(true);
    expect(isPiketOpen(wib(22, 0), cfg)).toBe(false);
  });
  it("mendukung jam lewat tengah malam", () => {
    const malam = { ...cfg, buka: "21:00", tutup: "01:00" };
    expect(isPiketOpen(wib(23, 30), malam)).toBe(true);
    expect(isPiketOpen(wib(24, 30), malam)).toBe(true);
    expect(isPiketOpen(wib(12, 0), malam)).toBe(false);
  });
  it("label", () => expect(piketLabel(cfg)).toBe("19.00–22.00 WIB"));
  it("mode prototipe buka 24 jam", () => {
    const proto = { ...cfg, selaluBuka: true };
    expect(isPiketOpen(wib(3, 15), proto)).toBe(true);
    expect(isPiketOpen(wib(14, 0), proto)).toBe(true);
    expect(piketLabel(proto)).toBe("Buka 24 jam · Prototipe");
  });
});
