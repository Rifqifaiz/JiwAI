import { Leaf, Petals, Stem, type PlantArt } from "./parts";

/** Chamomile — batang ramping berdaun halus; mekar: bunga putih bertengah kuning. */
const sprig = (x: number, y: number, rot: number, fill: string) => (
  <g>
    <Leaf x={x} y={y} len={6} w={1.5} rot={rot - 38} fill={fill} />
    <Leaf x={x} y={y} len={6} w={1.5} rot={rot + 38} fill={fill} />
  </g>
);

const STEMS = ["M50 80 C49 66 44 52 39 40", "M50 80 C51 64 52 48 51 31", "M50 80 C52 68 58 56 63 44"];
const TIPS: [number, number][] = [
  [39, 40],
  [51, 31],
  [63, 44],
];

export const chamomile: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 80 Q49 72 46 63" color={c.gd} w={1.3} />
      <Stem d="M50 80 Q52 73 55 66" color={c.gd} w={1.3} />
      {sprig(47.5, 70, -15, c.g)}
      {sprig(52.5, 72, 20, c.gl)}
      {sprig(46.5, 64, -10, c.g)}
      {sprig(54.6, 67, 18, c.g)}
    </g>
  ),
  muda: (c) => (
    <g>
      {STEMS.map((d) => (
        <Stem key={d} d={d} color={c.gd} w={1.3} />
      ))}
      {sprig(47.6, 66, -20, c.g)}
      {sprig(44, 54, -28, c.gl)}
      {sprig(50.8, 60, 0, c.g)}
      {sprig(51.6, 46, 4, c.gl)}
      {sprig(53.8, 66, 25, c.g)}
      {sprig(58.5, 55, 30, c.gl)}
      {sprig(49.4, 72, -6, c.g)}
      {TIPS.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={2.4} fill={c.g} />
      ))}
    </g>
  ),
  bunga: (c) => (
    <g>
      {TIPS.map(([x, y], i) => (
        <g key={x}>
          <Petals cx={x} cy={y} n={12} len={6.6 - i * 0.4} w={2.5} inner={1.8} fill={c.w} rot0={i * 9} />
          <circle cx={x} cy={y} r={3.2} fill={c.y} />
          <circle cx={x - 0.9} cy={y - 0.9} r={1} fill={c.cr} opacity={0.6} />
        </g>
      ))}
    </g>
  ),
};
