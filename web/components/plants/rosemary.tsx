import { Leaf, Spark, round as f, type PlantArt, type PlantColors } from "./parts";

/** Rosemary — tangkai herba ramping berdaun jarum menjulang dengan ranting kayu. */
const sprigTuft = (y: number, halfW: number, h: number, fill: string, needleCol: string, needles: number) => (
  <g>
    <path
      d={`M50 ${f(y - h)} C${f(50 + halfW * 0.72)} ${f(y - h * 0.72)} ${f(50 + halfW * 1.06)} ${f(y - h * 0.25)} ${f(50 + halfW * 0.72)} ${y} Q50 ${f(y + 5.5)} ${f(50 - halfW * 0.72)} ${y} C${f(50 - halfW * 1.06)} ${f(y - h * 0.25)} ${f(50 - halfW * 0.72)} ${f(y - h * 0.72)} 50 ${f(y - h)}Z`}
      fill={fill}
    />
    {Array.from({ length: needles }, (_, i) => {
      const t = (i + 0.5) / needles;
      const ny = y - h * (0.08 + t * 0.74);
      const nx = halfW * (0.94 - t * 0.55);
      return (
        <g key={i}>
          <Leaf x={50 - nx + 2} y={ny} len={10.5} w={2} rot={-34 + t * 12} fill={needleCol} />
          <Leaf x={50 + nx - 2} y={ny} len={10.5} w={2} rot={34 - t * 12} fill={needleCol} />
        </g>
      );
    })}
  </g>
);

const blueBloom = (x: number, y: number, c: PlantColors, alt = false) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((r) => (
      <ellipse key={r} cx={0} cy={-2.2} rx={1.35} ry={2.2} fill={alt ? c.lil : c.bl} transform={`rotate(${r})`} />
    ))}
    <circle cx={0} cy={0} r={1} fill={c.w} />
  </g>
);

export const rosemary: PlantArt = {
  tunas: (c) => (
    <g>
      <rect x={45} y={90} width={10} height={10} rx={3.5} fill={c.br} />
      {sprigTuft(92, 19, 30, c.ad, c.gd, 4)}
      {sprigTuft(72, 15.5, 28, c.g, c.gl, 4)}
      <Leaf x={50} y={46} len={10} w={2.2} rot={0} fill={c.gl} />
      <ellipse cx={50} cy={75} rx={11.5} ry={11} fill={c.gl} opacity={0.55} />
    </g>
  ),
  muda: (c) => (
    <g>
      {/* batang kayu rapi & ramping */}
      <path d="M44 90 L56 90 L57 100 Q50 103 43 100Z" fill={c.br} />
      {/* rumbai jarum rosemary ramping menjulang (siluet tangkai herba, bukan pohon cemara) */}
      {sprigTuft(93, 22, 32, c.ad, c.gd, 5)}
      {sprigTuft(72, 21.5, 32, c.g, c.a, 5)}
      {sprigTuft(51, 18.5, 30, c.a, c.gl, 4)}
      {sprigTuft(33, 13.5, 23, c.gl, c.al, 4)}
      <Leaf x={50} y={14} len={11} w={2.2} rot={0} fill={c.al} />
      <Leaf x={48} y={18} len={10} w={1.9} rot={-22} fill={c.gl} />
      <Leaf x={52} y={18} len={10} w={1.9} rot={22} fill={c.gl} />
      {/* tulang ranting kayu halus mengintip di bawah */}
      <line x1={50} y1={85} x2={50} y2={95} stroke={c.br} strokeWidth={2.2} strokeLinecap="round" opacity={0.75} />
      {/* bidang tenang tempat wajah */}
      <ellipse cx={50} cy={64} rx={14.5} ry={13.5} fill={c.gl} opacity={0.62} />
      {/* kuncup biru kecil pertanda rosemary */}
      <circle cx={42} cy={35} r={1.8} fill={c.bl} />
      <circle cx={59} cy={40} r={1.8} fill={c.lil} />
      <circle cx={37} cy={80} r={1.8} fill={c.bl} />
      <circle cx={63} cy={80} r={1.8} fill={c.bl} />
    </g>
  ),
  bunga: (c) => (
    <g>
      {/* taburan bunga kecil biru-periwinkle di luar area wajah */}
      {blueBloom(50, 22, c, false)}
      {blueBloom(40, 34, c, true)}
      {blueBloom(60, 36, c, false)}
      {blueBloom(34, 49, c, false)}
      {blueBloom(66, 50, c, true)}
      {blueBloom(31, 67, c, true)}
      {blueBloom(69, 66, c, false)}
      {blueBloom(31, 84, c, false)}
      {blueBloom(69, 84, c, true)}
      {blueBloom(50, 88, c, false)}
      <Spark x={30} y={24} r={2.1} fill={c.bl} />
      <Spark x={70} y={22} r={2} fill={c.lil} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 15,
          limb: c.br,
          limbShade: c.gd,
          leftArm: { x: 35, y: 78, len: 12.5, angle: 28, curve: 2.5, style: "twig", w: 2.9 },
          rightArm: { x: 65, y: 78, len: 12.5, angle: 12, curve: 2.5, style: "twig", w: 2.9 },
          legs: { lx: 44, rx: 56, y: 97, w: 3.3, style: "twig", shoe: c.br },
          face: { x: 50, y: 75, s: 0.85, spread: 4.7, mood: "steady" },
          dew: [
            [40, 58],
            [60, 58],
          ],
        }
      : {
          shadowRx: 18,
          limb: c.br,
          limbShade: c.gd,
          leftArm: { x: 31, y: 78, len: 14.5, angle: 24, curve: 2.5, style: "twig", w: 3.1, front: true },
          rightArm: { x: 69, y: 78, len: 14.5, angle: -8, curve: 2.5, style: "twig", w: 3.1, front: true },
          legs: { lx: 44, rx: 56, y: 98, w: 3.6, style: "twig", shoe: c.br },
          face: { x: 50, y: 64, s: 0.96, spread: 5.1, mood: "steady" },
          dew: [
            [38, 42],
            [62, 46],
            [33, 74],
          ],
        },
};
