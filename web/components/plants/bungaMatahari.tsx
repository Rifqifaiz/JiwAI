import { Heart, Petals, Stem, type PlantArt } from "./parts";

/** Bunga Matahari — batang tegak berdaun lebar; mekar: satu bunga besar. */
export const bungaMatahari: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 80 L50 63" color={c.gd} w={2} />
      <Heart x={50} y={70} s={12} rot={-62} fill={c.g} vein={c.gd} />
      <Heart x={50} y={66} s={11} rot={60} fill={c.gl} vein={c.gd} />
    </g>
  ),
  muda: (c) => (
    <g>
      <Stem d="M50 80 C50 62 51 42 50 25" color={c.gd} w={2.4} />
      <Heart x={50} y={72} s={15} rot={-60} fill={c.g} vein={c.gd} />
      <Heart x={50} y={62} s={15} rot={58} fill={c.gl} vein={c.gd} />
      <Heart x={50.5} y={50} s={13} rot={-56} fill={c.gl} vein={c.gd} />
      <Heart x={50.5} y={40} s={11} rot={54} fill={c.g} vein={c.gd} />
      <circle cx={50} cy={24} r={5} fill={c.g} />
      <path d="M45.5 26 l-2 -4 M54.5 26 l2 -4 M50 19 l0 -2.5" stroke={c.gd} strokeWidth={1.2} strokeLinecap="round" />
    </g>
  ),
  bunga: (c) => (
    <g>
      <Petals cx={50} cy={22} n={16} len={10} w={4.4} inner={6.5} fill={c.ad} rot0={11} />
      <Petals cx={50} cy={22} n={16} len={10} w={4.2} inner={6.2} fill={c.a} />
      <circle cx={50} cy={22} r={8} fill={c.br} />
      {[
        [-3, -3], [0, -4], [3, -3], [-4, 0], [0, 0], [4, 0], [-3, 3], [0, 4], [3, 3],
      ].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={50 + dx} cy={22 + dy} r={0.8} fill={c.cr} opacity={0.45} />
      ))}
    </g>
  ),
};
