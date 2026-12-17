import { Leaf, Spark, round as f, type PlantArt, type PlantColors } from "./parts";

/** Bambu — batang hijau-kekuningan beruas tegas dengan rumpun daun runcing ramping. */
function culm(cx: number, top: number, bottom: number, w: number, nodes: number[], c: PlantColors, main = true) {
  const hw = w / 2;
  const fill = main ? c.a : c.ad;
  return (
    <g>
      <rect x={f(cx - hw)} y={top} width={w} height={f(bottom - top)} rx={main ? 7.5 : 4} fill={fill} stroke={c.gd} strokeWidth={0.5} />
      {/* kilau vertikal batang */}
      <rect x={f(cx - hw + w * 0.16)} y={f(top + 3)} width={f(w * 0.2)} height={f(bottom - top - 6)} rx={f(w * 0.1)} fill={c.al} opacity={main ? 0.55 : 0.35} />
      {/* lubang potongan rapi di puncak */}
      <ellipse cx={cx} cy={f(top + (main ? 3.2 : 2))} rx={f(hw * 0.72)} ry={main ? 2.1 : 1.2} fill={c.gd} opacity={0.55} />
      {/* ruas-ruas bambu menonjol */}
      {nodes.map((y) => (
        <g key={y}>
          <path d={`M${f(cx - hw - 1.2)} ${y} Q${cx} ${f(y + 2.2)} ${f(cx + hw + 1.2)} ${y}`} stroke={c.gd} strokeWidth={main ? 2.1 : 1.35} fill="none" strokeLinecap="round" />
          <path d={`M${f(cx - hw + 0.5)} ${f(y - 1.4)} Q${cx} ${f(y + 0.4)} ${f(cx + hw - 0.5)} ${f(y - 1.4)}`} stroke={c.al} strokeWidth={0.9} fill="none" strokeLinecap="round" opacity={0.65} />
        </g>
      ))}
    </g>
  );
}

const spray = (x: number, y: number, dir: 1 | -1, c: PlantColors, s = 1) => (
  <g>
    <Leaf x={x} y={y} len={22 * s} w={4 * s} rot={dir * 52} fill={c.g} vein={c.gd} />
    <Leaf x={x} y={y} len={19 * s} w={3.6 * s} rot={dir * 82} fill={c.gl} vein={c.gd} />
    <Leaf x={x} y={y} len={15 * s} w={3.2 * s} rot={dir * 112} fill={c.g} />
  </g>
);

export const bambu: PlantArt = {
  tunas: (c) => (
    <g>
      {spray(39, 55, -1, c, 0.72)}
      {spray(61, 51, 1, c, 0.8)}
      {culm(50, 46, 100, 24, [61, 87], c, true)}
    </g>
  ),
  muda: (c) => (
    <g>
      {/* batang pendamping ramping rapat di kiri */}
      {spray(27, 50, -1, c, 0.78)}
      {culm(31.5, 44, 98, 10, [62, 80], c, false)}
      {/* daun-daun bambu ramping yang melambai */}
      {spray(37, 36, -1, c, 0.96)}
      {spray(63, 32, 1, c, 1.05)}
      {spray(58, 22, 1, c, 0.82)}
      {/* batang utama kokoh; ruas di y=51 & y=84 membingkai wajah dengan bersih */}
      {culm(50, 20, 100, 28, [35, 51, 84], c, true)}
      {spray(37, 50, -1, c, 0.65)}
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* batang pendamping ketiga rapat di kanan belakang */}
      {spray(73, 46, 1, c, 0.82)}
      {culm(68.5, 40, 98, 10, [58, 78], c, false)}
      {spray(42, 22, -1, c, 0.9)}
      {spray(27, 68, -1, c, 0.62)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={30} y={14} r={2.2} fill={c.al} />
      <Spark x={72} y={14} r={2.2} fill={c.y} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 16,
          limb: c.ad,
          limbShade: c.gd,
          leftArm: { x: 38, y: 74, len: 13, angle: 22, curve: -3, style: "joint", w: 3.6, front: true },
          rightArm: { x: 62, y: 74, len: 13.5, angle: -18, curve: 3, style: "joint", w: 3.6, front: true },
          legs: { lx: 43, rx: 57, y: 99, w: 3.8, style: "joint", shoe: c.gd },
          face: { x: 50, y: 74, s: 0.88, spread: 4.9, mood: "steady" },
          dew: [
            [42, 54],
            [59, 54],
          ],
        }
      : {
          shadowRx: 20,
          limb: c.ad,
          limbShade: c.gd,
          leftArm: { x: 27, y: 71, len: 14, angle: 24, curve: -3.5, style: "joint", w: 3.9 },
          rightArm: { x: stage === 5 ? 73 : 64, y: 70, len: 14.5, angle: -20, curve: 3, style: "joint", w: 3.9 },
          legs: { lx: 42.5, rx: 57.5, y: 99, w: 4.2, style: "joint", shoe: c.gd },
          face: { x: 50, y: 67, s: 0.98, spread: 5.6, mood: "steady" },
          dew: [
            [40, 29],
            [61, 44],
            [27, 56],
          ],
        },
};
