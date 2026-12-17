import { Leaf, Petals, Stem, type PlantArt, type PlantColors } from "./parts";

/** Melati — semak berdaun oval mengilap; mekar: kuntum putih + bulan sabit kecil. */
const pair = (x: number, y: number, rot: number, c: PlantColors, s = 1) => (
  <g>
    <Leaf x={x} y={y} len={8.5 * s} w={4.6 * s} rot={rot - 58} fill={c.gd} vein={c.gl} />
    <Leaf x={x} y={y} len={8 * s} w={4.4 * s} rot={rot + 58} fill={c.g} vein={c.gl} />
  </g>
);

const STEMS = ["M50 80 Q48 66 43 55 Q39 47 33 42", "M50 80 Q52 63 56 50 Q59 41 65 35", "M50 80 Q50 62 50 42 Q50 32 49 25"];
const FLOWERS: [number, number, number][] = [
  [33, 41, 1],
  [49, 24, 1.1],
  [65, 34, 1],
  [42, 55, 0.8],
  [57, 50, 0.8],
];

export const melati: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 80 Q50 70 50 59" color={c.gd} />
      {pair(50, 72, 0, c, 0.85)}
      {pair(50, 63, 0, c, 0.75)}
    </g>
  ),
  muda: (c) => (
    <g>
      {STEMS.map((d) => (
        <Stem key={d} d={d} color={c.gd} />
      ))}
      {pair(49, 70, -10, c)}
      {pair(44.5, 58, -30, c)}
      {pair(37, 45, -45, c, 0.85)}
      {pair(53, 62, 20, c)}
      {pair(58.5, 46, 35, c, 0.9)}
      {pair(50, 50, 0, c, 0.9)}
      {pair(50, 34, 0, c, 0.75)}
    </g>
  ),
  bunga: (c) => (
    <g>
      {FLOWERS.map(([x, y, s]) => (
        <g key={`${x}${y}`}>
          <Petals cx={x} cy={y} n={5} len={4.4 * s} w={2.8 * s} inner={0.6} fill={c.w} rot0={18} />
          <circle cx={x} cy={y} r={1.1 * s} fill={c.y} />
        </g>
      ))}
      <ellipse cx={38} cy={50} rx={1.2} ry={2.2} fill={c.w} transform="rotate(-30 38 50)" />
      <ellipse cx={61} cy={41} rx={1.2} ry={2.2} fill={c.w} transform="rotate(30 61 41)" />
      <path d="M83 8 A7.5 7.5 0 1 0 89 20 A6 6 0 0 1 83 8Z" fill={c.y} opacity={0.85} />
    </g>
  ),
};
