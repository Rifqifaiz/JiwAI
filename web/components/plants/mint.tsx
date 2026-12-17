import { Serrated, Stem, type PlantArt, type PlantColors } from "./parts";

/** Mint — batang tegak dengan pasangan daun bergerigi; mekar: lebih rimbun + bulir ungu muda. */
const pair = (x: number, y: number, rot: number, s: number, c: PlantColors, k = 0) => (
  <g key={`${x}${y}`}>
    <Serrated x={x} y={y} len={9 * s} w={3.6 * s} rot={rot - 55} fill={k % 2 ? c.g : c.a} vein={c.gd} />
    <Serrated x={x} y={y} len={9 * s} w={3.6 * s} rot={rot + 55} fill={k % 2 ? c.a : c.g} vein={c.gd} />
  </g>
);
const STEMS = [
  "M46 80 Q44 62 39 42",
  "M50 80 Q50 58 50 30",
  "M54 80 Q57 62 61 44",
];

export const mint: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 80 L50 63" color={c.gd} w={1.5} />
      {pair(50, 74, 0, 0.95, c, 0)}
      {pair(50, 65, 0, 0.8, c, 1)}
    </g>
  ),
  muda: (c) => (
    <g>
      {STEMS.map((d) => (
        <Stem key={d} d={d} color={c.gd} w={1.5} />
      ))}
      {pair(45.4, 70, -8, 1, c, 0)}
      {pair(42.5, 57, -12, 0.95, c, 1)}
      {pair(40, 45, -15, 0.75, c, 0)}
      {pair(50, 66, 0, 1, c, 1)}
      {pair(50, 50, 0, 0.95, c, 0)}
      {pair(50, 35, 0, 0.75, c, 1)}
      {pair(55.6, 70, 10, 1, c, 1)}
      {pair(58.3, 57, 14, 0.95, c, 0)}
      {pair(60.6, 47, 16, 0.75, c, 1)}
    </g>
  ),
  bunga: (c) => (
    <g>
      {pair(47, 76, -30, 0.9, c, 1)}
      {pair(53, 76, 30, 0.9, c, 0)}
      {pair(44, 63, -20, 0.8, c, 0)}
      {pair(56.8, 63, 20, 0.8, c, 1)}
      {[
        [39, 42],
        [50, 30],
        [61, 44],
      ].map(([x, y]) =>
        [0, 1, 2, 3].map((i) => <ellipse key={`${x}${i}`} cx={x + (i % 2 ? 0.9 : -0.9)} cy={y - 1.5 - i * 2.1} rx={1.6} ry={1.2} fill={c.lil} />)
      )}
    </g>
  ),
};
