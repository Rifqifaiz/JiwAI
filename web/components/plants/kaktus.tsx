import { Petals, Spark, round as f, type PlantArt, type PlantColors } from "./parts";

/** Kaktus — tubuh bulat-lonjong berusuk dengan tangan saguaro ikonik & bunga koral-pink. */
const cactusFlower = (cx: number, cy: number, s: number, c: PlantColors) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <Petals cx={0} cy={0} n={8} len={6.8} w={3.8} inner={1.4} fill={c.pk} rot0={22} />
    <Petals cx={0} cy={0} n={8} len={5.4} w={3.1} inner={1} fill={c.w} />
    <circle cx={0} cy={0} r={2.3} fill={c.y} />
  </g>
);

const spine = (x: number, y: number, c: PlantColors) => (
  <g key={`${x}-${y}`} stroke={c.cr} strokeWidth={0.8} strokeLinecap="round" opacity={0.85}>
    <path d={`M${f(x)} ${f(y)} l-1.2 -1 M${f(x)} ${f(y)} l1.2 -1 M${f(x)} ${f(y)} l0 -1.5`} />
  </g>
);

export const kaktus: PlantArt = {
  tunas: (c) => (
    <g>
      <rect x={34} y={66} width={32} height={34} rx={16} fill={c.a} />
      <ellipse cx={43} cy={76} rx={3.6} ry={6.8} fill={c.al} opacity={0.35} />
      <path d="M43 97 Q41 83 43 69" stroke={c.gd} strokeWidth={1.1} fill="none" opacity={0.4} />
      <path d="M57 97 Q59 83 57 69" stroke={c.gd} strokeWidth={1.1} fill="none" opacity={0.4} />
      {spine(42, 73, c)}
      {spine(58, 73, c)}
      {spine(50, 70, c)}
      {/* kuncup bunga pink mungil */}
      <circle cx={53} cy={63.5} r={3.8} fill={c.pk} />
      <circle cx={52} cy={62.5} r={1.2} fill={c.w} opacity={0.6} />
    </g>
  ),
  muda: (c) => (
    <g>
      {/* tubuh kaktus lonjong berusuk yang montok */}
      <rect x={28.5} y={39} width={43} height={61} rx={21.5} fill={c.a} />
      <path d="M50 39 A21.5 21.5 0 0 1 71.5 60.5 L71.5 78.5 A21.5 21.5 0 0 1 50 100 C60 94 64 84 64 70 C64 56 60 45 50 39Z" fill={c.ad} opacity={0.36} />
      <ellipse cx={40} cy={55} rx={4.5} ry={9.5} fill={c.al} opacity={0.38} transform="rotate(-10 40 55)" />
      {/* rusuk vertikal lembut (tengah lapang untuk wajah) */}
      <path d="M36 93 Q31.5 69.5 36 46" stroke={c.gd} strokeWidth={1.25} fill="none" opacity={0.42} />
      <path d="M43.5 98 Q40 69.5 43.5 41" stroke={c.gd} strokeWidth={1.15} fill="none" opacity={0.28} />
      <path d="M56.5 98 Q60 69.5 56.5 41" stroke={c.gd} strokeWidth={1.15} fill="none" opacity={0.28} />
      <path d="M64 93 Q68.5 69.5 64 46" stroke={c.gd} strokeWidth={1.25} fill="none" opacity={0.42} />
      {/* duri krem lembut di rusuk luar & atas */}
      {spine(33.5, 58, c)}
      {spine(33.5, 81, c)}
      {spine(66.5, 58, c)}
      {spine(66.5, 81, c)}
      {spine(42, 49, c)}
      {spine(58, 49, c)}
      {spine(50, 45, c)}
      {spine(42.5, 89, c)}
      {spine(57.5, 89, c)}
      {/* bunga koral-pink khas di puncak */}
      {cactusFlower(54, 37, 1.05, c)}
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* anakan kaktus mungil menempel di pinggul kiri */}
      <circle cx={27} cy={91} r={7.6} fill={c.ad} />
      <circle cx={25} cy={88.5} r={2} fill={c.al} opacity={0.4} />
      <circle cx={24.8} cy={83.8} r={2.2} fill={c.pk} />
    </g>
  ),
  bunga: (c) => (
    <g>
      {/* mahkota tiga bunga kaktus mekar penuh */}
      {cactusFlower(39, 41, 0.85, c)}
      {cactusFlower(62, 42, 0.85, c)}
      {cactusFlower(50, 35, 1.25, c)}
      <Spark x={30} y={24} r={2.2} fill={c.pk} />
      <Spark x={72} y={24} r={2.2} fill={c.y} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 17,
          limb: c.a,
          limbShade: c.gd,
          leftArm: { x: 35, y: 84, len: 11, w: 5.8, style: "cactus" },
          rightArm: { x: 65, y: 84, len: 11, w: 5.8, style: "cactus" },
          legs: { lx: 42.5, rx: 57.5, y: 98, w: 4.8, style: "stubby", color: c.ad, shoe: c.gd },
          face: { x: 50, y: 82, s: 0.88, spread: 5.0, mood: "steady", blush: "#EE9B94" },
          dew: [
            [40, 72],
            [60, 74],
          ],
        }
      : {
          shadowRx: 21,
          limb: c.a,
          limbShade: c.gd,
          leftArm: { x: 30, y: 71, len: 17.5, w: 8.4, style: "cactus" },
          rightArm: { x: 70, y: 71, len: 17.5, w: 8.4, style: "cactus" },
          legs: { lx: 40.5, rx: 59.5, y: 98, w: 5.5, style: "stubby", color: c.ad, shoe: c.gd },
          face: { x: 50, y: 67, s: 1.0, spread: 5.8, mood: "steady", blush: "#EE9B94" },
          dew: [
            [36, 51],
            [64, 52],
            [20, 62],
          ],
        },
};
