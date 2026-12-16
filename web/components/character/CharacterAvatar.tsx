import { Lock } from "lucide-react";
import { getCharacter } from "@/data/characters";
import { mix, shade, tint } from "@/lib/color";
import { cn } from "@/lib/cn";
import type { CharacterCode } from "@/lib/types";
import { shapes, type Palette } from "./shapes";

const SIZES = { xs: 36, sm: 48, md: 76, lg: 148 } as const;
const SILHOUETTE = "#A3B18A";

/**
 * Ilustrasi karakter (placeholder SVG). Ganti bentuk di ./shapes.tsx
 * atau ganti komponen ini dengan <Image> final tanpa mengubah layout.
 */
export function CharacterAvatar({
  code,
  size = "md",
  locked,
  className,
  title,
  px,
}: {
  code: CharacterCode | string;
  size?: keyof typeof SIZES;
  locked?: boolean;
  className?: string;
  title?: string;
  /** Lebar khusus (px), mis. untuk gambar Open Graph. */
  px?: number;
}) {
  const c = getCharacter(code);
  const def = shapes[(c?.code ?? "R-T-H-G") as CharacterCode];
  const w = px ?? SIZES[size];
  const accent = c?.aksen ?? SILHOUETTE;

  const p: Palette = locked
    ? { f: SILHOUETTE, d: SILHOUETTE, l: SILHOUETTE, w: SILHOUETTE }
    : { f: accent, d: shade(accent, 0.35), l: tint(accent, 0.55), w: mix(accent, "#F6E7BE", 0.6) };

  const label = title ?? (locked ? "Karakter terkunci" : c?.nama);
  const { x, y } = def.face;

  return (
    <span className={cn("relative inline-block shrink-0", className)} style={{ width: w, height: w * 1.2 }}>
      <svg viewBox="0 0 100 120" width={w} height={w * 1.2} role="img" aria-label={label}>
        <g opacity={locked ? 0.5 : 1}>
          {/* kaki putih pendek */}
          <rect x="35" y="100" width="11" height="14" rx="5.5" fill={locked ? SILHOUETTE : "#FFFFFF"} />
          <rect x="54" y="100" width="11" height="14" rx="5.5" fill={locked ? SILHOUETTE : "#FFFFFF"} />
          {def.body(p)}
          {!locked && (
            <g>
              <circle cx={x - 7} cy={y} r="2.6" fill="#283618" />
              <circle cx={x + 7} cy={y} r="2.6" fill="#283618" />
              <path
                d={`M${x - 4} ${y + 5.5} Q${x} ${y + 9} ${x + 4} ${y + 5.5}`}
                stroke="#283618"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      </svg>
      {locked && size !== "xs" && (
        <Lock
          size={size === "lg" ? 22 : 13}
          strokeWidth={1.5}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-ink/60"
          aria-hidden
        />
      )}
    </span>
  );
}
