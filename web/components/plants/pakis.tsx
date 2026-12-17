import { Fiddlehead, Frond, Leaf, Spark, Stem, type PlantArt } from "./parts";

/** Pakis — kipas daun menyirip rimbun dengan mahkota spiral paku muda & tangan melingkar. */
export const pakis: PlantArt = {
  tunas: (c) => (
    <g>
      <Frond base={[48, 86]} ctrl={[30, 74]} tip={[19, 60]} n={7} size={5.2} fill={c.g} rib={c.gd} />
      <Frond base={[52, 86]} ctrl={[70, 74]} tip={[81, 60]} n={7} size={5.2} fill={c.g} rib={c.gd} />
      <Stem d="M50 68 Q49 52 50 42" color={c.gd} w={2.4} />
      <Fiddlehead x={50} y={42} r={5.4} color={c.g} w={2.7} />
      <ellipse cx={50} cy={83} rx={15.5} ry={17.5} fill={c.gl} />
      <Leaf x={50} y={70} len={10} w={5} rot={0} fill={c.a} />
    </g>
  ),
  muda: (c) => (
    <g>
      {/* kipas 5 pelepah pakis melengkung lebar */}
      <Frond base={[46, 82]} ctrl={[22, 68]} tip={[9, 54]} n={8} size={6.2} fill={c.gd} rib={c.gd} ribW={1.5} />
      <Frond base={[54, 82]} ctrl={[78, 68]} tip={[91, 54]} n={8} size={6.2} fill={c.gd} rib={c.gd} ribW={1.5} />
      <Frond base={[48, 72]} ctrl={[30, 46]} tip={[20, 26]} n={9} size={6.6} fill={c.g} rib={c.gd} ribW={1.5} />
      <Frond base={[52, 72]} ctrl={[70, 46]} tip={[80, 26]} n={9} size={6.6} fill={c.g} rib={c.gd} ribW={1.5} />
      {/* pucuk paku muda menggulung ikonik di puncak */}
      <Stem d="M50 62 Q45 42 46 23" color={c.gd} w={2.9} />
      <Fiddlehead x={46} y={23} r={7.6} color={c.a} w={3.4} />
      <Fiddlehead x={46} y={23} r={7.6} color={c.gl} w={1.4} />
      {/* tubuh pangkal pakis lembut tempat wajah */}
      <path d="M50 53 C64 55 71 68 70 83 C69 96 61 101 50 101 C39 101 31 96 30 83 C29 68 36 55 50 53Z" fill={c.a} />
      <ellipse cx={49} cy={78} rx={15} ry={16.5} fill={c.gl} opacity={0.55} />
      <Leaf x={38} y={93} len={12} w={4.6} rot={-132} fill={c.g} />
      <Leaf x={62} y={93} len={12} w={4.6} rot={132} fill={c.g} />
      <Leaf x={50} y={58} len={11} w={4.8} rot={0} fill={c.g} />
    </g>
  ),
  bungaBack: (c) => (
    <g>
      {/* spiral paku muda tambahan yang bermekaran serasi */}
      <Stem d="M40 60 Q32 42 35 28" color={c.gd} w={1.9} />
      <Fiddlehead x={35} y={28} r={4.2} color={c.gl} w={2.1} flip />
      <Stem d="M60 60 Q68 42 66 26" color={c.gd} w={1.9} />
      <Fiddlehead x={66} y={26} r={4.4} color={c.gl} w={2.1} />
      <Stem d="M34 72 Q20 62 18 46" color={c.gd} w={1.6} />
      <Fiddlehead x={18} y={46} r={3.4} color={c.gl} w={1.8} flip />
      <Stem d="M66 72 Q80 62 82 46" color={c.gd} w={1.6} />
      <Fiddlehead x={82} y={46} r={3.4} color={c.gl} w={1.8} />
    </g>
  ),
  bunga: (c) => (
    <g>
      <Spark x={26} y={14} r={2} fill={c.gl} />
      <Spark x={74} y={14} r={2.2} fill={c.gl} />
      <circle cx={42} cy={14} r={1.6} fill={c.cr} opacity={0.9} />
    </g>
  ),
  rig: (stage, c) =>
    stage === 3
      ? {
          shadowRx: 17,
          limb: c.gd,
          leftArm: { x: 35, y: 84, len: 11.5, angle: 20, curve: 4, style: "curl", w: 2.9, front: true },
          rightArm: { x: 65, y: 84, len: 11.5, angle: -8, curve: 4, style: "curl", w: 2.9, front: true },
          legs: { lx: 43, rx: 57, y: 98, w: 3.6, style: "leaf" },
          face: { x: 50, y: 83, s: 0.88, spread: 4.9, mood: "warm" },
          dew: [
            [40, 74],
            [61, 74],
          ],
        }
      : {
          shadowRx: 20,
          limb: c.gd,
          leftArm: { x: 31, y: 80, len: 14.5, angle: 16, curve: 4, style: "curl", w: 3.1, front: true },
          rightArm: { x: 69, y: 80, len: 14.5, angle: -14, curve: 4, style: "curl", w: 3.1, front: true },
          legs: { lx: 42, rx: 58, y: 99, w: 3.9, style: "leaf" },
          face: { x: 50, y: 78, s: 0.98, spread: 5.5, mood: "warm" },
          dew: [
            [27, 39],
            [73, 39],
            [52, 62],
          ],
        },
};
