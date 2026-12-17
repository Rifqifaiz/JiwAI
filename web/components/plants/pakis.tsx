import { Fiddlehead, Frond, Stem, type PlantArt } from "./parts";

/** Pakis — daun menyirip melengkung; mekar: daun muda yang masih menggulung di ujung. */
const FRONDS: [[number, number], [number, number], number][] = [
  [[34, 58], [20, 52], 8],
  [[40, 40], [30, 30], 9],
  [[50, 34], [52, 16], 10],
  [[60, 40], [70, 30], 9],
  [[66, 58], [80, 52], 8],
];

export const pakis: PlantArt = {
  tunas: (c) => (
    <g>
      <Frond base={[50, 80]} ctrl={[42, 66]} tip={[36, 58]} n={7} size={4.4} fill={c.g} rib={c.gd} />
      <Stem d="M51 80 Q54 70 56 64" color={c.gd} w={1.3} />
      <Fiddlehead x={56} y={64} r={2.6} color={c.gd} />
    </g>
  ),
  muda: (c) => (
    <g>
      {FRONDS.map(([ctrl, tip, n], i) => (
        <Frond key={i} base={[50, 80]} ctrl={ctrl} tip={tip} n={n} size={5.4} fill={i % 2 ? c.gl : c.g} rib={c.gd} />
      ))}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Stem d="M50 80 Q45 60 44 46" color={c.gd} w={1.4} />
      <Fiddlehead x={44} y={46} r={3} color={c.gd} w={1.6} flip />
      <Stem d="M50 80 Q56 60 57 40" color={c.gd} w={1.4} />
      <Fiddlehead x={57} y={40} r={3.2} color={c.gd} w={1.6} />
      <Stem d="M50 80 Q52 66 51 56" color={c.g} w={1.3} />
      <Fiddlehead x={51} y={56} r={2.4} color={c.g} w={1.4} />
    </g>
  ),
};
