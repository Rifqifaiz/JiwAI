import { Frond, Stem, type PlantArt } from "./parts";

/** Putri Malu — daun menyirip halus; mekar: bunga bulat merah muda. */
const POMS: [number, number][] = [
  [30, 46],
  [49, 30],
  [70, 42],
];

export const putriMalu: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 80 Q49 72 48 66" color={c.gd} w={1.3} />
      <Frond base={[48, 66]} ctrl={[44, 60]} tip={[38, 56]} n={6} size={3.4} fill={c.g} rib={c.gd} />
      <Frond base={[48, 66]} ctrl={[52, 59]} tip={[57, 55]} n={5} size={3.2} fill={c.gl} rib={c.gd} />
    </g>
  ),
  muda: (c) => (
    <g>
      <Stem d="M50 80 Q46 64 38 55" color={c.gd} w={1.3} />
      <Stem d="M50 80 Q52 62 61 52" color={c.gd} w={1.3} />
      <Stem d="M50 80 Q50 60 50 46" color={c.gd} w={1.3} />
      <Frond base={[38, 55]} ctrl={[30, 52]} tip={[22, 54]} n={7} size={3.6} fill={c.g} rib={c.gd} />
      <Frond base={[38, 55]} ctrl={[33, 46]} tip={[30, 39]} n={7} size={3.6} fill={c.gl} rib={c.gd} />
      <Frond base={[61, 52]} ctrl={[69, 49]} tip={[78, 51]} n={7} size={3.6} fill={c.g} rib={c.gd} />
      <Frond base={[61, 52]} ctrl={[66, 44]} tip={[68, 36]} n={7} size={3.6} fill={c.gl} rib={c.gd} />
      <Frond base={[50, 46]} ctrl={[46, 38]} tip={[42, 31]} n={6} size={3.4} fill={c.g} rib={c.gd} />
      <Frond base={[50, 46]} ctrl={[55, 39]} tip={[58, 32]} n={6} size={3.4} fill={c.gl} rib={c.gd} />
      <Frond base={[50, 70]} ctrl={[42, 68]} tip={[34, 70]} n={6} size={3.2} fill={c.gl} rib={c.gd} />
    </g>
  ),
  bunga: (c) => (
    <g>
      {POMS.map(([x, y]) => (
        <g key={x}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (Math.PI * 2 * i) / 16;
            return (
              <line
                key={i}
                x1={x}
                y1={y}
                x2={x + Math.cos(a) * 5.6}
                y2={y + Math.sin(a) * 5.6}
                stroke={c.pk}
                strokeWidth={0.8}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx={x} cy={y} r={3.6} fill={c.a} />
          <circle cx={x - 1} cy={y - 1} r={1.2} fill={c.w} opacity={0.5} />
        </g>
      ))}
    </g>
  ),
};
