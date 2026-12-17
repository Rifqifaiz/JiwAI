import { Leaf, Petals, Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Bunga Matahari — kepala surya keemasan besar nan ceria dengan batang hijau kokoh. */
const miniSun = (x: number, y: number, c: PlantColors) => (
  <g transform={`translate(${f(x)} ${f(y)})`}>
    <Petals cx={0} cy={0} n={12} len={6.4} w={3} inner={3.8} fill={c.ad} rot0={15} />
    <Petals cx={0} cy={0} n={12} len={6.2} w={2.8} inner={3.5} fill={c.a} />
    <circle cx={0} cy={0} r={4.6} fill={c.st} />
    <circle cx={0} cy={0} r={3.4} fill={c.br} />
  </g>
);

const stalk = (c: PlantColors, topY: number, leafScale = 1) => (
  <g>
    {/* dua daun matahari ramping mengarah ke bawah-samping agar tangan yang terangkat jelas */}
    <Leaf x={44} y={88} len={22 * leafScale} w={9.2 * leafScale} rot={-122} fill={c.g} vein={c.gd} />
    <Leaf x={56} y={88} len={22 * leafScale} w={9.2 * leafScale} rot={122} fill={c.g} vein={c.gd} />
    {/* batang hijau kokoh */}
    <path d={`M44.5 ${topY} L55.5 ${topY} L58.5 97.5 Q50 103 41.5 97.5Z`} fill={c.g} />
    <path d={`M51 ${topY} L55.5 ${topY} L58.5 97.5 Q54.5 100.5 51.5 101Z`} fill={c.gd} opacity={0.22} />
    <Leaf x={45} y={topY + 3} len={9.5} w={4} rot={-136} fill={c.gd} />
    <Leaf x={55} y={topY + 3} len={9.5} w={4} rot={136} fill={c.gd} />
  </g>
);

export const bungaMatahari: PlantArt = {
  tunas: (c) => (
    <g>
      {stalk(c, 70, 0.78)}
      <Petals cx={50} cy={58} n={10} len={9.5} w={5.2} inner={10} fill={c.a} stroke={c.ad} strokeWidth={0.45} rot0={18} />
      <Petals cx={50} cy={58} n={6} len={7} w={4.4} inner={10} fill={c.g} rot0={30} />
      <circle cx={50} cy={58} r={12.4} fill={c.st} />
      <circle cx={50} cy={58} r={10.2} fill={c.br} />
    </g>
  ),
  muda: (c) => (
    <g>
      {stalk(c, 67, 1)}
      {/* kelopak dua lapis keemasan */}
      <Petals cx={50} cy={44} n={14} len={15.2} w={7.1} inner={14.6} fill={c.ad} rot0={12.8} />
      <Petals cx={50} cy={44} n={14} len={15} w={6.7} inner={13.6} fill={c.a} stroke={c.ad} strokeWidth={0.4} />
      {/* cincin biji coklat panggang + wajah karamel hangat agar mata jelas */}
      <circle cx={50} cy={44} r={16.8} fill={c.st} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 16;
        return <circle key={i} cx={f(50 + Math.cos(a) * 14.5)} cy={f(44 + Math.sin(a) * 14.5)} r={0.95} fill={c.br} opacity={0.85} />;
      })}
      <circle cx={50} cy={44} r={12.8} fill={c.br} />
      <ellipse cx={45} cy={37} rx={4.2} ry={2} fill={c.al} opacity={0.3} transform="rotate(-24 45 37)" />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* bunga matahari kecil menemani di sisi kiri agar tangan kanan bebas melambai */}
      <Stem d="M44 90 Q24 85 16 62" color={c.gd} w={2} />
      {miniSun(16, 60, c)}
    </g>
  ),
  bunga: (c) => (
    <g>
      {/* garis sinar surya lembut */}
      {[-55, -28, 0, 28, 55].map((deg) => {
        const r = ((deg - 90) * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={f(50 + Math.cos(r) * 33.5)}
            y1={f(44 + Math.sin(r) * 33.5)}
            x2={f(50 + Math.cos(r) * 37.5)}
            y2={f(44 + Math.sin(r) * 37.5)}
            stroke={c.a}
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.85}
          />
        );
      })}
      <Spark x={84} y={24} r={2.6} fill={c.a} />
      <Spark x={15} y={30} r={2.2} fill={c.al} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 17,
          limb: c.gd,
          leftArm: { x: 43, y: 80, len: 14, angle: -20, curve: 3.5, style: "stem", w: 3.6, color: c.gd, front: true },
          rightArm: { x: 57, y: 80, len: 14, angle: -26, curve: 3.5, style: "stem", w: 3.6, color: c.gd, front: true },
          legs: { lx: 43, rx: 57, y: 98, w: 3.9, style: "stem" },
          face: { x: 50, y: 58, s: 0.85, spread: 4.5, mood: "bright", blush: "#E58B76" },
          dew: [
            [40, 52],
            [61, 54],
          ],
        }
      : {
          shadowRx: 19,
          limb: c.gd,
          leftArm: { x: 43, y: 78, len: 16.5, angle: -24, curve: 3.5, style: "stem", w: 3.8, color: c.gd, front: true },
          rightArm: { x: 57, y: 78, len: 16.5, angle: -30, curve: 3.5, style: "stem", w: 3.8, color: c.gd, front: true },
          legs: { lx: 42.5, rx: 57.5, y: 99, w: 4.2, style: "stem" },
          face: { x: 50, y: 44, s: 0.98, spread: 5.0, mood: "bright", blush: "#E88C76" },
          dew: [
            [29, 34],
            [70, 36],
            [32, 86],
          ],
        },
};
