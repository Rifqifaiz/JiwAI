import { Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Sukulen — roset echeveria giok-pastel simetris berdaun gemuk dengan ujung merona. */
const plumpPath = (len: number, w: number) =>
  `M0 0 C${f(w)} ${f(-len * 0.16)} ${f(w * 0.96)} ${f(-len * 0.78)} 0 ${f(-len)} C${f(-w * 0.96)} ${f(-len * 0.78)} ${f(-w)} ${f(-len * 0.16)} 0 0Z`;

type Petal = [rot: number, len: number, w: number];

const layer = (list: Petal[], fill: string, c: PlantColors, baseY: number, blush = 0) =>
  list.map(([rot, len, w], i) => (
    <g key={`${rot}-${len}-${i}`} transform={`translate(50 ${baseY}) rotate(${rot})`}>
      <path d={plumpPath(len, w)} fill={fill} stroke={c.gd} strokeWidth={0.45} strokeLinejoin="round" />
      {blush > 0 && <circle cx={0} cy={f(-len + 2.8)} r={2.2} fill={c.pk} opacity={blush} />}
    </g>
  ));

const BACK: Petal[] = [
  [-64, 42, 11.5],
  [-42, 48, 12.8],
  [-20, 52, 13.5],
  [0, 55, 14],
  [20, 52, 13.5],
  [42, 48, 12.8],
  [64, 42, 11.5],
];
const MID: Petal[] = [
  [-52, 36, 12.5],
  [-28, 41, 13.5],
  [0, 44, 14.2],
  [28, 41, 13.5],
  [52, 36, 12.5],
];
const FRONT: Petal[] = [
  [-38, 30, 11.8],
  [38, 30, 11.8],
];

const TUNAS_BACK: Petal[] = [
  [-56, 30, 10],
  [-22, 34, 11],
  [22, 34, 11],
  [56, 30, 10],
];

export const sukulen: PlantArt = {
  tunas: (c) => (
    <g>
      {layer(TUNAS_BACK, c.ad, c, 100, 0.35)}
      {layer([[-30, 24, 9.8], [30, 24, 9.8]], c.a, c, 101, 0.4)}
      <path d={`M50 67 C60 72 64 88 60 100 Q50 105 40 100 C36 88 40 72 50 67Z`} fill={c.al} stroke={c.gd} strokeWidth={0.45} />
    </g>
  ),
  muda: (c) => (
    <g>
      {layer(BACK, c.ad, c, 98, 0.52)}
      {layer(MID, c.a, c, 99, 0.6)}
      {layer(FRONT, c.g, c, 100, 0.55)}
      {/* kelopak depan tengah yang lebar & lembut tempat wajah */}
      <path d="M50 56 C66 64 71 84 65 99 Q50 106 35 99 C29 84 34 64 50 56Z" fill={c.al} stroke={c.gd} strokeWidth={0.5} />
      <circle cx={50} cy={59.5} r={2.3} fill={c.pk} opacity={0.68} />
      <ellipse cx={43} cy={68} rx={3.5} ry={5.5} fill={c.w} opacity={0.38} transform="rotate(-18 43 68)" />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* tangkai bunga lonceng persik-koral melengkung anggun dari belakang roset */}
      <Stem d="M60 60 Q72 28 82 22" color={c.ad} w={2.1} />
      {[
        [75, 29, -12, 1],
        [80, 24, 6, 1.05],
        [85, 26, 22, 0.92],
        [71, 35, -24, 0.85],
      ].map(([x, y, rot, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
          <path d="M0 -3 C2.8 -2 3.4 2.2 2 4.2 Q0 2.8 -2 4.2 C-3.4 2.2 -2.8 -2 0 -3Z" fill={i % 2 ? c.or : c.y} />
        </g>
      ))}
      {/* anakan sukulen mungil di samping kiri bawah */}
      <g transform="translate(23 111) scale(0.32) translate(-50 -100)">
        {layer(TUNAS_BACK, c.ad, c, 100, 0.6)}
        <path d="M50 70 C60 75 63 89 59 100 Q50 104 41 100 C37 89 40 75 50 70Z" fill={c.al} />
      </g>
    </g>
  ),
  bunga: (c) => (
    <g>
      {/* ujung daun lebih merona saat mekar */}
      {BACK.map(([rot, len], i) => {
        const r = (rot * Math.PI) / 180;
        return <circle key={`tip${i}`} cx={f(50 + Math.sin(r) * (len - 2.8))} cy={f(98 - Math.cos(r) * (len - 2.8))} r={2.3} fill={c.pk} opacity={0.48} />;
      })}
      <Spark x={30} y={36} r={2.2} fill={c.pk} />
      <Spark x={62} y={24} r={2} fill={c.al} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 18,
          limb: c.gd,
          limbShade: c.gd,
          leftArm: { x: 30, y: 87, len: 11.5, angle: 28, curve: 3, style: "leaf", w: 4.5 },
          rightArm: { x: 70, y: 87, len: 11.5, angle: 12, curve: 3, style: "leaf", w: 4.5 },
          legs: { lx: 42, rx: 58, y: 100, w: 4.6, style: "stubby", color: c.ad },
          face: { x: 50, y: 86, s: 0.86, spread: 4.8, mood: "warm", blush: "#E495A5" },
          dew: [
            [39, 74],
            [62, 74],
          ],
        }
      : {
          shadowRx: 24,
          limb: c.gd,
          limbShade: c.gd,
          leftArm: { x: 26, y: 87, len: 12, angle: 30, curve: 3, style: "leaf", w: 4.8 },
          rightArm: { x: 74, y: 87, len: 12, angle: 14, curve: 3, style: "leaf", w: 4.8 },
          legs: { lx: 40.5, rx: 59.5, y: 100, w: 5.1, style: "stubby", color: c.ad },
          face: { x: 50, y: 81, s: 0.98, spread: 5.5, mood: "warm", blush: "#E495A5" },
          dew: [
            [31, 60],
            [69, 60],
            [50, 50],
          ],
        },
};
