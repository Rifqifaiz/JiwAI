import { round as f, type PlantArt, type PlantColors } from "./parts";

/** Lidah Mertua — daun tegak runcing bergaris; mekar: tepi kuning + tangkai bunga krem. */
type Blade = { x: number; tx: number; ty: number; w: number };

const TUNAS: Blade[] = [
  { x: 47, tx: 44, ty: 58, w: 7 },
  { x: 54, tx: 56, ty: 54, w: 7 },
];
const MUDA: Blade[] = [
  { x: 39, tx: 33, ty: 32, w: 8 },
  { x: 45, tx: 43, ty: 14, w: 9 },
  { x: 52, tx: 54, ty: 9, w: 9 },
  { x: 58, tx: 63, ty: 22, w: 8 },
  { x: 63, tx: 71, ty: 40, w: 7 },
];

const bladePath = ({ x, tx, ty, w }: Blade) =>
  `M${x - w / 2} 80 Q${x - w / 2 - 1} ${f((80 + ty) / 2)} ${tx} ${ty} Q${x + w / 2 + 1} ${f((80 + ty) / 2)} ${x + w / 2} 80Z`;

function blades(list: Blade[], c: PlantColors) {
  return list.map((b, i) => (
    <g key={i}>
      <path d={bladePath(b)} fill={i % 2 ? c.g : c.a} />
      {[0.18, 0.34, 0.5, 0.66].map((t) => {
        const y = 80 + (b.ty - 80) * t;
        const cx = b.x + (b.tx - b.x) * t;
        const hw = (b.w / 2) * (1 - t) + 0.2;
        return <path key={t} d={`M${f(cx - hw)} ${f(y)} Q${f(cx)} ${f(y - 1.6)} ${f(cx + hw)} ${f(y)}`} stroke={c.gd} strokeWidth={0.9} fill="none" opacity={0.55} />;
      })}
    </g>
  ));
}

export const lidahMertua: PlantArt = {
  tunas: (c) => <g>{blades(TUNAS, c)}</g>,
  muda: (c) => <g>{blades(MUDA, c)}</g>,
  bunga: (c) => (
    <g>
      {MUDA.map((b, i) => (
        <path key={i} d={bladePath(b)} fill="none" stroke={c.y} strokeWidth={0.9} opacity={0.75} />
      ))}
      <path d="M57 80 Q66 66 74 54" stroke={c.gd} strokeWidth={1.1} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={f(68 + i * 1.3)} cy={f(63 - i * 2)} rx={1.3} ry={0.8} fill={c.cr} transform={`rotate(-50 ${f(68 + i * 1.3)} ${f(63 - i * 2)})`} />
      ))}
    </g>
  ),
};
