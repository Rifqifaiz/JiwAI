import { Frond, Leaf, Spark, Stem, round as f, type PlantArt, type PlantColors } from "./parts";

/** Putri Malu — bola bunga merah muda berbulu lembut dalam selendang daun menyirip. */
function pom(cx: number, cy: number, r: number, c: PlantColors, rays = 26) {
  return (
    <g>
      {Array.from({ length: rays }, (_, i) => {
        const a = (Math.PI * 2 * i) / rays;
        const out = r * (i % 2 ? 1.28 : 1.18);
        return (
          <g key={i}>
            <line
              x1={f(cx + Math.cos(a) * r * 0.8)}
              y1={f(cy + Math.sin(a) * r * 0.8)}
              x2={f(cx + Math.cos(a) * out)}
              y2={f(cy + Math.sin(a) * out)}
              stroke={i % 2 ? c.pk : c.ad}
              strokeWidth={f(Math.max(1, r * 0.08))}
              strokeLinecap="round"
            />
            {i % 2 === 0 && <circle cx={f(cx + Math.cos(a) * out)} cy={f(cy + Math.sin(a) * out)} r={f(Math.max(0.7, r * 0.055))} fill={c.al} />}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill={c.a} />
      <path
        d={`M${f(cx - r * 0.92)} ${f(cy + r * 0.3)} A${r} ${r} 0 0 0 ${f(cx + r * 0.92)} ${f(cy + r * 0.3)} A${f(r * 1.1)} ${f(r * 0.8)} 0 0 1 ${f(cx - r * 0.92)} ${f(cy + r * 0.3)}Z`}
        fill={c.ad}
        opacity={0.32}
      />
      <ellipse cx={f(cx - r * 0.34)} cy={f(cy - r * 0.38)} rx={f(r * 0.32)} ry={f(r * 0.2)} fill={c.w} opacity={0.42} transform={`rotate(-24 ${f(cx - r * 0.34)} ${f(cy - r * 0.38)})`} />
    </g>
  );
}

export const putriMalu: PlantArt = {
  tunas: (c) => (
    <g>
      <Frond base={[48, 84]} ctrl={[33, 76]} tip={[20, 77]} n={6} size={4.4} fill={c.g} rib={c.gd} />
      <Frond base={[52, 84]} ctrl={[67, 76]} tip={[80, 77]} n={6} size={4.4} fill={c.g} rib={c.gd} />
      <ellipse cx={50} cy={92} rx={12.5} ry={10} fill={c.g} />
      {pom(50, 70, 15.2, c, 20)}
    </g>
  ),
  muda: (c) => (
    <g>
      {/* selendang daun putri malu yang menyirip halus terangkat lembut seperti sayap pemalu */}
      <Frond base={[44, 79]} ctrl={[27, 68]} tip={[10, 67]} n={7} size={5.2} fill={c.g} rib={c.gd} />
      <Frond base={[43, 84]} ctrl={[28, 79]} tip={[15, 81]} n={6} size={4.4} fill={c.gl} rib={c.gd} />
      <Frond base={[56, 79]} ctrl={[73, 68]} tip={[90, 67]} n={7} size={5.2} fill={c.g} rib={c.gd} />
      <Frond base={[57, 84]} ctrl={[72, 79]} tip={[85, 81]} n={6} size={4.4} fill={c.gl} rib={c.gd} />
      {/* tubuh kelopak hijau lembut */}
      <ellipse cx={50} cy={88} rx={15.5} ry={12.5} fill={c.g} />
      <ellipse cx={50} cy={92} rx={11.5} ry={8} fill={c.gl} opacity={0.35} />
      {/* kerah kelopak mungil di bawah pom-pom */}
      <Leaf x={43} y={77} len={9} w={4.2} rot={-136} fill={c.gd} />
      <Leaf x={57} y={77} len={9} w={4.2} rot={136} fill={c.gd} />
      {/* kepala pom-pom merah muda */}
      {pom(50, 58, 20.8, c, 26)}
    </g>
  ),
  bungaBack: (c) => (
    <g>
      <Stem d="M35 76 Q24 58 20 39" color={c.gd} w={1.5} />
      <Stem d="M65 76 Q76 57 80 37" color={c.gd} w={1.5} />
      {pom(20, 38, 6.2, c, 12)}
      {pom(80, 36, 5.8, c, 12)}
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={34} y={24} r={2.1} fill={c.al} />
      <Spark x={68} y={22} r={2.3} fill={c.pk} />
      <Spark x={50} y={24} r={1.8} fill={c.w} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 16,
          limb: c.gd,
          leftArm: { x: 40, y: 88, len: 10.5, angle: 44, curve: 4, style: "stem", w: 2.9, front: true },
          rightArm: { x: 60, y: 88, len: 10.5, angle: 28, curve: 4, style: "stem", w: 2.9, front: true },
          legs: { lx: 44.5, rx: 55.5, y: 100, w: 3.3, style: "twig", pigeon: true },
          face: { x: 50, y: 70, s: 0.88, spread: 4.6, mood: "shy", blush: "#D97B97" },
          dew: [
            [40, 62],
            [61, 64],
          ],
        }
      : {
          shadowRx: 18,
          limb: c.gd,
          leftArm: { x: 37, y: 87, len: 13, angle: 44, curve: 4.5, style: "stem", w: 3.1, front: true },
          rightArm: { x: 63, y: 87, len: 13, angle: 28, curve: 4.5, style: "stem", w: 3.1, front: true },
          legs: { lx: 44, rx: 56, y: 99, w: 3.5, style: "twig", pigeon: true },
          face: { x: 50, y: 58, s: 1.0, spread: 5.0, mood: "shy", blush: "#D97B97" },
          dew: [
            [35, 48],
            [66, 51],
            [26, 78],
          ],
        },
};
