/** Utilitas warna kecil untuk nuansa per karakter. */
function toRgb(hex: string) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function toHex(rgb: number[]) {
  return "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}

/** Campur dua warna. t = 0 → a, t = 1 → b. */
export function mix(a: string, b: string, t: number) {
  const ra = toRgb(a);
  const rb = toRgb(b);
  return toHex(ra.map((v, i) => v + (rb[i] - v) * t));
}

export const shade = (hex: string, t = 0.25) => mix(hex, "#283618", t);
export const tint = (hex: string, t = 0.4) => mix(hex, "#F9F6F2", t);
