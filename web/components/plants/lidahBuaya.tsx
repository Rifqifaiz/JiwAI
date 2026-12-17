import { round as f, type PlantArt, type PlantColors } from "./parts";

/** Lidah Buaya — daun tebal bergerigi lembut; mekar: tangkai bunga tabung jingga. */
type L = [rot: number, len: number, w: number];

function thick([rot, len, w]: L, fill: string, c: PlantColors, k: number) {
  const d = `M${-w / 2} 0 Q${f(-w / 2)} ${f(-len * 0.55)} 0 ${-len} Q${f(w / 2)} ${f(-len * 0.55)} ${w / 2} 0Z`;
  const teeth = Array.from({ length: 4 }, (_, i) => {
    const t = 0.25 + i * 0.16;
    const hw = (w / 2) * (1 - t * t);
    return (
      <g key={i}>
        <path d={`M${f(-hw)} ${f(-len * t)} l-0.9 -0.5`} stroke={c.gl} strokeWidth={0.6} strokeLinecap="round" />
        <path d={`M${f(hw)} ${f(-len * t)} l0.9 -0.5`} stroke={c.gl} strokeWidth={0.6} strokeLinecap="round" />
      </g>
    );
  });
  return (
    <g key={k} transform={`translate(50 79) rotate(${rot})`}>
      <path d={d} fill={fill} />
      {teeth}
      {[0.3, 0.5].map((t) => (
        <ellipse key={t} cx={(k % 2 ? 0.8 : -0.8)} cy={f(-len * t)} rx={0.7} ry={0.45} fill={c.w} opacity={0.45} />
      ))}
    </g>
  );
}

const TUNAS: L[] = [[-24, 14, 6], [0, 17, 6.4], [24, 14, 6]];
const MUDA: L[] = [[-62, 22, 7], [-40, 27, 7.4], [-18, 30, 7.6], [4, 31, 7.6], [24, 29, 7.4], [44, 26, 7.2], [64, 21, 6.8]];

export const lidahBuaya: PlantArt = {
  tunas: (c) => <g>{TUNAS.map((l, i) => thick(l, i % 2 ? c.a : c.ad, c, i))}</g>,
  muda: (c) => (
    <g>
      {MUDA.map((l, i) => thick(l, i % 2 ? c.ad : c.a, c, i))}
      {thick([-10, 16, 6.4], c.al, c, 9)}
      {thick([14, 15, 6.2], c.al, c, 10)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <path d="M51 74 Q56 40 60 14" stroke={c.gd} strokeWidth={1.3} fill="none" strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => {
        const y = 15 + i * 2.6;
        const x = 60 - i * 0.35 + (i % 2 ? 1.8 : -1.8);
        return <ellipse key={i} cx={f(x)} cy={f(y)} rx={1} ry={2.6} fill={i < 2 ? c.y : c.or} transform={`rotate(${i % 2 ? -25 : 25} ${f(x)} ${f(y)})`} />;
      })}
    </g>
  ),
};
