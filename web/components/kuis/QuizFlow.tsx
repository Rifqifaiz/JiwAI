"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { Button, ProgressBar } from "@/components/ui";
import { getPlant } from "@/data/plants";
import { now } from "@/lib/clock";
import { recordQuiz, useGarden } from "@/lib/garden";
import { canRequiz, requizOpensAt } from "@/lib/growth";
import { useLang } from "@/lib/i18n";
import { localizePlant, localizeQuestions } from "@/lib/i18n/enData";
import { computeResult, encodeRadar, optionIndex, resultHref, shuffle } from "@/lib/quiz/score";
import { fadeSlide, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

type Phase = "intro" | "question" | "loading";

/**
 * Alur kuis SJT 8 pertanyaan. Semua skor dihitung di browser (lib/quiz/score.ts).
 */
export function QuizFlow() {
  const router = useRouter();
  const { lang, isEn } = useLang();
  const { garden } = useGarden();
  const qs = useMemo(() => localizeQuestions(lang), [lang]);
  const rawMine = garden?.plantCode ? getPlant(garden.plantCode) : undefined;
  const mine = rawMine ? localizePlant(rawMine, lang) : undefined;
  const requizOpen = garden ? canRequiz(garden, now()) : true;
  const opensAt = garden ? requizOpensAt(garden) : null;
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  // urutan id pilihan diacak sekali saat kuis dimulai; teks mengikuti bahasa aktif
  const [orderIds, setOrderIds] = useState<string[][]>(() => qs.map((x) => x.pilihan.map((o) => o.id)));
  const [href, setHref] = useState<string | null>(null);

  const q = qs[index];
  const total = qs.length;

  function start() {
    setOrderIds(qs.map((x) => shuffle(x.pilihan.map((o) => o.id))));
    setPhase("question");
  }

  function choose(optionId: string) {
    const next = { ...answers, [q.id]: optionId };
    setAnswers(next);
    window.setTimeout(() => {
      if (index < total - 1) setIndex((i) => i + 1);
      else {
        const result = computeResult(qs.map((x) => optionIndex(next[x.id])));
        recordQuiz(result.code, encodeRadar(result.radar));
        setHref(resultHref(result));
        setPhase("loading");
      }
    }, 320);
  }

  useEffect(() => {
    if (phase !== "loading" || !href) return;
    const t = window.setTimeout(() => router.push(href), 1800);
    return () => window.clearTimeout(t);
  }, [phase, href, router]);

  function back() {
    if (phase === "loading") return setPhase("question");
    if (phase === "question" && index > 0) return setIndex((i) => i - 1);
    if (phase === "question") return setPhase("intro");
    router.push("/beranda");
  }

  const orderedOptions = orderIds[index]
    .map((id) => q.pilihan.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader onBack={back} />

      <AnimatePresence mode="wait">
        {phase === "intro" && (
          <motion.section
            key="intro"
            variants={fadeUp}
            initial="hidden"
            animate="show"
            exit="exit"
            className="flex flex-1 flex-col px-6 pb-10"
          >
            <div className="flex flex-1 flex-col justify-center">
              <div className="mb-8 flex -space-x-3">
                {["R-T-H-G", "L-S-H-U", "R-S-J-U", "L-T-J-G"].map((c) => (
                  <PlantAvatar key={c} code={c} size="sm" />
                ))}
              </div>
              <h1 className="text-display text-ink">{isEn ? "Helping Style Card" : "Kartu Gaya Menolong"}</h1>
              <p className="mt-4 text-body text-ink/75">
                {isEn
                  ? "8 short situational questions · not a personality test or clinical diagnosis"
                  : "8 pertanyaan singkat · bukan tes kepribadian atau diagnosis"}
              </p>
              {mine && (
                <p role="note" className="mt-5 rounded-card bg-white/55 px-4 py-3 text-[14px] leading-snug text-ink/85">
                  {requizOpen
                    ? isEn
                      ? `Retake is open. If your plant type changes from ${mine.nama}, your stage and practice leaves carry over.`
                      : `Kuis ulang terbuka. Kalau jenismu berubah dari ${mine.nama}, tahap dan daun latihanmu ikut pindah ke tanaman baru.`
                    : (garden?.stage ?? 0) >= 4 && opensAt
                      ? isEn
                        ? `Retakes are available once every 30 days. Next retake for ${mine.nama} opens on ${opensAt.toLocaleDateString("en-US", { month: "long", day: "numeric" })}. This run won't change your garden.`
                        : `Kuis ulang maksimal sekali tiap 30 hari. Kuis berikutnya untuk ${mine.nama} terbuka pada ${opensAt.toLocaleDateString("id-ID", { day: "numeric", month: "long" })}. Hasil kali ini tidak mengubah kebunmu.`
                      : isEn
                        ? `You already planted ${mine.nama}. Retakes unlock at the Young Plant stage. This run won't change your garden.`
                        : `Kamu sudah menanam ${mine.nama}. Kuis ulang terbuka mulai tahap Tanaman Muda. Hasil kali ini tidak mengubah kebunmu.`}
                </p>
              )}
            </div>
            <Button size="lg" block onClick={start}>
              {isEn ? "Start" : "Mulai"}
            </Button>
          </motion.section>
        )}

        {phase === "question" && (
          <motion.section
            key="question"
            initial="hidden"
            animate="show"
            exit="exit"
            variants={fadeUp}
            className="flex flex-1 flex-col px-6 pb-10"
          >
            <div className="flex items-center gap-3 pt-2">
              <ProgressBar value={index + 1} max={total} label={isEn ? "Quiz progress" : "Progres kuis"} />
              <span className="shrink-0 text-label tabular-nums text-ink/70">
                {index + 1}/{total}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={q.id}
                variants={fadeSlide}
                initial="hidden"
                animate="show"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <h1 className="mt-10 text-[24px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink">{q.teks}</h1>
                <ul className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label={isEn ? "Answer choices" : "Pilihan jawaban"}>
                  {orderedOptions.map((o) => {
                    const selected = answers[q.id] === o.id;
                    return (
                      <li key={o.id}>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => choose(o.id)}
                          className={cn(
                            "flex min-h-14 w-full items-center gap-3 rounded-card px-5 py-4 text-left text-body shadow-soft transition-colors duration-200",
                            selected ? "bg-sage/45 text-ink ring-1 ring-sage" : "glass text-ink hover:bg-white/75"
                          )}
                        >
                          <span className="flex-1">{o.teks}</span>
                          <span
                            className={cn(
                              "grid size-6 shrink-0 place-items-center rounded-full transition-colors",
                              selected ? "bg-ink text-paper" : "border border-ink/25"
                            )}
                            aria-hidden
                          >
                            {selected && <Check size={14} strokeWidth={2} />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>
          </motion.section>
        )}

        {phase === "loading" && (
          <motion.section
            key="loading"
            variants={fadeUp}
            initial="hidden"
            animate="show"
            exit="exit"
            className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center"
          >
            <div className="relative grid place-items-center">
              <div className="animate-breathe absolute size-48 rounded-full bg-white/50" aria-hidden />
              <PlantAvatar code="R-T-H-G" stage={1} size="lg" title={isEn ? "Planting your seed" : "Biji sedang ditanam"} />
            </div>
            <h1 className="mt-10 text-title text-ink">{isEn ? "Crafting your card…" : "Menyusun kartumu…"}</h1>
            <p className="mt-2 text-body text-ink/75">{isEn ? "Just a moment, take a gentle breath." : "Sebentar, ambil napas dulu."}</p>
            {href && (
              <Button href={href} size="lg" className="mt-10 w-full">
                {isEn ? "See result" : "Lihat hasil"}
              </Button>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
