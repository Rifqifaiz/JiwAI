import { Lock } from "lucide-react";
import { getPlant } from "@/data/plants";
import { STAGE_NAMES, type Stage } from "@/lib/growth";
import { mix, shade, tint } from "@/lib/color";
import { cn } from "@/lib/cn";
import type { PlantCode } from "@/lib/types";
import { BASE_COLORS, colorOverrides, plantArt } from "./index";
import { Leaf, Seed, Sprout, type PlantColors } from "./parts";

const SIZES = { xs: 36, sm: 48, md: 76, lg: 148 } as const;
const SAGE = "#A3B18A";
const POT = "#EFE6D8";
const POT_RIM = "#E6DBCA";
const LIMB_LINE = "#D8CBB6";
const SOIL = "#8E7B66";
const INK = "#283618";

export interface PracticeMark {
  /** daun dari skenario blind spot (warna aksen lebih terang) */
  blind: boolean;
}

/**
 * Tanaman dalam pot keramik berwajah. Tanpa hook: aman untuk server, kartu PNG, dan Open Graph.
 * stage 1–2 sama untuk semua jenis; 3 = tunas, 4 = tanaman muda, 5 = tanaman muda + lapisan bunga.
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
  /** Daun latihan (maks. 12) yang dililitkan di bibir pot. */
  practice?: PracticeMark[];
  className?: string;
  title?: string;
}) {
  const p = getPlant(code);
  const plantCode = (p?.code ?? "R-T-H-G") as PlantCode;
  const art = plantArt[plantCode];
  const w = px ?? SIZES[size];
  const st = (Math.max(1, stage) as Exclude<Stage, 0>);
  const accent = p?.aksen ?? SAGE;

  const colors: PlantColors = locked
    ? (Object.fromEntries(Object.keys({ a: 1, ad: 1, al: 1, ...BASE_COLORS }).map((k) => [k, SAGE])) as unknown as PlantColors)
    : { a: accent, ad: shade(accent, 0.18), al: tint(accent, 0.45), ...BASE_COLORS, ...colorOverrides[plantCode] };

  const label = title ?? (locked ? "Tanaman belum ditemui" : `${p?.nama ?? "Tanaman"} · ${STAGE_NAMES[st]}${resting ? " (istirahat)" : ""}`);

  const plant =
    st === 1 ? <Seed c={colors} /> : st === 2 ? <Sprout c={colors} /> : st === 3 ? art.tunas(colors) : (
      <g>
        {art.muda(colors)}
        {st === 5 && art.bunga(colors)}
      </g>
    );

  const dew = st <= 2 ? DEW_SMALL : st === 3 ? DEW_MID : DEW_BIG;
  const marks = (practice ?? []).slice(0, 12);

  return (
    <span className={cn("relative inline-block shrink-0", className)} style={{ width: w, height: w * 1.2 }}>
      <svg viewBox="0 0 100 120" width={w} height={w * 1.2} role="img" aria-label={label}>
        <g opacity={locked ? 0.5 : 1}>
          {/* bayangan */}
          <ellipse cx={50} cy={118.4} rx={24} ry={1.6} fill={INK} opacity={locked ? 0 : 0.07} />
          {/* tanaman (di belakang bibir pot) */}
          <g transform={resting ? "translate(50 80) rotate(6) scale(1 0.95) translate(-50 -80)" : undefined}>
            <g className={locked || resting ? undefined : "plant-sway"}>{plant}</g>
          </g>
          {/* tangan & kaki mungil (di belakang pot) */}
          <g fill={locked ? SAGE : POT_RIM} stroke={locked ? "none" : LIMB_LINE} strokeWidth={0.7}>
            {resting ? (
              <>
                <path d="M27.6 95 Q22.6 99 23.4 104.6 Q24.4 106.6 26.2 105 Q26.6 100.6 29.4 98Z" />
                <path d="M72.4 95 Q77.4 99 76.6 104.6 Q75.6 106.6 73.8 105 Q73.4 100.6 70.6 98Z" />
              </>
            ) : (
              <>
                <path d="M27.4 94.6 Q21.4 93.6 18.6 98.4 Q18.2 100.8 20.6 100.6 Q23.4 97.8 28.4 99Z" />
                <path d="M72.6 94.6 Q78.6 93.6 81.4 98.4 Q81.8 100.8 79.4 100.6 Q76.6 97.8 71.6 99Z" />
              </>
            )}
            <ellipse cx={40.5} cy={116.4} rx={4.4} ry={2.6} />
            <ellipse cx={59.5} cy={116.4} rx={4.4} ry={2.6} />
          </g>
          {/* pot */}
          <path d="M24 86 L76 86 L71.2 112.6 Q70.6 116 67 116 L33 116 Q29.4 116 28.8 112.6Z" fill={locked ? SAGE : POT} />
          <path d="M66 86 L76 86 L71.2 112.6 Q70.6 116 67 116 L64 116Z" fill={INK} opacity={locked ? 0 : 0.035} />
          <rect x={20} y={79} width={60} height={9} rx={4.5} fill={locked ? SAGE : POT_RIM} />
          <ellipse cx={50} cy={80.2} rx={27} ry={2.4} fill={locked ? SAGE : SOIL} opacity={locked ? 1 : 0.85} />
          {/* daun latihan di bibir pot */}
          {marks.length > 0 && !locked && (
            <g>
              <path d={`M${50 - marks.length * 2.3} 84 Q50 85.6 ${50 + marks.length * 2.3} 84`} stroke={colors.gd} strokeWidth={0.6} fill="none" />
              {marks.map((m, i) => {
                const x = 50 - (marks.length - 1) * 2.3 + i * 4.6;
                return (
                  <g key={i}>
                    <Leaf x={x} y={84.8} len={5.2} w={2.5} rot={i % 2 ? 42 : -42} fill={m.blind ? tint(accent, 0.2) : colors.g} />
                    {m.blind && (
                      <g transform={`translate(${x} 84.8) rotate(${i % 2 ? 42 : -42})`}>
                        <path d="M0 0 C2.5 -1.56 2 -4.16 0 -5.2 C-2 -4.16 -2.5 -1.56 0 0Z" fill="none" stroke={colors.gd} strokeWidth={0.45} />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}
          {/* wajah */}
          {!locked &&
            (resting ? (
              <g stroke={INK} strokeWidth={1.4} fill="none" strokeLinecap="round">
                <path d="M41.3 99.2 Q43.5 101 45.7 99.2" />
                <path d="M54.3 99.2 Q56.5 101 58.7 99.2" />
                <path d="M47.4 104.4 Q50 106 52.6 104.4" />
              </g>
            ) : (
              <g>
                <circle cx={43.5} cy={99} r={2.2} fill={INK} />
                <circle cx={56.5} cy={99} r={2.2} fill={INK} />
                <path d="M46.6 103.6 Q50 106.8 53.4 103.6" stroke={INK} strokeWidth={1.6} fill="none" strokeLinecap="round" />
                <ellipse cx={38.4} cy={103.2} rx={2.6} ry={1.5} fill={mix(POT, "#E3A9A0", 0.55)} opacity={0.7} />
                <ellipse cx={61.6} cy={103.2} rx={2.6} ry={1.5} fill={mix(POT, "#E3A9A0", 0.55)} opacity={0.7} />
              </g>
            ))}
          {/* tetes embun saat istirahat */}
          {resting &&
            !locked &&
            dew.map(([x, y]) => (
              <g key={`${x}${y}`}>
                <path d={`M${x} ${y - 3} Q${x + 2.1} ${y} ${x} ${y + 1.4} Q${x - 2.1} ${y} ${x} ${y - 3}Z`} fill="#E3EEF2" stroke="#A9C2CC" strokeWidth={0.5} />
                <circle cx={x - 0.5} cy={y - 0.3} r={0.45} fill="#FFFFFF" />
              </g>
            ))}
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

const DEW_SMALL: [number, number][] = [
  [56, 66],
  [43, 70],
];
const DEW_MID: [number, number][] = [
  [41, 58],
  [60, 54],
];
const DEW_BIG: [number, number][] = [
  [35, 46],
  [64, 38],
  [56, 62],
];
