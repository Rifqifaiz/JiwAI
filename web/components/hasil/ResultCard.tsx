import type { Ref } from "react";
import { dimensions, plantMap } from "@/data/plants";
import { salingMelengkapi, temanSeirama } from "@/lib/quiz/score";
import { mix, tint } from "@/lib/color";
import { STAGE_NAMES, stageLabel, type Stage } from "@/lib/growth";
import type { Plant, QuizResult } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { PlantAvatar } from "@/components/plants/PlantAvatar";

/**
 * Kartu hasil 9:16 bergaya label herbarium. Dirender ke PNG 1080×1920 oleh lib/share.ts.
 * Susunan satu kolom: jendela rumah kaca → nama → batang kekuatan → catatan → tetangga kebun.
 * Hasil kuis: tanaman tahap 4 sebagai "potensimu". Kebunku: tahap pengguna saat ini.
 */
export function ResultCard({
  plant: c,
  result,
  userStage = 1,
  avatarStage = 4,
  resting,
  id = "kartu-hasil",
  ref,
}: {
  plant: Plant;
  result: QuizResult;
  /** Tahap pengguna untuk label di bawah nama. */
  userStage?: Stage;
  /** Tahap ilustrasi. 4 = potensi (default di halaman hasil). */
  avatarStage?: Stage;
  resting?: boolean;
  id?: string;
  ref?: Ref<HTMLElement>;
}) {
  const potensi = avatarStage === 4 && userStage < 4;
  const a = c.aksen;
  const deep = mix(a, "#283618", 0.6);
  const bar = mix(a, "#283618", 0.38);
  const paper = mix(a, "#F9F6F2", 0.86);
  const neighbors = [
    ...temanSeirama(c.code).map((k) => ({ k, rel: "Seirama" })),
    ...salingMelengkapi(c.code).map((k) => ({ k, rel: "Melengkapi" })),
  ];

  return (
    <article
      ref={ref}
      id={id}
      aria-label={`Kartu Gaya Menolong: ${c.nama}, ${stageLabel(userStage)}`}
      className="paper-noise relative flex aspect-[9/16] w-full flex-col overflow-hidden rounded-card-lg px-4 pb-3 pt-3.5 shadow-lift"
      style={{ background: paper }}
    >
      {/* bingkai garis tipis ala label herbarium */}
      <div aria-hidden className="pointer-events-none absolute inset-2 rounded-[22px] border" style={{ borderColor: tint(deep, 0.55) }} />

      {/* kepala: logo + kode sebagai label tanam */}
      <div className="relative flex items-center justify-between px-1">
        <Logo size="sm" />
        <span className="rounded-full border px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.18em] text-ink" style={{ borderColor: tint(deep, 0.4) }}>
          {c.code}
        </span>
      </div>

      {/* jendela rumah kaca */}
      <div className="relative mx-auto mt-1.5 w-[58%]">
        <div
          className="relative flex h-[136px] items-end justify-center overflow-hidden rounded-t-[999px] rounded-b-[18px]"
          style={{ background: `linear-gradient(180deg, ${tint(a, 0.75)} 0%, ${mix(a, "#A3B18A", 0.45)} 100%)` }}
        >
          {/* rangka kaca */}
          <div aria-hidden className="absolute inset-x-0 top-[44%] h-px bg-white/45" />
          <div aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-white/45" />
          <PlantAvatar code={c.code} stage={avatarStage} resting={resting} size="md" className="relative -mb-1 origin-bottom scale-[1.28]" />
        </div>
        <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-semibold text-paper">
          {potensi ? `Potensi: ${STAGE_NAMES[4]}` : STAGE_NAMES[Math.max(1, userStage) as 1]}
        </span>
      </div>

      {/* nama */}
      <div className="relative mt-3.5 text-center">
        <p className="text-[11px] text-ink/70">Kamu tumbuh sebagai</p>
        <h2 className="text-[25px] font-bold leading-[1.05] tracking-[-0.03em] text-ink">{c.nama}</h2>
        <p className="mt-0.5 text-[12px] font-medium" style={{ color: deep }}>
          {c.julukan}
        </p>
        <p className="mt-1 text-[10.5px] text-ink/75">
          {c.hashtag.join("  ·  ")}
        </p>
      </div>

      {/* batang kekuatan */}
      <div className="relative mt-2 border-t border-dashed pt-2" style={{ borderColor: tint(deep, 0.5) }}>
        <div className="mb-1 flex items-baseline justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/80">Kekuatanmu</p>
          <p className="text-[11px] text-ink/80">
            Baterai Empati <span className="font-bold text-ink">{result.bateraiEmpati}%</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          {dimensions.map((d) => (
            <div key={d.key}>
              <div className="flex justify-between text-[9.5px] leading-tight text-ink/80">
                <span>{d.label}</span>
                <span className="font-semibold">{result.radar[d.key]}</span>
              </div>
              <div className="mt-0.5 h-[5px] rounded-full bg-white/70">
                <div className="h-full rounded-full" style={{ width: `${result.radar[d.key]}%`, background: bar }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* catatan herbarium */}
      <dl className="relative mt-2 flex flex-col border-t border-dashed text-[10.5px] leading-snug" style={{ borderColor: tint(deep, 0.5) }}>
        {(
          [
            ["Gaya", c.gaya],
            ["Blind spot", c.blindSpot],
            ["Rawat", c.caraMerawat],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="grid grid-cols-[58px_1fr] gap-2 border-b border-dashed py-[5px]" style={{ borderColor: tint(deep, 0.5) }}>
            <dt className="font-semibold text-ink/75">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      {/* tetangga kebun */}
      <div className="relative mt-auto pt-1.5">
        <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink/75">Tetangga kebunmu</p>
        <div className="mt-0.5 flex justify-between">
          {neighbors.map(({ k, rel }) => (
            <div key={k} className="flex w-1/4 flex-col items-center">
              <PlantAvatar code={k} size="xs" />
              <span className="text-[9.5px] font-medium leading-tight text-ink">{plantMap[k].nama}</span>
              <span className="text-[8.5px] leading-tight text-ink/65">{rel}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="relative mt-1.5 text-center text-[9px] text-ink/65">
        Kartu Gaya Menolong JiwAI · bukan tes kepribadian atau diagnosis
      </p>
    </article>
  );
}
