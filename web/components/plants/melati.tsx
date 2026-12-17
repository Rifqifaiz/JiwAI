import { Leaf, Spark, round as f, type PlantArt, type PlantColors } from "./parts";

/** Melati — bunga bintang putih 5 kelopak dengan jubah daun zamrud mengilap. */
function starBlossom(cx: number, cy: number, len: number, w: number, c: PlantColors, haloLeaves = true) {
  const petal = `M0 0 C${f(w)} ${f(-len * 0.2)} ${f(w * 1.05)} ${f(-len * 0.72)} 0 ${f(-len)} C${f(-w * 1.05)} ${f(-len * 0.72)} ${f(-w)} ${f(-len * 0.2)} 0 0Z`;
  return (
    <g>
      {haloLeaves &&
        [36, 108, 180, 252, 324].map((rot, i) => (
          <Leaf key={`hl${rot}`} x={cx} y={cy} len={len * 0.92} w={w * 0.62} rot={rot} fill={i % 2 ? c.gd : c.g} vein={c.gl} />
        ))}
      {[0, 72, 144, 216, 288].map((rot) => (
        <g key={rot} transform={`translate(${f(cx)} ${f(cy)}) rotate(${rot})`}>
          <path d={petal} fill={c.a} stroke={c.ln} strokeWidth={0.85} strokeLinejoin="round" />
          <path d={`M0 ${f(-len * 0.22)} L0 ${f(-len * 0.7)}`} stroke={c.ad} strokeWidth={1.1} strokeLinecap="round" opacity={0.75} />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={f(len * 0.44)} fill={c.cr} />
      <circle cx={cx} cy={cy} r={f(len * 0.34)} fill={c.a} opacity={0.72} />
    </g>
  );
}

const miniJasmine = (x: number, y: number, s: number, c: PlantColors) => (
  <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
    {[0, 72, 144, 216, 288].map((rot) => (
      <ellipse key={rot} cx={0} cy={-4} rx={2.2} ry={3.8} fill={c.a} stroke={c.ln} strokeWidth={0.45} transform={`rotate(${rot})`} />
    ))}
    <circle cx={0} cy={0} r={1.6} fill={c.y} />
  </g>
);

const cape = (c: PlantColors, topY: number, scale = 1) => (
  <g transform={`translate(50 98) scale(${scale}) translate(-50 -98)`}>
    <Leaf x={40} y={topY + 10} len={25} w={8.8} rot={-148} fill={c.gd} vein={c.gl} />
    <Leaf x={60} y={topY + 10} len={25} w={8.8} rot={148} fill={c.gd} vein={c.gl} />
    <path d={`M42 ${topY} L58 ${topY} C64 ${topY + 11} 66 ${topY + 24} 63 98 Q50 104 37 98 C34 ${topY + 24} 36 ${topY + 11} 42 ${topY}Z`} fill={c.g} />
    <Leaf x={45} y={topY + 4} len={24} w={8} rot={-160} fill={c.g} vein={c.gl} />
    <Leaf x={55} y={topY + 4} len={24} w={8} rot={160} fill={c.g} vein={c.gl} />
    <Leaf x={50} y={topY + 4} len={25} w={8.5} rot={180} fill={c.gd} vein={c.gl} opacity={0.4} />
  </g>
);

export const melati: PlantArt = {
  tunas: (c) => (
    <g>
      {cape(c, 74, 0.8)}
      {starBlossom(50, 61, 19.5, 9.2, c, true)}
    </g>
  ),
  muda: (c) => (
    <g>
      {cape(c, 67, 1)}
      {starBlossom(50, 47, 27.5, 11.4, c, true)}
      {/* dua kuncup putih kecil menempel manis di bahu jubah */}
      <Leaf x={36} y={76} len={8.5} w={3.5} rot={-32} fill={c.a} stroke={c.ln} strokeWidth={0.65} />
      <circle cx={36.5} cy={76} r={1.8} fill={c.gd} />
      <Leaf x={64} y={76} len={8.5} w={3.5} rot={32} fill={c.a} stroke={c.ln} strokeWidth={0.65} />
      <circle cx={63.5} cy={76} r={1.8} fill={c.gd} />
    </g>
  ),
  bunga: (c) => (
    <g>
      {/* bulan sabit penjaga malam */}
      <path d="M81 10 A8.5 8.5 0 1 0 88 23.5 A6.8 6.8 0 0 1 81 10Z" fill={c.y} opacity={0.92} />
      <Spark x={19} y={20} r={2.6} fill={c.y} />
      <Spark x={85} y={34} r={1.9} fill={c.y} opacity={0.8} />
      <Spark x={28} y={12} r={1.6} fill={c.y} opacity={0.75} />
      {miniJasmine(31, 88, 0.82, c)}
      {miniJasmine(69, 87, 0.82, c)}
      {miniJasmine(50, 93, 0.72, c)}
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 17,
          limb: c.gd,
          leftArm: { x: 40, y: 84, len: 13.5, angle: 26, curve: 4.5, style: "stem", w: 3.2 },
          rightArm: { x: 60, y: 84, len: 13.5, angle: 12, curve: 4.5, style: "stem", w: 3.2 },
          legs: { lx: 43.5, rx: 56.5, y: 99, w: 3.4, style: "stem" },
          face: { x: 50, y: 61, s: 0.86, spread: 4.8, mood: "calm", blush: "#EAA3AE" },
          dew: [
            [40, 52],
            [61, 56],
          ],
        }
      : {
          shadowRx: 19,
          limb: c.gd,
          leftArm: { x: 38, y: 78, len: 16.5, angle: 16, curve: 4, style: "stem", w: 3.4, front: true },
          rightArm: { x: 62, y: 78, len: 16.5, angle: -4, curve: 4, style: "stem", w: 3.4, front: true },
          legs: { lx: 43, rx: 57, y: 98, w: 3.6, style: "stem" },
          face: { x: 50, y: 48, s: 0.98, spread: 5.0, mood: "calm", blush: "#EAA3AE" },
          dew: [
            [32, 36],
            [67, 39],
            [37, 92],
          ],
        },
};
