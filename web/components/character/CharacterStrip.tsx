import { characters } from "@/data/characters";
import { CharacterAvatar } from "./CharacterAvatar";

/** Deretan karakter mini yang bisa digeser horizontal (Beranda). */
export function CharacterStrip() {
  return (
    <div
      className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2"
      role="list"
      aria-label="16 karakter Gaya Menolong"
    >
      {characters.map((c) => (
        <div
          key={c.code}
          role="listitem"
          className="flex w-[84px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-card bg-white/45 px-2 pb-2.5 pt-3"
        >
          <CharacterAvatar code={c.code} size="sm" />
          <span className="line-clamp-2 text-center text-[11px] leading-tight text-ink/75">{c.nama}</span>
        </div>
      ))}
    </div>
  );
}
