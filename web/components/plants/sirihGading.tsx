import { Heart, Stem, type PlantArt, type PlantColors } from "./parts";

/** Sirih Gading — sulur berdaun hati yang merambat di tiang; mekar: sulur menjuntai. */
const pole = (top: number, c: PlantColors) => (
  <g>
    <rect x={47} y={top} width={6} height={80 - top} rx={3} fill={c.br} />
    {Array.from({ length: Math.floor((80 - top) / 7) }, (_, i) => (
      <path key={i} d={`M47.6 ${top + 4 + i * 7} q2.4 1.4 4.8 0`} stroke={c.cr} strokeWidth={0.6} fill="none" opacity={0.5} />
    ))}
  </g>
);

const leaf = (x: number, y: number, s: number, rot: number, c: PlantColors, k: number) => (
  <g key={`${x}${y}`}>
    <Heart x={x} y={y} s={s} rot={rot} fill={k % 2 ? c.g : c.gd} vein={c.a} />
    <path
      d={`M${x} ${y} l${(Math.sin((rot * Math.PI) / 180) * s * 0.5).toFixed(2)} ${(-Math.cos((rot * Math.PI) / 180) * s * 0.5).toFixed(2)}`}
      stroke={c.a}
      strokeWidth={1.4}
      strokeLinecap="round"
      opacity={0.7}
    />
  </g>
);

export const sirihGading: PlantArt = {
  tunas: (c) => (
    <g>
      {pole(54, c)}
      <Stem d="M50 80 C44 74 56 68 50 62" color={c.gd} w={1.3} />
      {leaf(48, 72, 10, -60, c, 0)}
      {leaf(52, 64, 9, 55, c, 1)}
    </g>
  ),
  muda: (c) => (
    <g>
      {pole(22, c)}
      <Stem d="M50 80 C40 72 60 64 50 56 C40 48 60 40 50 32 C46 28 50 25 51 22" color={c.gd} w={1.4} />
      {leaf(46, 74, 12, -62, c, 0)}
      {leaf(54, 66, 12, 60, c, 1)}
      {leaf(46, 57, 12, -55, c, 2)}
      {leaf(54, 48, 11, 58, c, 3)}
      {leaf(46, 40, 10, -50, c, 4)}
      {leaf(53, 30, 9, 45, c, 5)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Stem d="M53 80 C64 79 74 82 77 92 C79 100 77 106 75 111" color={c.gd} w={1.2} />
      <Stem d="M47 80 C36 79 27 83 24 92 C22 99 23 103 25 107" color={c.gd} w={1.2} />
      {leaf(70, 81, 7, 150, c, 0)}
      {leaf(78, 96, 6.5, 200, c, 1)}
      {leaf(75, 110, 6, 170, c, 0)}
      {leaf(30, 81, 7, 210, c, 1)}
      {leaf(22.5, 94, 6.5, 160, c, 0)}
      {leaf(25, 106, 5.5, 190, c, 1)}
    </g>
  ),
};
