import { round as f, type PlantArt, type PlantColors } from "./parts";

/** Sukulen — roset rapi berdaun tebal; mekar: ujung daun merona + tangkai bunga kecil. */
const plump = (len: number, w: number) =>
  `M0 0 C${f(w)} ${f(-len * 0.15)} ${f(w * 0.85)} ${f(-len * 0.75)} 0 ${f(-len)} C${f(-w * 0.85)} ${f(-len * 0.75)} ${f(-w)} ${f(-len * 0.15)} 0 0Z`;

type L = [rot: number, len: number, w: number];
const layer = (list: L[], fill: string, y = 78) =>
  list.map(([rot, len, w]) => <path key={`${rot}${len}`} d={plump(len, w)} fill={fill} transform={`translate(50 ${y}) rotate(${rot})`} />);

const BACK: L[] = [[-78, 21, 5.5], [-52, 23, 6], [-26, 24, 6.2], [0, 25, 6.4], [26, 24, 6.2], [52, 23, 6], [78, 21, 5.5]];
const MID: L[] = [[-60, 17, 5.8], [-30, 18, 6.2], [0, 19, 6.4], [30, 18, 6.2], [60, 17, 5.8]];
const FRONT: L[] = [[-35, 11, 5.4], [0, 12, 5.8], [35, 11, 5.4]];

const tips = (list: L[], c: PlantColors, y = 78) =>
  list.map(([rot, len]) => {
    const r = (rot * Math.PI) / 180;
    return <circle key={`${rot}${len}`} cx={f(50 + Math.sin(r) * (len - 1.6))} cy={f(y - Math.cos(r) * (len - 1.6))} r={1.5} fill={c.pk} opacity={0.75} />;
  });

export const sukulen: PlantArt = {
  tunas: (c) => (
    <g>
      {layer([[-55, 12, 4.6], [-20, 13, 5], [20, 13, 5], [55, 12, 4.6]], c.ad)}
      {layer([[0, 10, 5]], c.al)}
    </g>
  ),
  muda: (c) => (
    <g>
      {layer(BACK, c.ad)}
      {layer(MID, c.a)}
      {layer(FRONT, c.al)}
    </g>
  ),
  bunga: (c) => (
    <g>
      {tips(BACK, c)}
      {tips(MID, c)}
      <path d="M58 70 Q70 52 76 46" stroke={c.ad} strokeWidth={1.2} fill="none" strokeLinecap="round" />
      {[
        [76, 45.5],
        [73.4, 48.5],
        [78.6, 48.8],
      ].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx={1.6} ry={2.2} fill={c.or} />
      ))}
    </g>
  ),
};
