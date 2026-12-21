"use client";
import { LayoutGrid, Rows3 } from "lucide-react";
import { useCallback, useState } from "react";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { plants } from "@/data/plants";
import { tint } from "@/lib/color";
import { useLang } from "@/lib/i18n";
import { localizePlant } from "@/lib/i18n/enData";
import { PlantDetailSheet } from "./PlantDetailSheet";

/**
 * Etalase 16 tanaman Gaya Menolong di Beranda.
 * Bisa digeser horizontal atau dibuka semua dalam grid 4×4; ketuk satu tanaman untuk melihat detailnya.
 */
export function PlantStrip() {
  const { lang, isEn } = useLang();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const onClose = useCallback(() => setActiveIndex(null), []);
  const onPrev = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i - 1 + plants.length) % plants.length)),
    []
  );
  const onNext = useCallback(
    () => setActiveIndex((i) => (i === null ? null : (i + 1) % plants.length)),
    []
  );

  const localized = plants.map((p) => localizePlant(p, lang));
  const activePlant = activeIndex === null ? null : localized[activeIndex];

  return (
    <>
      <div className="mb-3 flex items-end justify-between gap-2">
        <div>
          <h2 id="karakter" className="text-subtitle text-ink">
            {isEn ? "Which one are you?" : "Kamu yang mana?"}
          </h2>
          <p className="mt-0.5 text-label text-ink/65">
            {isEn ? "Tap a plant to meet them." : "Ketuk satu tanaman untuk kenalan."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/75 bg-white/55 px-3 text-label font-medium text-ink/80 transition-all duration-200 hover:bg-white/80 active:scale-[0.97]"
        >
          {expanded ? (
            <>
              <Rows3 size={13.5} strokeWidth={1.75} aria-hidden />
              {isEn ? "Compact" : "Ringkas"}
            </>
          ) : (
            <>
              <LayoutGrid size={13.5} strokeWidth={1.75} aria-hidden />
              {isEn ? "16 plants" : "16 tanaman"}
            </>
          )}
        </button>
      </div>

      {expanded ? (
        <ul className="grid grid-cols-4 gap-2" aria-label={isEn ? "16 Helping Style plants" : "16 tanaman Gaya Menolong"}>
          {localized.map((p, i) => (
            <li key={p.code}>
              <button
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={isEn ? `View ${p.nama}, ${p.julukan}` : `Lihat detail ${p.nama}, ${p.julukan}`}
                style={{
                  background: `linear-gradient(180deg, rgba(255,255,255,0.72) 0%, ${tint(p.aksen, 0.78)} 100%)`,
                }}
                className="flex h-full w-full flex-col items-center gap-1 rounded-[18px] border border-white/75 px-1.5 pb-2 pt-2.5 transition-all duration-200 ease-calm hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.95]"
              >
                <PlantAvatar code={p.code} size="sm" />
                <span className="line-clamp-2 text-center text-[10.5px] font-medium leading-tight text-ink">
                  {p.nama}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div
          className="no-scrollbar -mx-5 flex snap-x items-stretch gap-2.5 overflow-x-auto px-5 py-1.5"
          role="list"
          aria-label={isEn ? "16 Helping Style plants" : "16 tanaman Gaya Menolong"}
        >
          {localized.map((p, i) => (
            <div key={p.code} role="listitem" className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={isEn ? `View ${p.nama}, ${p.julukan}` : `Lihat detail ${p.nama}, ${p.julukan}`}
                style={{
                  background: `linear-gradient(180deg, rgba(255,255,255,0.72) 0%, ${tint(p.aksen, 0.78)} 100%)`,
                }}
                className="flex h-full w-[82px] flex-col items-center justify-center gap-1 rounded-[20px] border border-white/75 px-1.5 pb-2.5 pt-2.5 transition-all duration-200 ease-calm hover:-translate-y-0.5 hover:shadow-soft active:scale-[0.95]"
              >
                <PlantAvatar code={p.code} size="sm" />
                <span className="line-clamp-2 min-h-[26px] text-center text-[11px] font-medium leading-tight text-ink">
                  {p.nama}
                </span>
              </button>
            </div>
          ))}
        </div>
      )}

      <PlantDetailSheet
        plant={activePlant}
        index={activeIndex ?? 0}
        total={plants.length}
        onClose={onClose}
        onPrev={onPrev}
        onNext={onNext}
      />
    </>
  );
}
