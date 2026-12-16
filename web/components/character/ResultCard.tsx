import type { Ref } from "react";
import { characterMap } from "@/data/characters";
import { salingMelengkapi, temanSeirama } from "@/lib/quiz/score";
import { mix, shade, tint } from "@/lib/color";
import type { Character, QuizResult } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { CharacterAvatar } from "./CharacterAvatar";
import { RadarChart } from "./RadarChart";

/**
 * Kartu hasil 9:16. Dirender ke PNG 1080×1920 oleh lib/share.ts.
 */
export function ResultCard({
  character: c,
  result,
  id = "kartu-hasil",
  ref,
}: {
  character: Character;
  result: QuizResult;
  id?: string;
  ref?: Ref<HTMLElement>;
}) {
  const a = c.aksen;
  const bg = `linear-gradient(165deg, ${tint(a, 0.6)} 0%, ${mix(a, "#E6DFD3", 0.45)} 55%, ${mix(a, "#A3B18A", 0.5)} 100%)`;
  const box = "rounded-[16px] bg-white/55";

  return (
    <article
      ref={ref}
      id={id}
      aria-label={`Kartu Gaya Menolong: ${c.nama}`}
      className="paper-noise relative flex aspect-[9/16] w-full flex-col gap-[7px] overflow-hidden rounded-card-lg p-4 shadow-lift"
      style={{ background: bg }}
    >
      {/* 1. Logo */}
      <Logo size="sm" />

      {/* 2. Identitas + ilustrasi */}
      <div className="relative flex min-h-[150px] items-start">
        <div className="relative z-10 flex-1 pt-1">
          <p className="text-[12px] text-ink/75">Kamu adalah…</p>
          <h2 className="mt-0.5 text-[26px] font-bold leading-[1.05] tracking-[-0.03em] text-ink">{c.nama}</h2>
          <div className="mt-2 flex flex-col items-start gap-1">
            {c.hashtag.map((h) => (
              <span key={h} className="rounded-md bg-white/70 px-2 py-0.5 text-[11px] font-medium text-ink">
                {h}
              </span>
            ))}
          </div>
        </div>
        <div className="relative -mr-1 -mt-3 flex w-[128px] shrink-0 justify-center">
          {/* sorot cahaya lembut */}
          <div
            aria-hidden
            className="absolute -top-8 left-1/2 h-[190px] w-[150px] -translate-x-1/2"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.75), rgba(255,255,255,0) 85%)",
              clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)",
            }}
          />
          <div aria-hidden className="absolute bottom-0 left-1/2 h-4 w-24 -translate-x-1/2 rounded-[50%] bg-white/50" />
          <CharacterAvatar code={c.code} size="md" className="relative mt-6 scale-[1.45] origin-top" />
        </div>
      </div>

      {/* 3–6. Radar + kolom kanan */}
      <div className="grid grid-cols-[1.4fr_1fr] gap-[7px]">
        <div className={`${box} flex flex-col items-center px-1 pt-2`}>
          <p className="text-[12px] font-semibold text-ink">Kekuatanmu</p>
          <RadarChart scores={result.radar} color={shade(a, 0.08)} width="100%" className="-mt-1 h-auto" />
        </div>
        <div className="flex flex-col gap-[7px]">
          <div className="flex flex-1 flex-col justify-center rounded-[16px] bg-ink px-2 text-center text-paper">
            <p className="text-[12.5px] font-semibold leading-tight">{c.julukan}</p>
            <p className="mt-1 text-[11px] tracking-[0.15em] text-paper/80">{c.code}</p>
          </div>
          <div className={`${box} flex flex-1 flex-col justify-center text-center`}>
            <p className="text-[24px] font-bold leading-none tracking-[-0.03em] text-ink">{result.bateraiEmpati}%</p>
            <p className="mt-1 text-[11px] font-medium text-ink/80">Baterai Empati</p>
          </div>
          <div className={`${box} flex flex-1 flex-col justify-center px-2 text-center`}>
            <p className="text-[10.5px] text-ink/75">Benda Penenang</p>
            <p className="mt-0.5 text-[13px] font-semibold leading-tight text-ink">{c.bendaPenenang}</p>
          </div>
        </div>
      </div>

      {/* 7–8. Gaya Menolong + Blind Spot */}
      <div className={`${box} flex flex-col gap-1.5 px-3 py-2.5`}>
        <p className="text-[11.5px] leading-snug text-ink">
          <span className="font-semibold">Gaya Menolong · </span>
          {c.gaya}
        </p>
        <p className="text-[11.5px] leading-snug text-ink/85">
          <span className="font-semibold text-ink">Blind Spot · </span>
          {c.blindSpot}
        </p>
      </div>

      {/* 9. Relasi */}
      <div className="grid flex-1 grid-cols-2 gap-[7px]">
        {(
          [
            ["Teman Seirama", temanSeirama(c.code)],
            ["Saling Melengkapi", salingMelengkapi(c.code)],
          ] as const
        ).map(([judul, codes]) => (
          <div key={judul} className={`${box} flex flex-col items-center justify-center px-1 py-1.5`}>
            <p className="text-[11.5px] font-semibold text-ink">{judul}</p>
            <div className="mt-0.5 flex justify-center gap-1">
              {codes.map((k) => (
                <div key={k} className="flex w-[64px] flex-col items-center">
                  <CharacterAvatar code={k} size="sm" />
                  <span className="text-center text-[9.5px] leading-tight text-ink/80">{characterMap[k].nama}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 10. Footer */}
      <p className="text-center text-[10px] text-ink/70">
        Kartu Gaya Menolong JiwAI · bukan tes kepribadian atau diagnosis
      </p>
    </article>
  );
}
