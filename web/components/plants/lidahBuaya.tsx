import { Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Lidah Buaya — mahkota daun tebal berdaging, bergigi lembut, dan berbintik cerah. */
type Blade = [rot: number, len: number, w: number];

function thick([rot, len, w]: Blade, fill: string, c: PlantColors, baseY: number, k: number) {
  const hw = w / 2;
  const d = `M${f(-hw)} 0 Q${f(-hw * 1.08)} ${f(-len * 0.56)} 0 ${-len} Q${f(hw * 1.08)} ${f(-len * 0.56)} ${f(hw)} 0Z`;
  return (
    <g key={k} transform={`translate(50 ${baseY}) rotate(${rot})`}>
      <path d={d} fill={fill} stroke={c.gd} strokeWidth={0.4} strokeLinejoin="round" />
      {[0.28, 0.48, 0.68].map((t) => {
        const y = -len * t;
        const x = hw * (1 - t * t) * 0.96;
        return (
          <g key={t} stroke={c.al} strokeWidth={1.1} strokeLinecap="round">
            <path d={`M${f(-x)} ${f(y)} l-1.5 -0.9`} />
            <path d={`M${f(x)} ${f(y)} l1.5 -0.9`} />
          </g>
        );
      })}
      {[0.38, 0.58, 0.74].map((t, i) => (
        <ellipse key={t} cx={(k + i) % 2 ? 1.2 : -1.2} cy={f(-len * t)} rx={1.1} ry={0.65} fill={c.w} opacity={0.48} />
      ))}
    </g>
  );
}

const BACK_MUDA: Blade[] = [
  [-56, 48, 13.5],
  [-36, 59, 15],
  [-16, 68, 16],
  [4, 72, 16.5],
  [24, 65, 15.5],
  [42, 56, 14.5],
  [58, 46, 13],
];

const TUNAS: Blade[] = [
  [-42, 36, 12],
  [-12, 46, 13.5],
  [18, 44, 13],
  [46, 34, 11.5],
];

export const lidahBuaya: PlantArt = {
  tunas: (c) => (
    <g>
      {TUNAS.map((b, i) => thick(b, i % 2 ? c.g : c.ad, c, 99, i))}
      <path d="M36 99 C34 84 40 64 50 56 C60 64 66 84 64 99 Q50 105 36 99Z" fill={c.a} />
    </g>
  ),
  muda: (c) => (
    <g>
      {BACK_MUDA.map((b, i) => thick(b, i % 2 ? c.g : c.ad, c, 98, i))}
      {/* tubuh daun tengah gemuk & segar tempat wajah */}
      <path d="M31 98 C27 79 34 54 50 41 C66 54 73 79 69 98 Q50 105 31 98Z" fill={c.a} stroke={c.gd} strokeWidth={0.45} />
      <ellipse cx={49} cy={76} rx={14.5} ry={15} fill={c.al} opacity={0.32} />
      {/* gigi lembut di sisi tubuh tengah */}
      {[62, 74, 86].map((y, i) => {
        const dx = 14 + i * 2.6;
        return (
          <g key={y} stroke={c.al} strokeWidth={1.2} strokeLinecap="round">
            <path d={`M${f(50 - dx)} ${y} l-1.8 -1`} />
            <path d={`M${f(50 + dx)} ${y} l1.8 -1`} />
          </g>
        );
      })}
      {/* bintik gel lidah buaya di bagian atas (di atas wajah) */}
      <ellipse cx={45} cy={55} rx={1.3} ry={0.75} fill={c.w} opacity={0.55} />
      <ellipse cx={54} cy={52} rx={1.1} ry={0.65} fill={c.w} opacity={0.5} />
      <ellipse cx={50} cy={59} rx={1.4} ry={0.75} fill={c.w} opacity={0.48} />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* tangkai bunga obor jingga-kuning menjulang dari belakang daun */}
      <Stem d="M56 48 Q64 26 70 11" color={c.gd} w={1.9} />
      {Array.from({ length: 8 }, (_, i) => {
        const y = 12 + i * 3.1;
        const x = 70 - i * 0.65 + (i % 2 ? 2.5 : -2.5);
        return (
          <ellipse
            key={i}
            cx={f(x)}
            cy={f(y)}
            rx={1.5}
            ry={3.4}
            fill={i < 3 ? c.y : c.or}
            transform={`rotate(${i % 2 ? -24 : 24} ${f(x)} ${f(y)})`}
          />
        );
      })}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={30} y={28} r={2.2} fill={c.y} />
      <Spark x={82} y={18} r={2} fill={c.or} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 18,
          limb: c.gd,
          leftArm: { x: 35, y: 86, len: 12, angle: 22, curve: 2.5, style: "leaf", color: c.gd, w: 4.3, front: true },
          rightArm: { x: 65, y: 86, len: 12, angle: -8, curve: 2.5, style: "leaf", color: c.gd, w: 4.3, front: true },
          legs: { lx: 42, rx: 58, y: 99, w: 4.4, style: "stubby" },
          face: { x: 50, y: 83, s: 0.88, spread: 4.9, mood: "bright" },
          dew: [
            [40, 68],
            [60, 68],
          ],
        }
      : {
          shadowRx: 22,
          limb: c.gd,
          leftArm: { x: 32, y: 86, len: 13.5, angle: 26, curve: 2.5, style: "leaf", color: c.gd, w: 4.7 },
          rightArm: { x: 68, y: 86, len: 13.5, angle: 8, curve: 2.5, style: "leaf", color: c.gd, w: 4.7 },
          legs: { lx: 41, rx: 59, y: 100, w: 4.9, style: "stubby" },
          face: { x: 50, y: 78, s: 0.98, spread: 5.7, mood: "bright" },
          dew: [
            [29, 49],
            [71, 49],
            [50, 34],
          ],
        },
};
