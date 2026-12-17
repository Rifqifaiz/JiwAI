import { Spark, round as f, type PlantArt } from "./parts";

/** Lumut — bantal lumut beludru rendah-bulat yang empuk di atas batu sungai hangat. */
const PUFFS: [x: number, y: number, r: number, k: 0 | 1 | 2][] = [
  [21, 78, 10.5, 0],
  [26, 65, 11.5, 1],
  [36, 56, 12.5, 2],
  [50, 53, 13.5, 1],
  [64, 56, 12.5, 0],
  [74, 65, 11.5, 2],
  [79, 78, 10.5, 0],
  [22, 87, 8.5, 0],
  [78, 87, 8.5, 0],
];

const SPORES: [x: number, y: number, rot: number, h: number][] = [
  [30, 54, -18, 18],
  [38, 46, -9, 22],
  [47, 42, -2, 24],
  [55, 43, 5, 21],
  [63, 47, 13, 19],
  [71, 55, 20, 15],
  [50, 44, 1, 14],
];

export const lumut: PlantArt = {
  tunas: (c) => (
    <g>
      {/* batu sungai mungil bundar */}
      <path d="M26 96 C25 80 35 72 50 72 C65 72 75 80 74 96 C74 103 65 106 50 106 C35 106 26 103 26 96Z" fill={c.st} />
      {/* topi baret lumut empuk di atas kepala batu */}
      <circle cx={34} cy={76} r={7.2} fill={c.ad} />
      <circle cx={42} cy={71} r={8.2} fill={c.a} />
      <circle cx={52} cy={70} r={8.6} fill={c.g} />
      <circle cx={62} cy={73} r={7.8} fill={c.a} />
      <circle cx={67} cy={78} r={5.8} fill={c.ad} />
      <circle cx={41} cy={67.5} r={2.6} fill={c.al} opacity={0.55} />
      <circle cx={53} cy={66.5} r={2.4} fill={c.al} opacity={0.45} />
    </g>
  ),
  muda: (c) => {
    const pal = [c.ad, c.a, c.g];
    return (
      <g>
        {/* alas batu sungai hangat mengintip di bagian bawah */}
        <path d="M16 92 C16 78 29 70 50 70 C71 70 84 78 84 92 C84 102 72 106 50 106 C28 106 16 102 16 92Z" fill={c.st} />
        <path d="M20 99 C30 105 70 105 80 99 C76 104 65 106 50 106 C35 106 24 104 20 99Z" fill={c.gd} opacity={0.18} />
        {/* kubah lumut beludru berkerut empuk */}
        {PUFFS.map(([x, y, r, k], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={pal[k]} />
        ))}
        {/* bantalan depan luas yang halus tempat wajah */}
        <ellipse cx={50} cy={77} rx={27.5} ry={19.5} fill={c.a} />
        <ellipse cx={49} cy={75} rx={23} ry={15} fill={c.g} opacity={0.62} />
        {/* tepi gelombang lumut yang menyelimuti batu */}
        {[24, 34, 45, 56, 67, 76].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 ? 93.5 : 92} r={i % 2 ? 5.8 : 5.2} fill={i % 2 ? c.a : c.ad} />
        ))}
        {/* kilau lembut sinar matahari di atas lumut */}
        <circle cx={35} cy={53} r={3.6} fill={c.al} opacity={0.55} />
        <circle cx={49} cy={49} r={4} fill={c.al} opacity={0.5} />
        <circle cx={63} cy={54} r={3.2} fill={c.al} opacity={0.45} />
        <circle cx={26} cy={63} r={2.5} fill={c.al} opacity={0.45} />
        {/* bintik batu mungil di samping */}
        <ellipse cx={27} cy={101} rx={2.6} ry={1.2} fill={c.cr} opacity={0.7} />
        <ellipse cx={72} cy={101} rx={2.2} ry={1.1} fill={c.cr} opacity={0.65} />
      </g>
    );
  },
  bungaBack: (c) => (
    <g>
      {/* tangkai spora berkepala lentera aprikot hangat */}
      {SPORES.map(([x, y, rot, h], i) => (
        <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
          <line x1={x} y1={y} x2={x} y2={y - h} stroke={c.br} strokeWidth={1.2} strokeLinecap="round" />
          <circle cx={x} cy={f(y - h - 2)} r={4.2} fill={c.al} opacity={0.35} />
          <ellipse cx={x} cy={f(y - h - 2)} rx={1.9} ry={2.9} fill={i % 2 ? c.or : c.y} />
          <circle cx={f(x - 0.5)} cy={f(y - h - 2.9)} r={0.65} fill={c.w} opacity={0.75} />
        </g>
      ))}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={20} y={32} r={2.1} fill={c.y} />
      <Spark x={81} y={34} r={2} fill={c.or} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 21,
          limb: c.a,
          limbShade: c.gd,
          leftArm: { x: 27, y: 90, len: 9, angle: 28, curve: 3, style: "chubby", w: 6.2 },
          rightArm: { x: 73, y: 90, len: 9, angle: 16, curve: 3, style: "chubby", w: 6.2 },
          legs: { lx: 41, rx: 59, y: 103, w: 5.2, style: "stubby", color: c.ln, shoe: c.ad },
          face: { x: 50, y: 89, s: 0.9, spread: 5.6, mood: "calm" },
          dew: [
            [38, 70],
            [62, 72],
          ],
        }
      : {
          shadowRx: 27,
          limb: c.a,
          limbShade: c.gd,
          leftArm: { x: 18, y: 86, len: 9.5, angle: 26, curve: 3, style: "chubby", w: 7.1 },
          rightArm: { x: 82, y: 86, len: 9.5, angle: 12, curve: 3, style: "chubby", w: 7.1 },
          legs: { lx: 38, rx: 62, y: 103, w: 5.8, style: "stubby", color: c.ln, shoe: c.ad },
          face: { x: 50, y: 78, s: 1.0, spread: 6.8, mood: "calm" },
          dew: [
            [31, 61],
            [69, 62],
            [44, 58],
          ],
        },
};
