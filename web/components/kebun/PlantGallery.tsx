"use client";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { plants } from "@/data/plants";
import { cn } from "@/lib/cn";
import { useLang } from "@/lib/i18n";
import { localizePlant } from "@/lib/i18n/enData";
import type { PlantCode } from "@/lib/types";

/**
 * Kebun 16 tanaman (grid 4×4). Yang pernah ditemui tampil, sisanya siluet.
 * `current` (tanaman di halaman ini) diberi cincin sage.
 */
export function PlantGallery({ owned, current }: { owned: string[]; current?: PlantCode }) {
  const { lang } = useLang();
  return (
    <ul className="grid grid-cols-4 gap-2">
      {plants.map((raw) => {
        const p = localizePlant(raw, lang);
        const mine = owned.includes(p.code);
        const isCurrent = p.code === current;
        return (
          <li
            key={p.code}
            className={cn(
              "flex flex-col items-center gap-1 rounded-[18px] px-1 pb-2 pt-2.5",
              isCurrent ? "bg-white/80 shadow-soft ring-1 ring-sage" : mine ? "bg-white/60" : "bg-white/30"
            )}
          >
            <PlantAvatar code={p.code} size="sm" locked={!mine} />
            <span className={cn("text-center text-[10.5px] leading-tight", isCurrent ? "font-semibold text-ink" : mine ? "text-ink" : "text-ink/70")}>
              {mine ? p.nama : p.code}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
