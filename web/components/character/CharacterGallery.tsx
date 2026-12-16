import { characters } from "@/data/characters";
import { cn } from "@/lib/cn";
import type { CharacterCode } from "@/lib/types";
import { CharacterAvatar } from "./CharacterAvatar";

/**
 * Grid 4×4. Karakter yang pernah dilihat menyala, sisanya siluet terkunci.
 * `current` (karakter di halaman ini) diberi cincin sage.
 */
export function CharacterGallery({ owned, current }: { owned: string[]; current?: CharacterCode }) {
  return (
    <ul className="grid grid-cols-4 gap-2">
      {characters.map((c) => {
        const mine = owned.includes(c.code);
        const isCurrent = c.code === current;
        return (
          <li
            key={c.code}
            className={cn(
              "flex flex-col items-center gap-1 rounded-[18px] px-1 pb-2 pt-2.5",
              isCurrent ? "bg-white/80 shadow-soft ring-1 ring-sage" : mine ? "bg-white/60" : "bg-white/30"
            )}
          >
            <CharacterAvatar code={c.code} size="sm" locked={!mine} />
            <span className={cn("text-center text-[10.5px] leading-tight", isCurrent ? "font-semibold text-ink" : mine ? "text-ink" : "text-ink/70")}>
              {mine ? c.nama : c.code}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
