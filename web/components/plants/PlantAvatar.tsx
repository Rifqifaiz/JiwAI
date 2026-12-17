import { Lock } from "lucide-react";
import { getPlant } from "@/data/plants";
import { STAGE_NAMES, type Stage } from "@/lib/growth";
import { shade, tint } from "@/lib/color";
import { cn } from "@/lib/cn";
import type { PlantCode } from "@/lib/types";
import { BASE_COLORS, colorOverrides, plantArt } from "./index";
import {
  GROUND_Y,
  INK,
  Leaf,
  PlantArm,
  PlantFace,
  PlantLegs,
  Seed,
  Sprout,
  round as f,
  seedRig,
  sproutRig,
  type PlantColors,
} from "./parts";

const SIZES = { xs: 36, sm: 48, md: 76, lg: 148 } as const;
const SAGE = "#A3B18A";

export interface PracticeMark {
  /** daun dari skenario blind spot (warna aksen lebih terang) */
  blind: boolean;
}

/**
 * Karakter tanaman hidup tanpa pot — setiap jenis tampil langsung dengan siluet,
 * wajah, serta tangan dan kaki yang menyesuaikan karakter botaninya.
 * Tanpa hook: aman untuk server, kartu PNG, dan Open Graph.
 */
export function PlantAvatar({
  code,
  stage = 4,
  resting,
  locked,
  size = "md",
  px,
  practice,
  className,
  title,
}: {
  code: PlantCode | string;
  stage?: Stage;
  resting?: boolean;
  locked?: boolean;
  size?: keyof typeof SIZES;
  /** Lebar khusus (px), mis. untuk Open Graph. */
  px?: number;
  /** Daun latihan (maks. 12) yang tumbuh melengkung di alas tanah. */
  practice?: PracticeMark[];
  className?: string;
  title?: string;
}) {
  const p = getPlant(code);
  const plantCode = (p?.code ?? "R-T-H-G") as PlantCode;
  const art = plantArt[plantCode];
  const w = px ?? SIZES[size];
  const st = Math.max(1, stage) as Exclude<Stage, 0>;
  const accent = p?.aksen ?? SAGE;

  const colors: PlantColors = locked
    ? (Object.fromEntries(Object.keys({ a: 1, ad: 1, al: 1, ...BASE_COLORS }).map((k) => [k, SAGE])) as unknown as PlantColors)
    : { a: accent, ad: shade(accent, 0.2), al: tint(accent, 0.45), ...BASE_COLORS, ...colorOverrides[plantCode] };

  const label = title ?? (locked ? "Tanaman belum ditemui" : `${p?.nama ?? "Tanaman"} · ${STAGE_NAMES[st]}${resting ? " (istirahat)" : ""}`);

  const rig = st === 1 ? seedRig(colors) : st === 2 ? sproutRig(colors) : art.rig(st, colors);
  const swayX = rig.sway?.x ?? 50;
  const swayY = rig.sway?.y ?? rig.legs.y;

  const plant =
    st === 1 ? (
      <Seed c={colors} />
    ) : st === 2 ? (
      <Sprout c={colors} />
    ) : st === 3 ? (
      art.tunas(colors)
    ) : (
      <g>
        {st === 5 && art.bungaBack?.(colors)}
        {art.muda(colors)}
        {st === 5 && art.bunga(colors)}
      </g>
    );

  const marks = (practice ?? []).slice(0, 12);
  const leftArm = (
    <PlantArm side="left" arm={rig.leftArm} defaultColor={rig.limb} defaultShade={rig.limbShade} c={colors} resting={resting} locked={locked} />
  );
  const rightArm = (
    <PlantArm
      side="right"
      arm={rig.rightArm}
      defaultColor={rig.limb}
      defaultShade={rig.limbShade}
      c={colors}
      resting={resting}
      locked={locked}
      wave
    />
  );

  return (
    <span data-plant="" className={cn("relative inline-block shrink-0", className)} style={{ width: w, height: w * 1.24 }}>
      <svg viewBox="0 0 100 124" width={w} height={w * 1.24} role="img" aria-label={label}>
        <g opacity={locked ? 0.48 : 1}>
          {/* bayangan tanah lembut */}
          <ellipse cx={50} cy={GROUND_Y + 1.2} rx={rig.shadowRx} ry={2.7} fill={INK} opacity={locked ? 0 : 0.09} />

          {/* rangkai daun latihan melengkung lembut di sekeliling alas kaki */}
          {marks.length > 0 && !locked && (
            <g>
              {marks.length > 1 && (
                <path
                  d={`M${f(50 - Math.min(36, 9 + marks.length * 2.4))} ${f(GROUND_Y - 1.2)} Q50 ${f(GROUND_Y + 3.2)} ${f(50 + Math.min(36, 9 + marks.length * 2.4))} ${f(GROUND_Y - 1.2)}`}
                  stroke={colors.gd}
                  strokeWidth={0.65}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.45}
                />
              )}
              {marks.map((m, i) => {
                const spread = marks.length === 1 ? 0 : i / (marks.length - 1) - 0.5;
                const span = Math.min(72, 18 + marks.length * 4.8);
                const x = 50 + spread * span;
                const y = GROUND_Y + 1 - spread * spread * 12;
                const rot = spread * 108 + (i % 2 ? 12 : -12);
                return (
                  <Leaf
                    key={i}
                    x={x}
                    y={y}
                    len={6.5}
                    w={2.9}
                    rot={rot}
                    fill={m.blind ? tint(accent, 0.12) : i % 2 ? colors.g : colors.gl}
                    stroke={m.blind ? colors.gd : undefined}
                    strokeWidth={0.5}
                  />
                );
              })}
            </g>
          )}

          {/* kaki menapak tetap di tanah */}
          <PlantLegs legs={rig.legs} defaultColor={rig.limb} defaultShade={rig.limbShade} c={colors} locked={locked} />

          {/* tubuh, tangan, dan wajah ikut miring saat istirahat & bergoyang pelan */}
          <g transform={resting ? `translate(${f(swayX)} ${f(swayY)}) rotate(5.5) scale(1 0.96) translate(${f(-swayX)} ${f(-swayY)})` : undefined}>
            <g transform={`translate(${f(swayX)} ${f(swayY)})`}>
              <g className={locked || resting ? undefined : "plant-sway"}>
                <g transform={`translate(${f(-swayX)} ${f(-swayY)})`}>
                  {!rig.leftArm.front && leftArm}
                  {!rig.rightArm.front && rightArm}
                  {plant}
                  {rig.leftArm.front && leftArm}
                  {rig.rightArm.front && rightArm}
                  {!locked && <PlantFace face={rig.face} resting={resting} />}
                  {resting &&
                    !locked &&
                    rig.dew.map(([x, y]) => (
                      <g key={`${x}${y}`}>
                        <path
                          d={`M${x} ${y - 3.2} Q${x + 2.2} ${y} ${x} ${y + 1.5} Q${x - 2.2} ${y} ${x} ${y - 3.2}Z`}
                          fill="#E3EEF2"
                          stroke="#9CB9C4"
                          strokeWidth={0.55}
                        />
                        <circle cx={x - 0.55} cy={y - 0.35} r={0.5} fill="#FFFFFF" />
                      </g>
                    ))}
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
      {locked && (
        <span className="absolute inset-0 grid place-items-center" aria-hidden>
          <Lock size={Math.max(12, w * 0.22)} strokeWidth={1.5} className="text-ink/60" />
        </span>
      )}
    </span>
  );
}
