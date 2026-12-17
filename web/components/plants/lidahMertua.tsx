import { Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Lidah Mertua — kipas bilah pedang tegak bergaris zebra dengan tepi cerah. */
interface Blade {
  x: number;
  tx: number;
  ty: number;
  w: number;
  baseY: number;
}

const bladePath = ({ x, tx, ty, w, baseY }: Blade) => {
  const hw = w / 2;
  const my = f((baseY + ty) / 2);
  const foot = hw * 0.72;
  return `M${f(x - foot)} ${baseY} C${f(x - hw - 1)} ${f(baseY - 12)} ${f(x - hw - 1.5)} ${my} ${tx} ${ty} C${f(x + hw + 1.5)} ${my} ${f(x + hw + 1)} ${f(baseY - 12)} ${f(x + foot)} ${baseY} Q${x} ${f(baseY + 5)} ${f(x - foot)} ${baseY}Z`;
};

const drawBlade = (b: Blade, fill: string, c: PlantColors, bands: number[], key: string, edge?: string) => (
  <g key={key}>
    <path d={bladePath(b)} fill={fill} stroke={edge} strokeWidth={edge ? 1.15 : undefined} strokeLinejoin="round" />
    {bands.map((t) => {
      const y = b.baseY + (b.ty - b.baseY) * t;
      const cx = b.x + (b.tx - b.x) * t;
      const hw = (b.w / 2) * (1 - t * 0.92) * 0.82;
      return (
        <path
          key={t}
          d={`M${f(cx - hw)} ${f(y)} Q${f(cx - hw * 0.35)} ${f(y - 2.2)} ${f(cx)} ${f(y)} Q${f(cx + hw * 0.35)} ${f(y + 2.2)} ${f(cx + hw)} ${f(y)}`}
          stroke={c.gd}
          strokeWidth={1.35}
          fill="none"
          strokeLinecap="round"
          opacity={0.48}
        />
      );
    })}
  </g>
);

const BACK_MUDA: Blade[] = [
  { x: 35, tx: 21, ty: 38, w: 13.5, baseY: 97 },
  { x: 65, tx: 79, ty: 34, w: 13.5, baseY: 97 },
  { x: 42, tx: 33, ty: 19, w: 16.5, baseY: 99 },
  { x: 58, tx: 67, ty: 15, w: 16.5, baseY: 99 },
];
const FRONT_MUDA: Blade = { x: 50, tx: 50, ty: 11, w: 30, baseY: 100 };

const BACK_TUNAS: Blade[] = [{ x: 58, tx: 65, ty: 47, w: 14, baseY: 99 }];
const FRONT_TUNAS: Blade = { x: 48, tx: 46, ty: 39, w: 25, baseY: 100 };

export const lidahMertua: PlantArt = {
  tunas: (c) => (
    <g>
      {BACK_TUNAS.map((b, i) => drawBlade(b, c.g, c, [0.35, 0.56, 0.74], `bt${i}`, c.gl))}
      {drawBlade(FRONT_TUNAS, c.a, c, [0.58, 0.74], "ft", c.gl)}
    </g>
  ),
  muda: (c) => (
    <g>
      {BACK_MUDA.map((b, i) => drawBlade(b, i < 2 ? c.gd : c.g, c, [0.28, 0.46, 0.64, 0.8], `bm${i}`, c.gl))}
      {/* garis zebra hanya di atas & bawah agar ruang wajah tetap bersih */}
      {drawBlade(FRONT_MUDA, c.a, c, [0.09, 0.5, 0.64, 0.78], "fm", c.y)}
      <path d="M50 13 Q43 52 40 96" stroke={c.gl} strokeWidth={1.6} fill="none" opacity={0.35} strokeLinecap="round" />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* tangkai bunga krem khas sansevieria keluar rapi dari belakang bilah */}
      <Stem d="M62 72 Q78 52 86 30" color={c.gd} w={1.45} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 75 + i * 2.1;
        const y = 50 - i * 4.1;
        return (
          <g key={i}>
            <ellipse cx={f(x - 1.8)} cy={f(y)} rx={2} ry={1.1} fill={c.w} stroke={c.ln} strokeWidth={0.35} transform={`rotate(-35 ${f(x - 1.8)} ${f(y)})`} />
            <ellipse cx={f(x + 2.2)} cy={f(y - 0.8)} rx={2} ry={1.1} fill={c.cr} stroke={c.ln} strokeWidth={0.35} transform={`rotate(25 ${f(x + 2.2)} ${f(y - 0.8)})`} />
          </g>
        );
      })}
    </g>
  ),
  bunga: (c) => (
    <g>
      {[...BACK_MUDA, FRONT_MUDA].map((b, i) => (
        <path key={i} d={bladePath(b)} fill="none" stroke={c.y} strokeWidth={1.6} opacity={0.9} strokeLinejoin="round" />
      ))}
      <Spark x={86} y={22} r={2.3} fill={c.y} />
      <Spark x={20} y={26} r={2} fill={c.y} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 17,
          limb: c.gd,
          leftArm: { x: 37, y: 83, len: 12, angle: 34, curve: 3, style: "leaf", color: c.g, w: 3.8 },
          rightArm: { x: 60, y: 83, len: 12, angle: 16, curve: 3, style: "leaf", color: c.g, w: 3.8 },
          legs: { lx: 43, rx: 56, y: 100, w: 3.9, style: "leaf" },
          face: { x: 48, y: 79, s: 0.86, spread: 4.9, mood: "steady" },
          dew: [
            [40, 56],
            [62, 58],
          ],
        }
      : {
          shadowRx: 20,
          limb: c.gd,
          leftArm: { x: 34, y: 79, len: 14.5, angle: 30, curve: 3, style: "leaf", color: c.g, w: 4.1 },
          rightArm: { x: 66, y: 79, len: 14.5, angle: 12, curve: 3, style: "leaf", color: c.g, w: 4.1 },
          legs: { lx: 41.5, rx: 58.5, y: 100, w: 4.2, style: "leaf" },
          face: { x: 50, y: 74, s: 0.98, spread: 5.6, mood: "steady" },
          dew: [
            [35, 36],
            [65, 29],
            [53, 46],
          ],
        },
};
