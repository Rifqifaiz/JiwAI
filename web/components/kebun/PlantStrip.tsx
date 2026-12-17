import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { plants } from "@/data/plants";

/** Deretan tanaman mini yang bisa digeser horizontal (Beranda). */
export function PlantStrip() {
  return (
    <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2" role="list" aria-label="16 tanaman Gaya Menolong">
      {plants.map((p) => (
        <div
          key={p.code}
          role="listitem"
          className="flex w-[84px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-card bg-white/45 px-2 pb-2.5 pt-3"
        >
          <PlantAvatar code={p.code} size="sm" />
          <span className="line-clamp-2 text-center text-[11px] leading-tight text-ink/75">{p.nama}</span>
        </div>
      ))}
    </div>
  );
}
