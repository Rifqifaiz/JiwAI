import type { PlantArt, PlantColors } from "./parts";

/** Lumut — gundukan lembut di atas batu; mekar: tangkai spora kecil. */
const stone = (c: PlantColors) => (
  <g>
    <path d="M30 80 C28 70 36 60 48 59 C60 58 72 64 71 74 C71 78 69 80 67 80Z" fill={c.st} />
    <path d="M60 64 C66 66 69 70 69 75" stroke={c.cr} strokeWidth={1.2} fill="none" strokeLinecap="round" opacity={0.6} />
  </g>
);

const bumps = (list: [number, number, number][], c: PlantColors) =>
  list.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={[c.g, c.a, c.gl, c.gd][i % 4]} />);

const MOUND: [number, number, number][] = [
  [34, 72, 5.5], [40, 66, 6.5], [48, 62, 7], [56, 62, 6.5], [63, 66, 6], [68, 72, 4.8],
  [44, 70, 5], [53, 68, 5.4], [60, 72, 4.5], [37, 76, 3.6],
];

export const lumut: PlantArt = {
  tunas: (c) => (
    <g>
      {stone(c)}
      {bumps(
        [
          [38, 67, 4.2],
          [44, 63.5, 4.6],
          [41, 70, 3.4],
          [49, 62.5, 3.2],
        ],
        c
      )}
    </g>
  ),
  muda: (c) => (
    <g>
      {stone(c)}
      {bumps(MOUND, c)}
      {MOUND.slice(0, 6).map(([x, y, r], i) => (
        <circle key={i} cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.28} fill={c.w} opacity={0.18} />
      ))}
    </g>
  ),
  bunga: (c) => (
    <g>
      {[
        [40, 60, -12, 11],
        [47, 56, -4, 13],
        [54, 56, 6, 12],
        [61, 60, 14, 10],
        [50, 58, 0, 8],
      ].map(([x, y, rot, h]) => (
        <g key={x} transform={`rotate(${rot} ${x} ${y})`}>
          <line x1={x} y1={y} x2={x} y2={y - h} stroke={c.br} strokeWidth={0.7} strokeLinecap="round" />
          <ellipse cx={x} cy={y - h - 1.2} rx={1.1} ry={1.8} fill={c.or} />
        </g>
      ))}
    </g>
  ),
};
