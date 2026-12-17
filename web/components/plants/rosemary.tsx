import { quad, quadAngle, round as f, Stem, type PlantArt, type PlantColors } from "./parts";

/** Rosemary — ranting tegak berdaun jarum; mekar: bunga biru kecil. */
type P = [number, number];
type Twig = [P, P, P];
const TUNAS: Twig[] = [
  [[48, 80], [47, 70], [45, 60]],
  [[52, 80], [53, 72], [55, 64]],
];
const MUDA: Twig[] = [
  [[45, 80], [40, 60], [32, 40]],
  [[48, 80], [45, 54], [43, 28]],
  [[50, 80], [51, 50], [52, 22]],
  [[52, 80], [56, 56], [60, 32]],
  [[55, 80], [62, 62], [69, 46]],
];

function twig([p0, p1, p2]: Twig, c: PlantColors, k: number) {
  const n = 9;
  return (
    <g key={k}>
      <Stem d={`M${p0[0]} ${p0[1]} Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`} color={c.br} w={1.2} />
      {Array.from({ length: n }, (_, i) => {
        const t = 0.2 + (0.8 * i) / (n - 1);
        const [x, y] = quad(p0, p1, p2, t);
        const a = quadAngle(p0, p1, p2, t) + (i % 2 ? 48 : -48);
        const r = (a * Math.PI) / 180;
        return <line key={i} x1={f(x)} y1={f(y)} x2={f(x + Math.sin(r) * 4.6)} y2={f(y - Math.cos(r) * 4.6)} stroke={i % 3 ? c.g : c.gd} strokeWidth={1.3} strokeLinecap="round" />;
      })}
    </g>
  );
}

export const rosemary: PlantArt = {
  tunas: (c) => <g>{TUNAS.map((t, i) => twig(t, c, i))}</g>,
  muda: (c) => <g>{MUDA.map((t, i) => twig(t, c, i))}</g>,
  bunga: (c) =>
    (
      <g>
        {MUDA.flatMap(([p0, p1, p2], k) =>
          [0.55, 0.72, 0.9].map((t, i) => {
            const [x, y] = quad(p0, p1, p2, t);
            const dx = i % 2 ? 2 : -2;
            return (
              <g key={`${k}${i}`}>
                <circle cx={f(x + dx)} cy={f(y)} r={1.5} fill={i % 2 ? c.bl : c.lil} />
                <circle cx={f(x + dx)} cy={f(y)} r={0.5} fill={c.w} />
              </g>
            );
          })
        )}
      </g>
    ),
};
