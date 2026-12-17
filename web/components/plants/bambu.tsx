import { Leaf, type PlantArt, type PlantColors } from "./parts";

/** Bambu — tiga batang beruas; mekar: rumpun daun lebih rimbun. */
type Culm = [x: number, top: number];

function culm([x, top]: Culm, c: PlantColors, k: number) {
  const nodes = [];
  for (let y = 80 - 11; y > top + 3; y -= 11) nodes.push(y);
  return (
    <g key={k}>
      <rect x={x - 2.6} y={top} width={5.2} height={80 - top} rx={2.6} fill={k % 2 ? c.a : c.ad} />
      <rect x={x - 1.6} y={top + 2} width={1.1} height={80 - top - 4} rx={0.55} fill={c.cr} opacity={0.35} />
      {nodes.map((y) => (
        <path key={y} d={`M${x - 3} ${y} Q${x} ${y + 1.4} ${x + 3} ${y}`} stroke={c.gd} strokeWidth={1.1} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
}

const spray = (x: number, y: number, dir: 1 | -1, c: PlantColors, s = 1) => (
  <g key={`${x}${y}${dir}`}>
    <Leaf x={x} y={y} len={13 * s} w={2.6 * s} rot={dir * 62} fill={c.g} vein={c.gd} />
    <Leaf x={x} y={y} len={11 * s} w={2.4 * s} rot={dir * 92} fill={c.gl} vein={c.gd} />
    <Leaf x={x} y={y} len={9 * s} w={2.2 * s} rot={dir * 120} fill={c.g} />
  </g>
);

const MUDA: Culm[] = [
  [40, 30],
  [50, 13],
  [60, 38],
];

export const bambu: PlantArt = {
  tunas: (c) => (
    <g>
      {culm([50, 56], c, 0)}
      {spray(50, 58, 1, c, 0.8)}
      {spray(50, 62, -1, c, 0.7)}
    </g>
  ),
  muda: (c) => (
    <g>
      {MUDA.map((m, i) => culm(m, c, i))}
      {spray(40, 33, -1, c)}
      {spray(50, 16, 1, c)}
      {spray(60, 41, 1, c)}
    </g>
  ),
  bunga: (c) => (
    <g>
      {spray(50, 16, -1, c, 0.9)}
      {spray(40, 47, -1, c, 0.85)}
      {spray(50, 36, 1, c, 0.85)}
      {spray(60, 58, 1, c, 0.8)}
      {spray(40, 33, 1, c, 0.7)}
      {spray(60, 41, -1, c, 0.7)}
    </g>
  ),
};
