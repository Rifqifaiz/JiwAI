import { Fiddlehead, Heart, Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Sirih Gading — rumpun daun hati berpola belang kuning-hijau dengan sulur pemeluk. */
const varHeart = (x: number, y: number, s: number, rot: number, fill: string, c: PlantColors, flipVar = false) => {
  const dir = flipVar ? -1 : 1;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
      <Heart x={0} y={0} s={s} fill={fill} vein={c.a} />
      {/* bercak variegata kuning-gading khas sirih gading */}
      <ellipse cx={f(dir * s * 0.22)} cy={f(-s * 0.48)} rx={f(s * 0.14)} ry={f(s * 0.24)} fill={c.a} opacity={0.78} transform={`rotate(${dir * -18} ${f(dir * s * 0.22)} ${f(-s * 0.48)})`} />
      <ellipse cx={f(dir * s * 0.14)} cy={f(-s * 0.34)} rx={f(s * 0.08)} ry={f(s * 0.12)} fill={c.al} opacity={0.7} />
    </g>
  );
};

export const sirihGading: PlantArt = {
  tunas: (c) => (
    <g>
      <Stem d="M50 64 Q49 52 52 46" color={c.gd} w={1.6} />
      <Fiddlehead x={52} y={46} r={2.2} color={c.gd} w={1.3} />
      {varHeart(42, 74, 24, -44, c.g, c, false)}
      {varHeart(58, 74, 24, 44, c.g, c, true)}
      {/* daun hati utama */}
      <Heart x={50} y={102} s={43} fill={c.gl} />
      <ellipse cx={38} cy={78} rx={4.5} ry={7} fill={c.a} opacity={0.75} transform="rotate(-18 38 78)" />
      <ellipse cx={61} cy={88} rx={3.5} ry={5.5} fill={c.al} opacity={0.7} transform="rotate(20 61 88)" />
    </g>
  ),
  muda: (c) => (
    <g>
      {/* sulur melingkar mungil di puncak */}
      <Stem d="M50 34 Q48 22 53 16" color={c.gd} w={1.8} />
      <Fiddlehead x={53} y={16} r={2.8} color={c.gd} w={1.5} />
      {/* mahkota daun hati belang di bagian atas (rapat menyatu, sisi bawah lapang untuk tangan sulur) */}
      {varHeart(39, 68, 29, -46, c.gd, c, false)}
      {varHeart(61, 68, 29, 46, c.gd, c, true)}
      {varHeart(44, 59, 29, -22, c.g, c, true)}
      {varHeart(56, 59, 29, 22, c.g, c, false)}
      {varHeart(50, 55, 27, 0, c.g, c, false)}
      {/* daun hati utama lebar tempat wajah */}
      <Heart x={50} y={102} s={50} fill={c.gl} stroke={c.gd} strokeWidth={0.5} />
      <ellipse cx={35} cy={76} rx={5.8} ry={8.8} fill={c.a} opacity={0.84} transform="rotate(-18 35 76)" />
      <ellipse cx={32} cy={82} rx={3.1} ry={4.6} fill={c.al} opacity={0.8} transform="rotate(-12 32 82)" />
      <ellipse cx={64} cy={79} rx={5.2} ry={7.8} fill={c.a} opacity={0.78} transform="rotate(22 64 79)" />
      <path d="M50 56 L50 63" stroke={c.gd} strokeWidth={1.1} strokeLinecap="round" opacity={0.42} />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* sulur panjang menjuntai lembut di kedua sisi */}
      <Stem d="M30 48 C15 54 11 76 15 97 C16 102 19 105 21 107" color={c.gd} w={1.55} />
      <Stem d="M70 48 C85 54 89 76 85 97 C84 102 81 105 79 107" color={c.gd} w={1.55} />
      {varHeart(16, 62, 13, 198, c.g, c, false)}
      {varHeart(14, 92, 11.5, 165, c.gl, c, true)}
      {varHeart(21, 106, 10, 145, c.g, c, false)}
      {varHeart(84, 62, 13, 162, c.g, c, true)}
      {varHeart(86, 92, 11.5, 195, c.gl, c, false)}
      {varHeart(79, 106, 10, 215, c.g, c, true)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={30} y={22} r={2.2} fill={c.a} />
      <Spark x={72} y={20} r={2} fill={c.al} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 18,
          limb: c.gd,
          leftArm: { x: 34, y: 84, len: 13.5, angle: 6, curve: 4, style: "vine", w: 3.1 },
          rightArm: { x: 66, y: 84, len: 13.5, angle: -12, curve: 4, style: "vine", w: 3.1 },
          legs: { lx: 43, rx: 57, y: 99, w: 3.6, style: "leaf" },
          face: { x: 50, y: 81, s: 0.88, spread: 5.0, mood: "bright" },
          dew: [
            [36, 66],
            [64, 66],
          ],
        }
      : {
          shadowRx: 21,
          limb: c.gd,
          leftArm: { x: 29, y: 80, len: 14.5, angle: 6, curve: 4, style: "vine", w: 3.2 },
          rightArm: { x: 71, y: 80, len: 14.5, angle: -14, curve: 4, style: "vine", w: 3.2 },
          legs: { lx: 42, rx: 58, y: 99, w: 3.9, style: "leaf" },
          face: { x: 50, y: 76, s: 0.98, spread: 5.5, mood: "bright" },
          dew: [
            [32, 46],
            [68, 46],
            [40, 88],
          ],
        },
};
