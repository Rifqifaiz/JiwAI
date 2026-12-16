import type { ReactElement } from "react";
import type { CharacterCode } from "@/lib/types";

/**
 * Bentuk dasar tiap karakter dalam viewBox 0 0 100 120.
 * Ganti isi fungsi di sini dengan ilustrasi final tanpa mengubah layout.
 * f = warna aksen, d = lebih gelap, l = lebih terang, w = hangat (cahaya / isian).
 */
export interface Palette {
  f: string;
  d: string;
  l: string;
  w: string;
}

export interface ShapeDef {
  body: (p: Palette) => ReactElement;
  face: { x: number; y: number };
}

export const shapes: Record<CharacterCode, ShapeDef> = {
  // Teh Chamomile Hangat — cangkir teh
  "R-T-H-G": {
    face: { x: 48, y: 78 },
    body: (p) => (
      <>
        <path d="M40 30 q-4 -6 0 -12 M54 30 q-4 -6 0 -12" stroke={p.d} strokeOpacity=".35" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M76 58 q16 0 16 13 q0 13 -16 13" stroke={p.d} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M18 48 H78 V76 Q78 104 48 104 Q18 104 18 76 Z" fill={p.f} />
        <ellipse cx="48" cy="48" rx="30" ry="5.5" fill={p.w} />
        <circle cx="66" cy="62" r="3.2" fill={p.l} />
        <circle cx="66" cy="62" r="1.3" fill={p.d} fillOpacity=".5" />
      </>
    ),
  },
  // Teh Jahe Madu — mug dengan madu menetes
  "R-T-H-U": {
    face: { x: 48, y: 78 },
    body: (p) => (
      <>
        <path d="M60 36 L78 12" stroke={p.d} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="80" cy="10" rx="5" ry="6" fill={p.d} />
        <path d="M74 54 q15 0 15 13 q0 13 -15 13" stroke={p.d} strokeWidth="5" fill="none" strokeLinecap="round" />
        <rect x="22" y="38" width="52" height="66" rx="12" fill={p.f} />
        <path d="M22 50 V44 a6 6 0 0 1 6 -6 H68 a6 6 0 0 1 6 6 V50 q-4 0 -5 6 q-1 5 -4 0 q-2 -6 -7 -6 H40 q-4 0 -5 8 q-1 5 -4 0 q-1 -8 -9 -8 Z" fill={p.w} />
      </>
    ),
  },
  // Lilin Aromaterapi — lilin dalam toples
  "R-T-J-G": {
    face: { x: 50, y: 80 },
    body: (p) => (
      <>
        <path d="M50 18 q8 10 0 18 q-8 -8 0 -18 Z" fill={p.w} />
        <line x1="50" y1="36" x2="50" y2="44" stroke={p.d} strokeWidth="2" strokeLinecap="round" />
        <rect x="24" y="42" width="52" height="62" rx="16" fill={p.f} />
        <ellipse cx="50" cy="47" rx="22" ry="4.5" fill={p.l} />
        <rect x="24" y="60" width="52" height="8" fill={p.d} fillOpacity=".18" />
      </>
    ),
  },
  // Lampu Tidur Temaram — kap lampu + kaki
  "R-T-J-U": {
    face: { x: 50, y: 84 },
    body: (p) => (
      <>
        <circle cx="50" cy="40" r="30" fill={p.w} fillOpacity=".45" />
        <path d="M32 18 H68 L80 56 H20 Z" fill={p.l} />
        <path d="M20 56 H80" stroke={p.d} strokeOpacity=".3" strokeWidth="2" />
        <rect x="30" y="60" width="40" height="44" rx="18" fill={p.f} />
      </>
    ),
  },
  // Bantal Empuk
  "R-S-H-G": {
    face: { x: 50, y: 70 },
    body: (p) => (
      <>
        <path d="M16 38 Q50 28 84 38 Q92 70 84 100 Q50 110 16 100 Q8 70 16 38 Z" fill={p.f} />
        <path d="M26 46 Q50 40 74 46" stroke={p.l} strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="16" cy="38" r="3" fill={p.d} fillOpacity=".35" />
        <circle cx="84" cy="38" r="3" fill={p.d} fillOpacity=".35" />
      </>
    ),
  },
  // Selimut Rajut — selimut terlipat
  "R-S-H-U": {
    face: { x: 50, y: 82 },
    body: (p) => (
      <>
        <rect x="16" y="38" width="68" height="66" rx="16" fill={p.f} />
        <path d="M16 62 Q50 54 84 62 V54 a16 16 0 0 0 -16 -16 H32 a16 16 0 0 0 -16 16 Z" fill={p.l} />
        {[28, 40, 52, 64, 72].map((x) => (
          <path key={x} d={`M${x} 44 l3 4 l3 -4`} stroke={p.d} strokeOpacity=".3" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        ))}
      </>
    ),
  },
  // Termos Kopi Pagi
  "R-S-J-G": {
    face: { x: 50, y: 74 },
    body: (p) => (
      <>
        <path d="M36 14 q4 -6 0 -10 M46 14 q4 -6 0 -10" stroke={p.d} strokeOpacity=".3" strokeWidth="2" fill="none" strokeLinecap="round" />
        <rect x="32" y="16" width="36" height="20" rx="7" fill={p.d} />
        <rect x="28" y="34" width="44" height="70" rx="14" fill={p.f} />
        <rect x="28" y="48" width="44" height="7" fill={p.l} />
      </>
    ),
  },
  // Botol Air Lemon
  "R-S-J-U": {
    face: { x: 46, y: 84 },
    body: (p) => (
      <>
        <rect x="39" y="12" width="22" height="12" rx="4" fill={p.d} />
        <rect x="42" y="22" width="16" height="10" fill={p.l} />
        <rect x="26" y="30" width="48" height="74" rx="18" fill={p.f} />
        <circle cx="60" cy="54" r="9" fill={p.w} />
        <circle cx="60" cy="54" r="6" fill="none" stroke={p.l} strokeWidth="1.4" />
        <path d="M60 48 V60 M54 54 H66" stroke={p.l} strokeWidth="1.2" />
      </>
    ),
  },
  // Buku Jurnal
  "L-T-H-G": {
    face: { x: 52, y: 70 },
    body: (p) => (
      <>
        <rect x="22" y="26" width="58" height="78" rx="8" fill={p.f} />
        <rect x="22" y="26" width="10" height="78" rx="4" fill={p.d} fillOpacity=".55" />
        <rect x="70" y="26" width="4" height="78" fill={p.d} fillOpacity=".4" />
        <rect x="80" y="38" width="3" height="56" rx="1.5" fill={p.l} />
      </>
    ),
  },
  // Pembatas Buku
  "L-T-H-U": {
    face: { x: 50, y: 60 },
    body: (p) => (
      <>
        <path d="M50 22 Q46 12 50 6" stroke={p.d} strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M47 6 l3 -3 l3 3 l-1 8 h-4 Z" fill={p.d} />
        <path d="M32 18 H68 V104 L50 90 L32 104 Z" fill={p.f} />
        <circle cx="50" cy="28" r="3.5" fill={p.l} />
        <path d="M38 40 H62" stroke={p.l} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  // Lampu Senter Kecil
  "L-T-J-G": {
    face: { x: 50, y: 80 },
    body: (p) => (
      <>
        <path d="M30 22 L18 0 H82 L70 22 Z" fill={p.w} fillOpacity=".4" />
        <path d="M26 22 H74 L66 48 H34 Z" fill={p.d} />
        <ellipse cx="50" cy="22" rx="24" ry="4" fill={p.w} />
        <rect x="32" y="46" width="36" height="58" rx="12" fill={p.f} />
        <circle cx="50" cy="60" r="3" fill={p.l} />
      </>
    ),
  },
  // Peta Lipat
  "L-T-J-U": {
    face: { x: 50, y: 72 },
    body: (p) => (
      <>
        <path d="M16 32 L38 38 V104 L16 98 Z" fill={p.f} />
        <path d="M38 38 L62 32 V98 L38 104 Z" fill={p.l} />
        <path d="M62 32 L84 38 V104 L62 98 Z" fill={p.f} />
        <path d="M24 52 q14 -8 24 0 t26 -4" stroke={p.d} strokeOpacity=".45" strokeWidth="1.6" strokeDasharray="2 3" fill="none" />
        <path d="M74 40 a5 5 0 1 1 0.1 0 M74 44 l0 4" stroke={p.d} strokeWidth="2" fill="none" />
      </>
    ),
  },
  // Payung Teduh
  "L-S-H-G": {
    face: { x: 50, y: 46 },
    body: (p) => (
      <>
        <path d="M50 64 V96 q0 8 -8 8 q-6 0 -6 -6" stroke={p.d} strokeWidth="4" fill="none" strokeLinecap="round" />
        <line x1="50" y1="12" x2="50" y2="20" stroke={p.d} strokeWidth="3" strokeLinecap="round" />
        <path d="M12 64 Q12 20 50 20 Q88 20 88 64 Q78.5 57 69 64 Q59.5 57 50 64 Q40.5 57 31 64 Q21.5 57 12 64 Z" fill={p.f} />
        <path d="M50 20 Q38 40 31 64 M50 20 Q62 40 69 64" stroke={p.l} strokeWidth="1.6" fill="none" />
      </>
    ),
  },
  // Kotak P3K
  "L-S-H-U": {
    face: { x: 50, y: 86 },
    body: (p) => (
      <>
        <path d="M38 40 V32 a5 5 0 0 1 5 -5 H57 a5 5 0 0 1 5 5 V40" stroke={p.d} strokeWidth="4" fill="none" />
        <rect x="16" y="38" width="68" height="66" rx="12" fill={p.f} />
        <rect x="16" y="38" width="68" height="14" rx="7" fill={p.d} fillOpacity=".25" />
        <path d="M50 58 V74 M42 66 H58" stroke={p.l} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  // Kompas Saku
  "L-S-J-G": {
    face: { x: 50, y: 78 },
    body: (p) => (
      <>
        <circle cx="50" cy="26" r="5" stroke={p.d} strokeWidth="3" fill="none" />
        <circle cx="50" cy="68" r="36" fill={p.f} />
        <circle cx="50" cy="68" r="28" fill={p.l} />
        <path d="M50 44 L54 58 H46 Z" fill={p.d} />
        <path d="M50 92 L54 88 H46 Z" fill={p.d} fillOpacity=".4" />
      </>
    ),
  },
  // Peluit Kecil
  "L-S-J-U": {
    face: { x: 58, y: 78 },
    body: (p) => (
      <>
        <circle cx="80" cy="42" r="7" stroke={p.d} strokeWidth="3" fill="none" />
        <rect x="10" y="52" width="40" height="18" rx="6" fill={p.d} />
        <circle cx="58" cy="76" r="28" fill={p.f} />
        <rect x="40" y="50" width="16" height="10" rx="3" fill={p.l} />
      </>
    ),
  },
};
