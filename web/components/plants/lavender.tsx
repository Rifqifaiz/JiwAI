import { Leaf, Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Lavender — bulir bunga ungu lembut bertingkat ramping dengan rok daun abu-hijau. */
const FLO_MUDA: [x: number, y: number, rx: number, ry: number, rot: number, k: 0 | 1 | 2][] = [
  // puncak
  [50, 15, 5.2, 6.2, 0, 1],
  // tingkat atas
  [44.5, 22, 5.4, 6, -18, 0],
  [55.5, 22, 5.4, 6, 18, 2],
  [50, 24, 5.6, 5.6, 0, 1],
  // tingkat 2
  [40.5, 31, 6.2, 6.6, -24, 2],
  [59.5, 31, 6.2, 6.6, 24, 0],
  [46.5, 33, 6.2, 6, -8, 1],
  [53.5, 33, 6.2, 6, 8, 1],
  // tingkat 3
  [36.5, 42, 6.8, 7.2, -26, 0],
  [63.5, 42, 6.8, 7.2, 26, 2],
  // tingkat 4 (mengapit wajah)
  [34, 54, 7.4, 7.8, -22, 2],
  [66, 54, 7.4, 7.8, 22, 0],
  // tingkat 5 (bawah wajah)
  [35.5, 66, 7.2, 7.2, -16, 0],
  [64.5, 66, 7.2, 7.2, 16, 2],
  [41.5, 74, 7, 6.4, -10, 2],
  [58.5, 74, 7, 6.4, 10, 0],
  [50, 76, 7.4, 6.2, 0, 1],
];

const FLO_TUNAS: [x: number, y: number, rx: number, ry: number, rot: number, k: 0 | 1 | 2][] = [
  [50, 41, 4.8, 5.6, 0, 1],
  [44.5, 48, 5.4, 5.8, -18, 0],
  [55.5, 48, 5.4, 5.8, 18, 2],
  [40, 57, 6.2, 6.6, -22, 2],
  [60, 57, 6.2, 6.6, 22, 0],
  [39.5, 68, 6.2, 6.2, -16, 0],
  [60.5, 68, 6.2, 6.2, 16, 2],
  [44, 75, 6, 5.5, -8, 2],
  [56, 75, 6, 5.5, 8, 0],
  [50, 77, 6.2, 5.4, 0, 1],
];

const florets = (list: typeof FLO_MUDA, c: PlantColors) => {
  const pal = [c.a, c.al, c.ad];
  return list.map(([x, y, rx, ry, rot, k], i) => (
    <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={pal[k]} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} />
  ));
};

const leafSkirt = (c: PlantColors, y: number, scale = 1) => (
  <g transform={`translate(50 ${y}) scale(${scale}) translate(-50 ${-y})`}>
    {[-62, -40, -18, 18, 40, 62].map((r, i) => (
      <Leaf key={`u${r}`} x={50} y={y + 8} len={22 - (i % 2) * 3} w={3.6} rot={r} fill={i % 2 ? c.g : c.gd} />
    ))}
    <path d={`M36 ${y} Q50 ${y - 4} 64 ${y} L62 98 Q50 103 38 98Z`} fill={c.g} />
    {[-124, -148, -172, 172, 148, 124].map((r, i) => (
      <Leaf key={`d${r}`} x={50 + (r > 0 ? 4 : -4)} y={y + 2} len={19 + (i % 2) * 2.5} w={3.5} rot={r} fill={i % 2 ? c.gl : c.g} />
    ))}
  </g>
);

const sideSpike = (bx: number, by: number, tx: number, ty: number, dir: -1 | 1, c: PlantColors) => (
  <g>
    <Stem d={`M${bx} ${by} Q${f((bx + tx) / 2 + dir * 4)} ${f((by + ty) / 2 + 8)} ${tx} ${ty}`} color={c.gd} w={1.6} />
    {Array.from({ length: 6 }, (_, i) => {
      const t = i / 5;
      const x = tx + (bx - tx) * t * 0.34;
      const y = ty + i * 3.8;
      return (
        <g key={i}>
          <ellipse cx={f(x - 1.9)} cy={f(y)} rx={2.5} ry={2} fill={i % 2 ? c.ad : c.a} />
          <ellipse cx={f(x + 1.9)} cy={f(y + 0.8)} rx={2.5} ry={2} fill={i % 2 ? c.al : c.a} />
        </g>
      );
    })}
    <ellipse cx={tx} cy={ty - 2} rx={2.3} ry={2.8} fill={c.al} />
  </g>
);

export const lavender: PlantArt = {
  tunas: (c) => (
    <g>
      {leafSkirt(c, 81, 0.86)}
      {florets(FLO_TUNAS, c)}
      <ellipse cx={50} cy={62} rx={11.5} ry={12.5} fill={c.a} />
      <ellipse cx={45.5} cy={53} rx={3.2} ry={4.6} fill={c.w} opacity={0.28} transform="rotate(-18 45.5 53)" />
    </g>
  ),
  muda: (c) => (
    <g>
      {leafSkirt(c, 79, 1)}
      {florets(FLO_MUDA, c)}
      {/* bantalan kuntum halus di tengah agar wajah terbaca jelas */}
      <ellipse cx={50} cy={55} rx={14.5} ry={16.5} fill={c.a} />
      <ellipse cx={48.5} cy={53} rx={11} ry={12.5} fill={c.al} opacity={0.48} />
      <ellipse cx={46} cy={22} rx={2.2} ry={3.4} fill={c.w} opacity={0.35} transform="rotate(-14 46 22)" />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {sideSpike(39, 82, 22, 29, -1, c)}
      {sideSpike(61, 82, 78, 31, 1, c)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <ellipse cx={28} cy={18} rx={2.2} ry={1.3} fill={c.al} transform="rotate(-28 28 18)" />
      <ellipse cx={72} cy={19} rx={2} ry={1.2} fill={c.a} transform="rotate(24 72 19)" />
      <Spark x={35} y={12} r={2} fill={c.al} />
      <Spark x={67} y={14} r={2.2} fill={c.lil} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 15,
          limb: c.gd,
          leftArm: { x: 37, y: 80, len: 13.5, angle: 28, curve: 4, style: "stem", w: 3.1 },
          rightArm: { x: 63, y: 80, len: 13.5, angle: 14, curve: 4, style: "stem", w: 3.1 },
          legs: { lx: 43.5, rx: 56.5, y: 98, w: 3.3, style: "stem" },
          face: { x: 50, y: 63, s: 0.85, spread: 4.8, mood: "calm", blush: "#E395AD" },
          dew: [
            [42, 46],
            [59, 52],
          ],
        }
      : {
          shadowRx: 17,
          limb: c.gd,
          leftArm: { x: 36, y: 76, len: 16, angle: 26, curve: 4, style: "stem", w: 3.3 },
          rightArm: { x: 64, y: 76, len: 16, angle: 10, curve: 4, style: "stem", w: 3.3 },
          legs: { lx: 43, rx: 57, y: 97, w: 3.4, style: "stem" },
          face: { x: 50, y: 56, s: 0.96, spread: 5.1, mood: "calm", blush: "#DF8DA8" },
          dew: [
            [36, 36],
            [63, 44],
            [40, 72],
          ],
        },
};
