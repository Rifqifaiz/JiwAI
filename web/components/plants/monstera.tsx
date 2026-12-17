import { heartPath, round as f, Stem, type PlantArt, type PlantColors } from "./parts";

/** Monstera — daun lebar berlubang; mekar: daun besar tambahan + seludang bunga krem. */
function holes(s: number) {
  const list: [number, number, number, number][] = [
    [-0.26, -0.5, 0.07, 0.035],
    [0.26, -0.5, 0.07, 0.035],
    [-0.3, -0.3, 0.075, 0.035],
    [0.3, -0.3, 0.075, 0.035],
    [-0.18, -0.7, 0.055, 0.03],
    [0.18, -0.7, 0.055, 0.03],
  ];
  return list
    .map(([x, y, rx, ry]) => {
      const cx = x * s, cy = y * s, a = rx * s, b = ry * s;
      return `M${f(cx - a)} ${f(cy)} a${f(a)} ${f(b)} 0 1 0 ${f(2 * a)} 0 a${f(a)} ${f(b)} 0 1 0 ${f(-2 * a)} 0Z`;
    })
    .join(" ");
}

function bigLeaf(x: number, y: number, s: number, rot: number, fill: string, c: PlantColors, withHoles = true) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.22 1)`}>
      <path d={`${heartPath(s)} ${withHoles ? holes(s) : ""}`} fill={fill} fillRule="evenodd" />
      <path d={`M0 ${f(-0.1 * s)} L0 ${f(-0.85 * s)}`} stroke={c.gl} strokeWidth={0.8} opacity={0.6} />
    </g>
  );
}

export const monstera: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 80 Q48 70 46 62" color={c.gd} w={1.6} />
      {bigLeaf(46, 63, 15, -12, c.g, c, false)}
    </g>
  ),
  muda: (c) => (
    <g>
      <Stem d="M50 80 Q42 62 35 50" color={c.gd} w={1.8} />
      <Stem d="M50 80 Q53 56 56 34" color={c.gd} w={1.8} />
      <Stem d="M50 80 Q60 66 66 56" color={c.gd} w={1.8} />
      {bigLeaf(35, 51, 22, -40, c.a, c)}
      {bigLeaf(56, 35, 25, 6, c.g, c)}
      {bigLeaf(66, 57, 18, 48, c.ad, c)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Stem d="M50 80 Q46 70 42 64" color={c.gd} w={1.5} />
      <path d="M42 64 C34 60 34 48 40 43 C44 48 46 57 42 64Z" fill={c.cr} />
      <ellipse cx={39.6} cy={53} rx={1.4} ry={5} fill={c.y} transform="rotate(8 39.6 53)" />
      <Stem d="M50 80 Q56 76 60 70" color={c.gd} w={1.6} />
      {bigLeaf(60, 71, 16, 70, c.g, c)}
    </g>
  ),
};
