import { Serrated, Spark, round as f, type PlantArt, type PlantColors } from "./parts";

/** Mint — buket daun bergerigi hijau-sejuk segar dengan dua pucuk telinga lincah. */
const spike = (x: number, y: number, c: PlantColors, s = 1) => (
  <g transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ellipse cx={-1.8} cy={f(-i * 2.9)} rx={2.2} ry={1.6} fill={i % 2 ? c.lil : c.w} stroke={c.lil} strokeWidth={0.45} />
        <ellipse cx={1.8} cy={f(-i * 2.9 - 0.8)} rx={2.2} ry={1.6} fill={i % 2 ? c.w : c.lil} stroke={c.lil} strokeWidth={0.45} />
      </g>
    ))}
    <ellipse cx={0} cy={-11.5} rx={2} ry={2.4} fill={c.lil} />
  </g>
);

export const mint: PlantArt = {
  tunas: (c) => (
    <g>
      <Serrated x={46} y={70} len={26} w={9.5} rot={-28} teeth={4} fill={c.g} vein={c.gd} />
      <Serrated x={54} y={70} len={26} w={9.5} rot={28} teeth={4} fill={c.a} vein={c.gd} />
      <Serrated x={42} y={88} len={20} w={8.5} rot={-70} teeth={4} fill={c.gd} />
      <Serrated x={58} y={88} len={20} w={8.5} rot={70} teeth={4} fill={c.gd} />
      <ellipse cx={50} cy={95} rx={12.5} ry={7} fill={c.gl} />
      <Serrated x={50} y={101} len={44} w={17.5} rot={0} teeth={5} fill={c.gl} />
    </g>
  ),
  muda: (c) => (
    <g>
      {/* daun bergerigi samping & puncak membentuk buket segar */}
      <Serrated x={42} y={78} len={30} w={12} rot={-66} teeth={5} fill={c.gd} vein={c.al} />
      <Serrated x={58} y={78} len={30} w={12} rot={66} teeth={5} fill={c.gd} vein={c.al} />
      <Serrated x={43} y={66} len={34} w={13} rot={-40} teeth={5} fill={c.g} vein={c.al} />
      <Serrated x={57} y={66} len={34} w={13} rot={40} teeth={5} fill={c.g} vein={c.al} />
      {/* dua pucuk daun lincah di puncak */}
      <Serrated x={46} y={54} len={36} w={11.5} rot={-22} teeth={5} fill={c.a} vein={c.al} />
      <Serrated x={54} y={54} len={36} w={11.5} rot={22} teeth={5} fill={c.a} vein={c.al} />
      {/* alas membulat halus agar kaki menancap rapi */}
      <ellipse cx={50} cy={93.5} rx={15.5} ry={8.5} fill={c.gl} />
      {/* daun depan lebar tempat wajah */}
      <Serrated x={50} y={101} len={56} w={21.5} rot={0} teeth={6} fill={c.gl} />
      <path d="M50 51 L50 61 M50 87 L50 96 M44 59 L40 55 M56 59 L60 55" stroke={c.al} strokeWidth={1.25} strokeLinecap="round" opacity={0.8} />
    </g>
  ),
  bunga: (c) => (
    <g>
      {spike(31, 37, c, 0.85)}
      {spike(50, 26, c, 0.98)}
      {spike(69, 37, c, 0.85)}
      <Spark x={18} y={44} r={2.3} fill={c.al} />
      <Spark x={82} y={44} r={2.3} fill={c.al} />
      <Spark x={39} y={14} r={1.8} fill={c.w} />
      <Spark x={62} y={14} r={1.8} fill={c.w} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 16,
          limb: c.gd,
          leftArm: { x: 35, y: 84, len: 13, angle: 22, curve: -3.5, style: "stem", w: 3.3 },
          rightArm: { x: 65, y: 84, len: 13, angle: -18, curve: 3.5, style: "stem", w: 3.3 },
          legs: { lx: 43.5, rx: 56.5, y: 99, w: 3.5, style: "stem" },
          face: { x: 50, y: 81, s: 0.88, spread: 4.9, mood: "bright", blush: "#EA9995" },
          dew: [
            [39, 58],
            [62, 58],
          ],
        }
      : {
          shadowRx: 19,
          limb: c.gd,
          leftArm: { x: 35, y: 84, len: 14.5, angle: 16, curve: -3.5, style: "stem", w: 3.6, front: true },
          rightArm: { x: 65, y: 84, len: 15, angle: -16, curve: 3.5, style: "stem", w: 3.6, front: true },
          legs: { lx: 42.5, rx: 57.5, y: 98, w: 3.8, style: "stem" },
          face: { x: 50, y: 74, s: 0.98, spread: 5.5, mood: "bright", blush: "#EA9995" },
          dew: [
            [31, 46],
            [69, 46],
            [50, 42],
          ],
        },
};
