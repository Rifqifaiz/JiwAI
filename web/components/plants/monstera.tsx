import { Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Monstera — daun tropis lebar berbelah & berlubang ikonik seperti jubah pelindung. */
function fenestratedPath(s: number, holes: boolean) {
  const x = (v: number) => f(v * s);
  const y = (v: number) => f(v * s);
  // daun hati lebar dengan 2 belahan sisi khas monstera di tiap tepi (bagian tengah utuh untuk wajah)
  const outline = [
    `M0 ${y(0.02)}`,
    `C${x(-0.24)} ${y(0.08)} ${x(-0.48)} ${y(-0.04)} ${x(-0.52)} ${y(-0.22)}`,
    // belahan kiri bawah
    `L${x(-0.34)} ${y(-0.28)} L${x(-0.53)} ${y(-0.37)}`,
    `C${x(-0.56)} ${y(-0.49)} ${x(-0.52)} ${y(-0.6)} ${x(-0.44)} ${y(-0.7)}`,
    // belahan kiri atas
    `L${x(-0.26)} ${y(-0.62)} L${x(-0.36)} ${y(-0.78)}`,
    `C${x(-0.26)} ${y(-0.89)} ${x(-0.12)} ${y(-0.96)} 0 ${y(-1)}`,
    // sisi kanan (cermin)
    `C${x(0.12)} ${y(-0.96)} ${x(0.26)} ${y(-0.89)} ${x(0.36)} ${y(-0.78)}`,
    `L${x(0.26)} ${y(-0.62)} L${x(0.44)} ${y(-0.7)}`,
    `C${x(0.52)} ${y(-0.6)} ${x(0.56)} ${y(-0.49)} ${x(0.53)} ${y(-0.37)}`,
    `L${x(0.34)} ${y(-0.28)} L${x(0.52)} ${y(-0.22)}`,
    `C${x(0.48)} ${y(-0.04)} ${x(0.24)} ${y(0.08)} 0 ${y(0.02)}Z`,
  ].join(" ");

  if (!holes) return outline;

  const oval = (cx: number, cy: number, rx: number, ry: number) =>
    `M${x(cx - rx)} ${y(cy)} a${x(rx)} ${y(ry)} 0 1 0 ${x(2 * rx)} 0 a${x(rx)} ${y(ry)} 0 1 0 ${x(-2 * rx)} 0Z`;

  return `${outline} ${oval(-0.15, -0.78, 0.052, 0.032)} ${oval(0.15, -0.78, 0.052, 0.032)}`;
}

const mLeaf = (cx: number, cy: number, s: number, rot: number, fill: string, vein: string, holes = true) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
    <path d={fenestratedPath(s, holes)} fill={fill} fillRule="evenodd" strokeLinejoin="round" />
    <path d={`M0 ${f(-0.08 * s)} L0 ${f(-0.22 * s)}`} stroke={vein} strokeWidth={1.3} strokeLinecap="round" opacity={0.5} />
    <path d={`M0 ${f(-0.68 * s)} L0 ${f(-0.9 * s)}`} stroke={vein} strokeWidth={1.2} strokeLinecap="round" opacity={0.5} />
  </g>
);

const spathe = (x: number, y: number, c: PlantColors) => (
  <g transform={`translate(${x} ${y}) rotate(-18)`}>
    <path d="M0 14 C-10 8 -11 -10 -1 -18 C6 -10 8 4 0 14Z" fill={c.cr} stroke={c.ln} strokeWidth={0.75} />
    <ellipse cx={-1} cy={-3} rx={2.4} ry={7.8} fill={c.y} transform="rotate(8 -1 -3)" />
  </g>
);

export const monstera: PlantArt = {
  tunas: (c) => (
    <g>
      {mLeaf(58, 92, 34, 34, c.ad, c.gl, false)}
      {mLeaf(48, 100, 48, -4, c.a, c.al, false)}
    </g>
  ),
  muda: (c) => (
    <g>
      {/* daun pelindung besar di belakang bahu — agak tinggi agar belahan daun depan tampak jelas */}
      {mLeaf(43, 68, 41, -44, c.gd, c.g, true)}
      {mLeaf(57, 68, 41, 44, c.ad, c.g, true)}
      {mLeaf(50, 58, 36, 4, c.g, c.gl, true)}
      {/* daun monstera utama lebar tempat wajah */}
      {mLeaf(50, 99, 64, 0, c.a, c.al, true)}
      {/* bantalan warna sedikit lebih cerah di tengah daun agar mata tajam */}
      <ellipse cx={50} cy={69} rx={15.5} ry={13.5} fill={c.al} opacity={0.3} />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      <Stem d="M35 66 Q24 54 20 38" color={c.gd} w={2.1} />
      {spathe(19, 34, c)}
      <Stem d="M62 56 Q72 40 76 28" color={c.gd} w={1.8} />
      {mLeaf(76, 30, 24, 38, c.gl, c.al, false)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={34} y={18} r={2.2} fill={c.cr} />
      <Spark x={66} y={16} r={2} fill={c.al} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 18,
          limb: c.gd,
          leftArm: { x: 29, y: 83, len: 12, angle: 16, curve: 3, style: "leaf", w: 4.3, front: true },
          rightArm: { x: 70, y: 83, len: 12, angle: -8, curve: 3, style: "leaf", w: 4.3, front: true },
          legs: { lx: 42, rx: 57, y: 98, w: 4.6, style: "stubby" },
          face: { x: 48, y: 78, s: 0.88, spread: 5.0, mood: "steady", blush: "#EAA194" },
          dew: [
            [36, 66],
            [62, 66],
          ],
        }
      : {
          shadowRx: 23,
          limb: c.gd,
          leftArm: { x: 24, y: 81, len: 15, angle: 16, curve: 3, style: "leaf", w: 4.9, front: true },
          rightArm: { x: 76, y: 81, len: 15, angle: -14, curve: 3, style: "leaf", w: 4.9, front: true },
          legs: { lx: 40, rx: 60, y: 98, w: 5.3, style: "stubby" },
          face: { x: 50, y: 69, s: 1.0, spread: 5.8, mood: "steady", blush: "#EAA194" },
          dew: [
            [24, 46],
            [76, 46],
            [50, 44],
          ],
        },
};
