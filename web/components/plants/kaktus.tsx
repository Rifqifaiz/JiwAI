import { Petals, round as f, type PlantArt, type PlantColors } from "./parts";

/** Kaktus — bulat berusuk dengan duri lembut; mekar: satu bunga kecil di puncak. */
function body(cx: number, cy: number, rx: number, ry: number, ribs: number, c: PlantColors) {
  const lines = Array.from({ length: ribs }, (_, i) => {
    const t = (i + 1) / (ribs + 1);
    const x = cx - rx + 2 * rx * t;
    const bend = (x - cx) * 0.35;
    return <path key={i} d={`M${f(x)} ${f(cy + ry * 0.92)} Q${f(x + bend)} ${f(cy)} ${f(x)} ${f(cy - ry * 0.92)}`} stroke={c.gd} strokeWidth={0.9} fill="none" opacity={0.5} />;
  });
  const spines = Array.from({ length: ribs }, (_, i) => {
    const t = (i + 1) / (ribs + 1);
    const x = cx - rx + 2 * rx * t;
    return [-0.5, 0, 0.5].map((k) => {
      const y = cy + ry * k * 0.9;
      const xx = x + (x - cx) * 0.35 * (1 - Math.abs(k) * 1.4);
      return (
        <g key={`${i}${k}`} stroke={c.cr} strokeWidth={0.6} strokeLinecap="round">
          <path d={`M${f(xx)} ${f(y)} l-1.1 -0.8 M${f(xx)} ${f(y)} l1.1 -0.8 M${f(xx)} ${f(y)} l0 -1.3`} />
        </g>
      );
    });
  });
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c.a} />
      <ellipse cx={cx - rx * 0.4} cy={cy - ry * 0.35} rx={rx * 0.22} ry={ry * 0.4} fill={c.al} opacity={0.35} />
      {lines}
      {spines}
    </g>
  );
}

export const kaktus: PlantArt = {
  tunas: (c) => body(50, 72, 9, 8.4, 3, c),
  muda: (c) => body(50, 62.5, 16, 18, 5, c),
  bunga: (c) => (
    <g>
      <Petals cx={50} cy={43} n={8} len={5.4} w={3} inner={0.8} fill={c.pk} rot0={22} />
      <Petals cx={50} cy={43} n={8} len={4.4} w={2.6} inner={0.6} fill={c.w} />
      <circle cx={50} cy={43} r={1.5} fill={c.y} />
    </g>
  ),
};
