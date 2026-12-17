import { Leaf, Petals, Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Chamomile — kepala bunga daisy putih-kuning hangat di atas batang berdaun halus. */
const sprig = (x: number, y: number, rot: number, s: number, fill: string, fill2: string) => (
  <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})`}>
    <Leaf x={0} y={0} len={13} w={2.4} rot={0} fill={fill} />
    <Leaf x={0} y={-4} len={9.5} w={2} rot={-36} fill={fill2} />
    <Leaf x={0} y={-4} len={9.5} w={2} rot={36} fill={fill} />
    <Leaf x={0} y={-8} len={7} w={1.6} rot={-30} fill={fill} />
    <Leaf x={0} y={-8} len={7} w={1.6} rot={30} fill={fill2} />
  </g>
);

const miniDaisy = (x: number, y: number, s: number, c: PlantColors) => (
  <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
    <Petals cx={0} cy={0} n={10} len={6.8} w={3.1} inner={2.6} fill={c.w} stroke={c.ln} strokeWidth={0.55} />
    <circle cx={0} cy={0} r={3.8} fill={c.y} />
    <circle cx={-1} cy={-1} r={1.1} fill={c.cr} opacity={0.65} />
  </g>
);

const skirt = (c: PlantColors, topY: number, scale = 1) => (
  <g>
    {/* rumbai daun halus khas chamomile di bagian bawah rok agar tangan tetap bersih */}
    {sprig(40, 89, -124, 0.94 * scale, c.g, c.gl)}
    {sprig(60, 89, 124, 0.94 * scale, c.g, c.gl)}
    {sprig(42, 93, -148, 0.84 * scale, c.gl, c.g)}
    {sprig(58, 93, 148, 0.84 * scale, c.gl, c.g)}
    {/* batang ramping melebar lembut menjadi rok daun */}
    <path
      d={`M46 ${topY} L54 ${topY} C55 ${topY + 15} 61 ${topY + 23} 62 98 Q50 103.5 38 98 C39 ${topY + 23} 45 ${topY + 15} 46 ${topY}Z`}
      fill={c.g}
    />
    <path
      d={`M51 ${topY} L54 ${topY} C55 ${topY + 15} 61 ${topY + 23} 62 98 Q56 101 52 101 C53 ${topY + 23} 52 ${topY + 13} 51 ${topY}Z`}
      fill={c.gd}
      opacity={0.18}
    />
    {/* kelopak kecil di leher bunga */}
    <Leaf x={45} y={topY + 3} len={9} w={3.5} rot={-125} fill={c.gd} />
    <Leaf x={55} y={topY + 3} len={9} w={3.5} rot={125} fill={c.gd} />
    <Leaf x={50} y={topY + 4} len={8.5} w={3.5} rot={180} fill={c.gl} />
  </g>
);

export const chamomile: PlantArt = {
  tunas: (c) => (
    <g>
      {skirt(c, 70, 0.78)}
      <Petals cx={50} cy={59} n={8} len={10.5} w={6.4} inner={9} fill={c.w} stroke={c.ln} strokeWidth={0.75} rot0={22} />
      <circle cx={50} cy={59} r={11.8} fill={c.y} />
      <path d="M39 62 A11.8 11.8 0 0 0 61 62 A13 10 0 0 1 39 62Z" fill={c.ad} opacity={0.35} />
      <ellipse cx={45.5} cy={52.5} rx={3.6} ry={1.8} fill={c.w} opacity={0.5} transform="rotate(-24 45.5 52.5)" />
    </g>
  ),
  muda: (c) => (
    <g>
      {skirt(c, 62, 1)}
      <Petals cx={50} cy={46} n={12} len={16.5} w={7.6} inner={12.4} fill={c.w} stroke={c.ln} strokeWidth={0.8} rot0={15} />
      <circle cx={50} cy={46} r={15.4} fill={c.y} />
      <path d="M35.4 50.5 A15.4 15.4 0 0 0 64.6 50.5 A17 12.5 0 0 1 35.4 50.5Z" fill={c.ad} opacity={0.38} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 12 + 0.25;
        return <circle key={i} cx={f(50 + Math.cos(a) * 12.4)} cy={f(46 + Math.sin(a) * 12.4)} r={0.75} fill={c.ad} opacity={0.5} />;
      })}
      <ellipse cx={43.5} cy={37.5} rx={4.6} ry={2.1} fill={c.w} opacity={0.48} transform="rotate(-26 43.5 37.5)" />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      <Stem d="M43 92 Q25 88 17 62" color={c.gd} w={1.65} />
      <Stem d="M57 92 Q75 88 83 60" color={c.gd} w={1.65} />
      {sprig(26, 86, -68, 0.7, c.g, c.gl)}
      {sprig(74, 86, 68, 0.7, c.g, c.gl)}
      {miniDaisy(17, 61, 0.92, c)}
      {miniDaisy(83, 59, 0.88, c)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={20} y={24} r={2.5} fill={c.y} />
      <Spark x={81} y={22} r={2.2} fill={c.y} />
      <Spark x={50} y={10} r={2} fill={c.ad} opacity={0.75} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 16,
          limb: c.gd,
          limbShade: c.gd,
          leftArm: { x: 43, y: 84, len: 13.5, angle: 24, curve: 4, style: "stem", w: 3.3 },
          rightArm: { x: 57, y: 84, len: 13.5, angle: 6, curve: 4, style: "stem", w: 3.3 },
          legs: { lx: 43.5, rx: 56.5, y: 98, w: 3.4, style: "stem" },
          face: { x: 50, y: 59, s: 0.86, spread: 4.9, mood: "calm", blush: "#E5927E" },
          dew: [
            [39, 54],
            [62, 57],
          ],
        }
      : {
          shadowRx: 18,
          limb: c.gd,
          limbShade: c.gd,
          leftArm: { x: 43, y: 78, len: 16.5, angle: 16, curve: 4, style: "stem", w: 3.5, front: true },
          rightArm: { x: 57, y: 78, len: 16.5, angle: -12, curve: 3.5, style: "stem", w: 3.5, front: true },
          legs: { lx: 43, rx: 57, y: 98, w: 3.6, style: "stem" },
          face: { x: 50, y: 46, s: 1.0, spread: 5.4, mood: "calm", blush: "#E5927E" },
          dew: [
            [31, 38],
            [68, 41],
            [36, 90],
          ],
        },
};
