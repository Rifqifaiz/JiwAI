/**
 * Bahan dasar ilustrasi tanaman (viewBox 0 0 100 120, tanah di titik 50,80).
 * Semua bentuk flat, tanpa outline tebal. Komponen di sini tanpa hook,
 * sehingga bisa dirender di server, di kartu PNG, dan di gambar Open Graph.
 */
import type { ReactElement } from "react";

/** Warna yang dipakai ilustrasi. Untuk siluet terkunci semuanya diganti sage pucat. */
export interface PlantColors {
  /** aksen tanaman */
  a: string;
  ad: string;
  al: string;
  /** hijau daun */
  g: string;
  gd: string;
  gl: string;
  /** kelopak putih, tengah kuning, coklat, batu, merah muda, biru, ungu muda, krem, jingga */
  w: string;
  y: string;
  br: string;
  st: string;
  pk: string;
  bl: string;
  lil: string;
  cr: string;
  or: string;
}

/** Satu lapisan gambar (batang, daun, atau bunga/buah). */
export type Layer = (c: PlantColors) => ReactElement;

/** Ilustrasi satu jenis: Tunas (3), Tanaman Muda (4), lalu lapisan bunga/buah (5 = muda + bunga). */
export interface PlantArt {
  tunas: Layer;
  muda: Layer;
  bunga: Layer;
}

export const SOIL = { x: 50, y: 80 };

const f = (n: number) => Math.round(n * 100) / 100;

/** Daun almond. (x,y) = pangkal, rot 0 = tegak ke atas. */
export function Leaf({
  x,
  y,
  len,
  w,
  rot = 0,
  fill,
  vein,
  opacity,
}: {
  x: number;
  y: number;
  len: number;
  w: number;
  rot?: number;
  fill: string;
  vein?: string;
  opacity?: number;
}) {
  const d = `M0 0 C${f(w)} ${f(-len * 0.3)} ${f(w * 0.8)} ${f(-len * 0.8)} 0 ${f(-len)} C${f(-w * 0.8)} ${f(-len * 0.8)} ${f(-w)} ${f(-len * 0.3)} 0 0Z`;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`} opacity={opacity}>
      <path d={d} fill={fill} />
      {vein && <path d={`M0 0 L0 ${f(-len * 0.78)}`} stroke={vein} strokeWidth={0.7} strokeLinecap="round" opacity={0.55} />}
    </g>
  );
}

/** Daun hati (sirih gading, monstera muda). Pangkal di (x,y), ujung ke arah rot. */
export function heartPath(s: number) {
  return `M0 ${f(-0.12 * s)} C${f(-0.35 * s)} ${f(0.12 * s)} ${f(-0.78 * s)} ${f(-0.18 * s)} ${f(-0.56 * s)} ${f(-0.56 * s)} C${f(-0.4 * s)} ${f(-0.82 * s)} ${f(-0.12 * s)} ${f(-0.9 * s)} 0 ${f(-s)} C${f(0.12 * s)} ${f(-0.9 * s)} ${f(0.4 * s)} ${f(-0.82 * s)} ${f(0.56 * s)} ${f(-0.56 * s)} C${f(0.78 * s)} ${f(-0.18 * s)} ${f(0.35 * s)} ${f(0.12 * s)} 0 ${f(-0.12 * s)}Z`;
}

export function Heart({ x, y, s, rot = 0, fill, vein }: { x: number; y: number; s: number; rot?: number; fill: string; vein?: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
      <path d={heartPath(s)} fill={fill} />
      {vein && <path d={`M0 ${f(-0.1 * s)} L0 ${f(-0.8 * s)}`} stroke={vein} strokeWidth={0.7} strokeLinecap="round" opacity={0.5} />}
    </g>
  );
}

/** Daun bergerigi (mint). */
export function serratedPath(len: number, w: number, teeth = 5) {
  const pts: [number, number][] = [];
  const n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const half = w * Math.pow(Math.sin(Math.PI * Math.min(t * 1.08, 1)), 0.85) * (i % 2 ? 1.12 : 0.9);
    pts.push([-half, -len * t]);
  }
  const right = pts.map(([x, y]) => [-x, y] as [number, number]).reverse();
  const all = [...pts, ...right];
  return `M0 0 ${all.map(([x, y]) => `L${f(x)} ${f(y)}`).join(" ")}Z`;
}

export function Serrated({ x, y, len, w, rot = 0, fill, vein }: { x: number; y: number; len: number; w: number; rot?: number; fill: string; vein?: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
      <path d={serratedPath(len, w)} fill={fill} />
      {vein && <path d={`M0 0 L0 ${f(-len * 0.8)}`} stroke={vein} strokeWidth={0.6} opacity={0.5} />}
    </g>
  );
}

/** Batang (garis lembut). */
export function Stem({ d, color, w = 1.6 }: { d: string; color: string; w?: number }) {
  return <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

/** Cincin kelopak elips di sekitar (cx,cy). */
export function Petals({
  cx,
  cy,
  n,
  len,
  w,
  fill,
  rot0 = 0,
  inner = 0,
}: {
  cx: number;
  cy: number;
  n: number;
  len: number;
  w: number;
  fill: string;
  rot0?: number;
  inner?: number;
}) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = rot0 + (360 / n) * i;
        return <ellipse key={i} cx={0} cy={f(-(inner + len / 2))} rx={f(w / 2)} ry={f(len / 2)} fill={fill} transform={`translate(${f(cx)} ${f(cy)}) rotate(${f(a)})`} />;
      })}
    </g>
  );
}

/** Titik pada kurva Bezier kuadrat. */
export function quad(p0: [number, number], p1: [number, number], p2: [number, number], t: number): [number, number] {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}

/** Sudut (derajat, 0 = ke atas) garis singgung kurva kuadrat. */
export function quadAngle(p0: [number, number], p1: [number, number], p2: [number, number], t: number) {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

/** Daun menyirip (pakis, putri malu): tulang daun melengkung + anak daun mengecil ke ujung. */
export function Frond({
  base,
  ctrl,
  tip,
  n,
  size,
  fill,
  rib,
  ribW = 1.1,
  spread = 68,
}: {
  base: [number, number];
  ctrl: [number, number];
  tip: [number, number];
  n: number;
  size: number;
  fill: string;
  rib: string;
  ribW?: number;
  spread?: number;
}) {
  const items: ReactElement[] = [];
  for (let i = 1; i <= n; i++) {
    const t = 0.12 + (0.84 * i) / n;
    const [x, y] = quad(base, ctrl, tip, t);
    const a = quadAngle(base, ctrl, tip, t);
    const s = size * (1 - t * 0.55);
    items.push(<Leaf key={`l${i}`} x={x} y={y} len={s} w={s * 0.42} rot={a - spread} fill={fill} />);
    items.push(<Leaf key={`r${i}`} x={x} y={y} len={s} w={s * 0.42} rot={a + spread} fill={fill} />);
  }
  return (
    <g>
      <Stem d={`M${base[0]} ${base[1]} Q${ctrl[0]} ${ctrl[1]} ${tip[0]} ${tip[1]}`} color={rib} w={ribW} />
      {items}
    </g>
  );
}

/** Spiral ujung pakis yang menggulung. */
export function Fiddlehead({ x, y, r, color, w = 1.4, flip = false }: { x: number; y: number; r: number; color: string; w?: number; flip?: boolean }) {
  const s = flip ? -1 : 1;
  const d = `M${f(x)} ${f(y)} a${f(r)} ${f(r)} 0 1 ${flip ? 0 : 1} ${f(s * 2 * r)} 0 a${f(r * 0.62)} ${f(r * 0.62)} 0 1 ${flip ? 0 : 1} ${f(-s * 1.2 * r)} 0 a${f(r * 0.3)} ${f(r * 0.3)} 0 1 ${flip ? 0 : 1} ${f(s * 0.55 * r)} 0`;
  return <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />;
}

/** Tahap 1 (Biji) — sama untuk semua jenis. */
export function Seed({ c }: { c: PlantColors }) {
  return (
    <g>
      <ellipse cx={50} cy={77.6} rx={5.2} ry={3.7} fill={c.br} transform="rotate(-18 50 77.6)" />
      <ellipse cx={48.3} cy={76.4} rx={1.6} ry={0.9} fill={c.cr} opacity={0.7} transform="rotate(-18 48.3 76.4)" />
    </g>
  );
}

/** Tahap 2 (Kecambah) — sama untuk semua jenis. */
export function Sprout({ c }: { c: PlantColors }) {
  return (
    <g>
      <Stem d="M50 80 Q49.4 73 50 66" color={c.gd} w={1.7} />
      <Leaf x={50} y={66.5} len={11} w={5.4} rot={-58} fill={c.g} vein={c.gd} />
      <Leaf x={50} y={66.5} len={10} w={5} rot={56} fill={c.gl} vein={c.gd} />
    </g>
  );
}

export { f as round };
