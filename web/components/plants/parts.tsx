/**
 * Bahan dasar ilustrasi karakter tanaman tanpa pot (viewBox 0 0 100 124, tanah di y = 116).
 * Semua bentuk flat-lembut, tanpa hook & tanpa <defs> id agar aman untuk server,
 * kartu PNG (html-to-image), banyak avatar sekaligus, dan Open Graph (Satori).
 */
import type { ReactElement } from "react";

export const GROUND_Y = 116;
export const INK = "#283618";

/** Warna yang dipakai ilustrasi. Untuk siluet terkunci semuanya diganti sage pucat. */
export interface PlantColors {
  /** aksen utama tanaman */
  a: string;
  ad: string;
  al: string;
  /** hijau daun */
  g: string;
  gd: string;
  gl: string;
  /** kelopak putih, kuning, coklat, batu, merah muda, biru, ungu muda, krem, jingga, garis tepi lembut */
  w: string;
  y: string;
  br: string;
  st: string;
  pk: string;
  bl: string;
  lil: string;
  cr: string;
  or: string;
  ln: string;
}

export type Layer = (c: PlantColors) => ReactElement;

export type FaceMood = "calm" | "warm" | "bright" | "shy" | "steady";

export interface FaceSpec {
  x: number;
  y: number;
  s?: number;
  spread?: number;
  mood?: FaceMood;
  blush?: string;
}

export type ArmStyle = "stem" | "leaf" | "vine" | "curl" | "chubby" | "cactus" | "twig" | "joint";

export interface ArmSpec {
  /** Titik bahu (juga titik poros lambaian untuk tangan kanan). */
  x: number;
  y: number;
  len?: number;
  w?: number;
  /** Derajat dari mendatar ke luar: 0 = lurus ke samping, + = turun, - = naik. */
  angle?: number;
  /** Kelengkungan lembut ke bawah (+ = melengkung ke bawah, - = ke atas). */
  curve?: number;
  style?: ArmStyle;
  color?: string;
  shade?: string;
  /** Tampilkan di depan tubuh (mis. saat tubuh memiliki rumbai/daun lebar di belakang). */
  front?: boolean;
}

export type LegStyle = "stem" | "stubby" | "twig" | "joint" | "leaf";

export interface LegSpec {
  lx: number;
  rx: number;
  /** Titik pinggul (ujung atas kaki masuk sedikit ke tubuh agar tidak terputus saat bergoyang). */
  y: number;
  w?: number;
  style?: LegStyle;
  color?: string;
  shoe?: string;
  /** Telapak sedikit mengarah ke dalam (kesan pemalu). */
  pigeon?: boolean;
}

export interface StageRig {
  sway?: { x: number; y: number };
  shadowRx: number;
  limb: string;
  limbShade?: string;
  leftArm: ArmSpec;
  rightArm: ArmSpec;
  legs: LegSpec;
  face: FaceSpec;
  dew: [number, number][];
}

/** Ilustrasi satu jenis: Tunas (3), Tanaman Muda (4), lapisan Mekar (5 = bungaBack + muda + bunga), dan rig tubuh. */
export interface PlantArt {
  tunas: Layer;
  muda: Layer;
  bungaBack?: Layer;
  bunga: Layer;
  rig: (stage: 3 | 4 | 5, c: PlantColors) => StageRig;
}

const f = (n: number) => Math.round(n * 100) / 100;
export { f as round };

/** Daun almond. (x,y) = pangkal, rot 0 = tegak ke atas. */
export function Leaf({
  x,
  y,
  len,
  w,
  rot = 0,
  fill,
  vein,
  stroke,
  strokeWidth = 0.65,
  opacity,
}: {
  x: number;
  y: number;
  len: number;
  w: number;
  rot?: number;
  fill: string;
  vein?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}) {
  const d = `M0 0 C${f(w)} ${f(-len * 0.3)} ${f(w * 0.8)} ${f(-len * 0.8)} 0 ${f(-len)} C${f(-w * 0.8)} ${f(-len * 0.8)} ${f(-w)} ${f(-len * 0.3)} 0 0Z`;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`} opacity={opacity}>
      <path d={d} fill={fill} stroke={stroke} strokeWidth={stroke ? strokeWidth : undefined} strokeLinejoin="round" />
      {vein && <path d={`M0 ${f(-len * 0.08)} L0 ${f(-len * 0.78)}`} stroke={vein} strokeWidth={0.75} strokeLinecap="round" opacity={0.5} />}
    </g>
  );
}

/** Daun hati (sirih gading, monstera, bunga matahari). Pangkal di (x,y), ujung ke arah rot. */
export function heartPath(s: number) {
  return `M0 ${f(-0.12 * s)} C${f(-0.35 * s)} ${f(0.12 * s)} ${f(-0.78 * s)} ${f(-0.18 * s)} ${f(-0.56 * s)} ${f(-0.56 * s)} C${f(-0.4 * s)} ${f(-0.82 * s)} ${f(-0.12 * s)} ${f(-0.9 * s)} 0 ${f(-s)} C${f(0.12 * s)} ${f(-0.9 * s)} ${f(0.4 * s)} ${f(-0.82 * s)} ${f(0.56 * s)} ${f(-0.56 * s)} C${f(0.78 * s)} ${f(-0.18 * s)} ${f(0.35 * s)} ${f(0.12 * s)} 0 ${f(-0.12 * s)}Z`;
}

export function Heart({
  x,
  y,
  s,
  rot = 0,
  fill,
  vein,
  stroke,
  strokeWidth = 0.65,
}: {
  x: number;
  y: number;
  s: number;
  rot?: number;
  fill: string;
  vein?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
      <path d={heartPath(s)} fill={fill} stroke={stroke} strokeWidth={stroke ? strokeWidth : undefined} strokeLinejoin="round" />
      {vein && <path d={`M0 ${f(-0.12 * s)} L0 ${f(-0.8 * s)}`} stroke={vein} strokeWidth={0.8} strokeLinecap="round" opacity={0.48} />}
    </g>
  );
}

/** Daun bergerigi (mint). */
export function serratedPath(len: number, w: number, teeth = 5) {
  const pts: [number, number][] = [];
  const n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const half = w * Math.pow(Math.sin(Math.PI * Math.min(t * 1.08, 1)), 0.85) * (i % 2 ? 1.14 : 0.88);
    pts.push([-half, -len * t]);
  }
  const right = pts.map(([x, y]) => [-x, y] as [number, number]).reverse();
  const all = [...pts, ...right];
  return `M0 0 ${all.map(([x, y]) => `L${f(x)} ${f(y)}`).join(" ")}Z`;
}

export function Serrated({
  x,
  y,
  len,
  w,
  rot = 0,
  teeth = 5,
  fill,
  vein,
  stroke,
}: {
  x: number;
  y: number;
  len: number;
  w: number;
  rot?: number;
  teeth?: number;
  fill: string;
  vein?: string;
  stroke?: string;
}) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`}>
      <path d={serratedPath(len, w, teeth)} fill={fill} stroke={stroke} strokeWidth={stroke ? 0.6 : undefined} strokeLinejoin="round" />
      {vein && <path d={`M0 ${f(-len * 0.08)} L0 ${f(-len * 0.8)}`} stroke={vein} strokeWidth={0.75} strokeLinecap="round" opacity={0.48} />}
    </g>
  );
}

/** Batang (garis lembut). */
export function Stem({ d, color, w = 2 }: { d: string; color: string; w?: number }) {
  return <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

/** Cincin kelopak elips di sekitar (cx,cy). */
export function Petals({
  cx,
  cy,
  n,
  len,
  w,
  fill,
  stroke,
  strokeWidth = 0.65,
  rot0 = 0,
  inner = 0,
}: {
  cx: number;
  cy: number;
  n: number;
  len: number;
  w: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  rot0?: number;
  inner?: number;
}) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = rot0 + (360 / n) * i;
        return (
          <ellipse
            key={i}
            cx={0}
            cy={f(-(inner + len / 2))}
            rx={f(w / 2)}
            ry={f(len / 2)}
            fill={fill}
            stroke={stroke}
            strokeWidth={stroke ? strokeWidth : undefined}
            transform={`translate(${f(cx)} ${f(cy)}) rotate(${f(a)})`}
          />
        );
      })}
    </g>
  );
}

/** Titik pada kurva Bezier kuadrat. */
export function quad(p0: [number, number], p1: [number, number], p2: [number, number], t: number): [number, number] {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}

/** Sudut (derajat, 0 = ke atas) garis singgung kurva kuadrat. */
export function quadAngle(p0: [number, number], p1: [number, number], p2: [number, number], t: number) {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

/** Daun menyirip (pakis, putri malu). */
export function Frond({
  base,
  ctrl,
  tip,
  n,
  size,
  fill,
  rib,
  ribW = 1.3,
  spread = 68,
}: {
  base: [number, number];
  ctrl: [number, number];
  tip: [number, number];
  n: number;
  size: number;
  fill: string;
  rib: string;
  ribW?: number;
  spread?: number;
}) {
  const items: ReactElement[] = [];
  for (let i = 1; i <= n; i++) {
    const t = 0.14 + (0.82 * i) / n;
    const [x, y] = quad(base, ctrl, tip, t);
    const a = quadAngle(base, ctrl, tip, t);
    const s = size * (1 - t * 0.52);
    items.push(<Leaf key={`l${i}`} x={x} y={y} len={s} w={s * 0.44} rot={a - spread} fill={fill} />);
    items.push(<Leaf key={`r${i}`} x={x} y={y} len={s} w={s * 0.44} rot={a + spread} fill={fill} />);
  }
  return (
    <g>
      <Stem d={`M${f(base[0])} ${f(base[1])} Q${f(ctrl[0])} ${f(ctrl[1])} ${f(tip[0])} ${f(tip[1])}`} color={rib} w={ribW} />
      {items}
    </g>
  );
}

/** Spiral ujung pakis yang menggulung. */
export function Fiddlehead({ x, y, r, color, w = 1.6, flip = false }: { x: number; y: number; r: number; color: string; w?: number; flip?: boolean }) {
  const s = flip ? -1 : 1;
  const d = `M${f(x)} ${f(y)} a${f(r)} ${f(r)} 0 1 ${flip ? 0 : 1} ${f(s * 2 * r)} 0 a${f(r * 0.62)} ${f(r * 0.62)} 0 1 ${flip ? 0 : 1} ${f(-s * 1.2 * r)} 0 a${f(r * 0.3)} ${f(r * 0.3)} 0 1 ${flip ? 0 : 1} ${f(s * 0.55 * r)} 0`;
  return <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />;
}

/** Bintang kilau kecil 4-ujung untuk lapisan Mekar. */
export function Spark({ x, y, r = 2.6, fill, opacity = 0.85 }: { x: number; y: number; r?: number; fill: string; opacity?: number }) {
  const c = f(r * 0.28);
  const d = `M${f(x)} ${f(y - r)} Q${f(x + c)} ${f(y - c)} ${f(x + r)} ${f(y)} Q${f(x + c)} ${f(y + c)} ${f(x)} ${f(y + r)} Q${f(x - c)} ${f(y + c)} ${f(x - r)} ${f(y)} Q${f(x - c)} ${f(y - c)} ${f(x)} ${f(y - r)}Z`;
  return <path d={d} fill={fill} opacity={opacity} />;
}

/** Lengan karakter yang menyesuaikan bentuk botani. Digambar relatif ke pangkal bahu (0,0). */
export function PlantArm({
  side,
  arm,
  defaultColor,
  defaultShade,
  c,
  resting,
  locked,
  wave,
}: {
  side: "left" | "right";
  arm: ArmSpec;
  defaultColor: string;
  defaultShade?: string;
  c: PlantColors;
  resting?: boolean;
  locked?: boolean;
  wave?: boolean;
}) {
  const dir = side === "right" ? 1 : -1;
  const col = arm.color ?? defaultColor;
  const sh = arm.shade ?? defaultShade ?? c.gd;
  const style = arm.style ?? "stem";

  let content: ReactElement;

  if (style === "cactus") {
    const w = arm.w ?? 7.4;
    const reach = (arm.len ?? 15) * 0.78;
    const lift = resting ? -reach * 0.35 : reach * 0.88;
    const elbowY = resting ? 3.5 : 0.8;
    const d = `M0 0 Q${f(dir * reach * 0.65)} ${f(elbowY)} ${f(dir * reach)} ${f(elbowY - lift * 0.35)} L${f(dir * reach)} ${f(elbowY - lift)}`;
    content = (
      <g>
        {!locked && <path d={d} stroke={sh} strokeWidth={f(w + 0.9)} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />}
        <path d={d} stroke={col} strokeWidth={f(w)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {!locked && (
          <>
            <path
              d={`M${f(dir * (reach * 0.32))} ${f(elbowY - 0.1)} Q${f(dir * (reach - 0.4))} ${f(elbowY - 0.2)} ${f(dir * reach)} ${f(elbowY - lift * 0.82)}`}
              stroke={c.gd}
              strokeWidth={0.75}
              fill="none"
              opacity={0.4}
              strokeLinecap="round"
            />
            <circle cx={f(dir * (reach + w * 0.46))} cy={f(elbowY - lift * 0.52)} r={0.55} fill={c.cr} />
            <circle cx={f(dir * reach)} cy={f(elbowY - lift - w * 0.48)} r={0.55} fill={c.cr} />
          </>
        )}
      </g>
    );
  } else {
    const baseLen = arm.len ?? (style === "chubby" ? 10.5 : 15);
    const len = resting ? baseLen * 0.95 : baseLen;
    const w = arm.w ?? (style === "chubby" ? 6.4 : style === "leaf" ? 4.4 : style === "twig" ? 3.1 : 3.6);
    const angle = resting ? Math.max((arm.angle ?? 16) + 34, 52) : (arm.angle ?? 16);
    const curve = resting ? 2.4 : (arm.curve ?? 4);
    const rad = (angle * Math.PI) / 180;
    const rx = Math.cos(rad) * len;
    const ry = Math.sin(rad) * len;
    const rcx = rx * 0.54 + Math.abs(Math.sin(rad)) * 2.2;
    const rcy = ry * 0.38 + curve * Math.cos(rad);
    const ex = dir * rx;
    const ey = ry;
    const cx = dir * rcx;
    const cy = rcy;
    const d = `M0 0 Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;
    const tipAngle = (Math.atan2(ex - cx, -(ey - cy)) * 180) / Math.PI;
    const [mx, my] = quad([0, 0], [cx, cy], [ex, ey], 0.52);
    const midAngle = quadAngle([0, 0], [cx, cy], [ex, ey], 0.52);

    content = (
      <g>
        {!locked && <path d={d} stroke={sh} strokeWidth={f(w + 0.8)} fill="none" strokeLinecap="round" opacity={0.32} />}
        <path d={d} stroke={col} strokeWidth={f(w)} fill="none" strokeLinecap="round" />
        {style === "stem" && <circle cx={f(ex)} cy={f(ey)} r={f(w * 0.6)} fill={col} />}
        {style === "leaf" && <Leaf x={ex} y={ey} len={6.8} w={3.6} rot={tipAngle} fill={col} />}
        {style === "vine" && <Heart x={ex} y={ey} s={6.8} rot={tipAngle} fill={c.gl} vein={c.a} stroke={c.gd} strokeWidth={0.5} />}
        {style === "curl" && (
          <g transform={`translate(${f(ex)} ${f(ey)}) rotate(${f(tipAngle - 90 * dir)})`}>
            <Fiddlehead x={0} y={0} r={2.3} color={col} w={1.65} flip={side === "left"} />
          </g>
        )}
        {style === "twig" && (
          <g>
            <circle cx={f(ex)} cy={f(ey)} r={f(w * 0.56)} fill={col} />
            <Leaf x={mx} y={my} len={4.8} w={1.9} rot={midAngle - 46} fill={c.g} />
            <Leaf x={mx} y={my} len={4.4} w={1.8} rot={midAngle + 46} fill={c.gl} />
          </g>
        )}
        {style === "joint" && !locked && (
          <g transform={`translate(${f(mx)} ${f(my)}) rotate(${f(midAngle)})`}>
            <line x1={f(-w * 0.56)} y1={0} x2={f(w * 0.56)} y2={0} stroke={c.gd} strokeWidth={1.15} strokeLinecap="round" />
          </g>
        )}
        {style === "chubby" && <circle cx={f(ex)} cy={f(ey)} r={f(w * 0.52)} fill={col} />}
      </g>
    );
  }

  return (
    <g transform={`translate(${f(arm.x)} ${f(arm.y)})`}>
      <g className={wave && !locked && !resting ? "plant-arm-wave" : undefined}>{content}</g>
    </g>
  );
}

/** Sepasang kaki karakter yang selalu menapak rapi di GROUND_Y. */
export function PlantLegs({
  legs,
  defaultColor,
  defaultShade,
  c,
  locked,
}: {
  legs: LegSpec;
  defaultColor: string;
  defaultShade?: string;
  c: PlantColors;
  locked?: boolean;
}) {
  const style = legs.style ?? "stem";
  const col = legs.color ?? defaultColor;
  const shoe = legs.shoe ?? defaultShade ?? col;
  const w = legs.w ?? (style === "stubby" ? 5.2 : style === "twig" ? 3.2 : 3.9);
  const footRx = style === "stubby" ? 4.9 : style === "leaf" ? 4.7 : style === "twig" ? 3.8 : 4.3;
  const footRy = style === "stubby" ? 2.6 : style === "twig" ? 2.0 : 2.3;
  const footY = GROUND_Y - footRy;
  const topY = legs.y - 4;
  const h = Math.max(4, footY - topY + 0.8);
  const midY = legs.y + (footY - legs.y) * 0.46;

  return (
    <g>
      {[
        { x: legs.lx, dir: -1 as const },
        { x: legs.rx, dir: 1 as const },
      ].map(({ x, dir }) => {
        const toeShift = legs.pigeon ? -dir * 0.45 : dir * 1.15;
        const toeRot = legs.pigeon ? -dir * 8 : dir * 6;
        return (
          <g key={dir}>
            {!locked && (
              <rect
                x={f(x - w / 2 - 0.3)}
                y={f(topY)}
                width={f(w + 0.6)}
                height={f(h)}
                rx={f(w / 2)}
                fill={defaultShade ?? c.gd}
                opacity={0.22}
              />
            )}
            <rect x={f(x - w / 2)} y={f(topY)} width={f(w)} height={f(h)} rx={f(w / 2)} fill={col} />
            {style === "joint" && !locked && h > 9 && (
              <line x1={f(x - w * 0.56)} y1={f(midY)} x2={f(x + w * 0.56)} y2={f(midY)} stroke={c.gd} strokeWidth={1.1} strokeLinecap="round" />
            )}
            {style === "leaf" ? (
              <Leaf x={x - dir * 0.6} y={footY + 1.5} len={footRx * 2.1} w={footRy * 1.4} rot={dir * 86} fill={shoe} />
            ) : (
              <ellipse
                cx={f(x + toeShift)}
                cy={f(footY)}
                rx={f(footRx)}
                ry={f(footRy)}
                fill={shoe}
                transform={`rotate(${toeRot} ${f(x + toeShift)} ${f(footY)})`}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Wajah lembut karakter langsung pada tubuh tanaman. */
export function PlantFace({ face, resting }: { face: FaceSpec; resting?: boolean }) {
  const s = face.s ?? 1;
  const sp = face.spread ?? 5.9;
  const mood = face.mood ?? "calm";
  const blush = face.blush ?? "#E69B92";

  if (resting) {
    return (
      <g transform={`translate(${f(face.x)} ${f(face.y)}) scale(${f(s)})`} stroke={INK} strokeWidth={1.55} fill="none" strokeLinecap="round">
        <path d={`M${f(-sp - 2.3)} -0.3 Q${f(-sp)} 1.9 ${f(-sp + 2.3)} -0.3`} />
        <path d={`M${f(sp - 2.3)} -0.3 Q${f(sp)} 1.9 ${f(sp + 2.3)} -0.3`} />
        <path d="M-2.2 4.6 Q0 6.1 2.2 4.6" strokeWidth={1.35} />
      </g>
    );
  }

  const eyeR = mood === "shy" ? 2.4 : mood === "bright" ? 2.35 : 2.2;
  const shineR = mood === "bright" ? 0.78 : mood === "shy" ? 0.8 : 0.62;
  const blushOp = mood === "shy" ? 0.72 : 0.55;
  const blushRx = mood === "shy" ? 3.0 : 2.6;
  const mouth =
    mood === "bright"
      ? "M-3.5 3.6 Q0 7.3 3.5 3.6"
      : mood === "shy"
        ? "M-1.9 4.4 Q0 5.9 1.9 4.4"
        : mood === "steady"
          ? "M-2.8 4.4 Q0 6.1 2.8 4.4"
          : "M-2.9 4.1 Q0 6.6 2.9 4.1";

  return (
    <g transform={`translate(${f(face.x)} ${f(face.y)}) scale(${f(s)})`}>
      <ellipse cx={f(-sp - 3.7)} cy={3.5} rx={f(blushRx)} ry={1.5} fill={blush} opacity={blushOp} />
      <ellipse cx={f(sp + 3.7)} cy={3.5} rx={f(blushRx)} ry={1.5} fill={blush} opacity={blushOp} />
      <g className="plant-eyes">
        <circle cx={f(-sp)} cy={0} r={f(eyeR)} fill={INK} />
        <circle cx={f(sp)} cy={0} r={f(eyeR)} fill={INK} />
        <circle cx={f(-sp - 0.65)} cy={-0.75} r={f(shineR)} fill="#FFFDF7" opacity={0.9} />
        <circle cx={f(sp - 0.65)} cy={-0.75} r={f(shineR)} fill="#FFFDF7" opacity={0.9} />
      </g>
      <path d={mouth} stroke={INK} strokeWidth={1.65} fill="none" strokeLinecap="round" />
    </g>
  );
}

/** Tahap 1 (Biji) — biji hidup mungil tanpa pot, sama untuk semua jenis. */
export function Seed({ c }: { c: PlantColors }) {
  return (
    <g>
      {/* ujung tunas mungil */}
      <path d="M50 67 C48 61 52 59 53 63 C54 60 56 62 52 67Z" fill={c.gl} />
      {/* tubuh biji bulat-tetes */}
      <path d="M50 64 C62 66 70 78 69 91 C68 102 60 107 50 107 C40 107 32 102 31 91 C30 78 38 66 50 64Z" fill={c.br} />
      {/* bayangan & kilau hangat */}
      <path d="M50 64 C62 66 70 78 69 91 C68 102 60 107 50 107 C58 103 62 94 61 83 C60 73 56 67 50 64Z" fill={c.gd} opacity={0.14} />
      <ellipse cx={41} cy={78} rx={3.6} ry={6.4} fill={c.cr} opacity={0.42} transform="rotate(-18 41 78)" />
      <circle cx={43.5} cy={71} r={1.3} fill={c.cr} opacity={0.5} />
    </g>
  );
}

export const seedRig = (c: PlantColors): StageRig => ({
  shadowRx: 17,
  limb: c.br,
  limbShade: c.gd,
  leftArm: { x: 33, y: 90, len: 10.5, angle: 26, curve: 3, style: "chubby" },
  rightArm: { x: 67, y: 90, len: 10.5, angle: 16, curve: 3, style: "chubby" },
  legs: { lx: 43, rx: 57, y: 104, w: 4.8, style: "stubby", shoe: c.br },
  face: { x: 50, y: 89, s: 0.95, spread: 5.4, mood: "warm", blush: "#E5A092" },
  dew: [
    [60, 74],
    [39, 82],
  ],
});

/** Tahap 2 (Kecambah) — kecambah bulat berdaun kembar tanpa pot, sama untuk semua jenis. */
export function Sprout({ c }: { c: PlantColors }) {
  return (
    <g>
      <Stem d="M50 70 Q49.5 60 50 53" color={c.gd} w={2.6} />
      <Leaf x={50} y={55} len={20} w={9.5} rot={-56} fill={c.g} vein={c.gd} />
      <Leaf x={50} y={55} len={18.5} w={8.8} rot={54} fill={c.gl} vein={c.gd} />
      {/* tubuh kecambah krem-hijau lembut */}
      <path d="M50 67 C61 67 68 76 68 88 C68 99 61 105 50 105 C39 105 32 99 32 88 C32 76 39 67 50 67Z" fill={c.cr} stroke={c.ln} strokeWidth={0.7} />
      {/* kulit biji kecil di bagian bawah seperti celana mungil */}
      <path d="M33 93 C36 98 42 100 50 100 C58 100 64 98 67 93 C66 101 59 106 50 106 C41 106 34 101 33 93Z" fill={c.br} />
      <ellipse cx={41} cy={77} rx={2.8} ry={4.6} fill={c.w} opacity={0.7} transform="rotate(-14 41 77)" />
    </g>
  );
}

export const sproutRig = (c: PlantColors): StageRig => ({
  shadowRx: 18,
  limb: c.gd,
  limbShade: c.br,
  leftArm: { x: 34, y: 86, len: 12, angle: 22, curve: 3.5, style: "stem" },
  rightArm: { x: 66, y: 86, len: 12, angle: -12, curve: 3.5, style: "stem" },
  legs: { lx: 43, rx: 57, y: 103, w: 4.5, style: "stubby", color: c.br },
  face: { x: 50, y: 85, s: 0.96, spread: 5.5, mood: "warm" },
  dew: [
    [39, 49],
    [62, 48],
  ],
});
