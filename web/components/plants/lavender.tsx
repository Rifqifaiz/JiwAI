import { Leaf, Stem, type PlantArt } from "./parts";

/** Lavender — rumpun daun sempit abu-hijau; mekar: tangkai ungu redup. */
const TIPS: [number, number][] = [
  [35, 30],
  [43, 22],
  [50, 17],
  [57, 22],
  [65, 30],
];

const base = (len: number, fill: string, fill2: string) =>
  [-50, -32, -14, 4, 22, 40, 56].map((r, i) => <Leaf key={r} x={50} y={80} len={len - (i % 2) * 3} w={2.2} rot={r} fill={i % 2 ? fill2 : fill} />);

export const lavender: PlantArt = {
  tunas: (c) => <g>{base(13, c.g, c.gl)}</g>,
  muda: (c) => (
    <g>
      {TIPS.map(([x, y]) => (
        <Stem key={x} d={`M50 79 Q${(50 + x) / 2} ${(80 + y) / 2 + 4} ${x} ${y}`} color={c.gd} w={1.2} />
      ))}
      {base(17, c.g, c.gl)}
    </g>
  ),
  bunga: (c) => (
    <g>
      {TIPS.map(([x, y]) => {
        const dx = (50 - x) / 62;
        return Array.from({ length: 7 }, (_, i) => (
          <ellipse
            key={`${x}-${i}`}
            cx={x + dx * i * 2.4 + (i % 2 ? 1.5 : -1.5)}
            cy={y + i * 2.4}
            rx={1.9}
            ry={1.4}
            fill={i % 2 ? c.ad : c.a}
          />
        ));
      })}
    </g>
  ),
};
