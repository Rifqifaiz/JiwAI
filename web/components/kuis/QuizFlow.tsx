"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { Button, ProgressBar } from "@/components/ui";
import { questions } from "@/data/questions";
import { getPlant } from "@/data/plants";
import { now } from "@/lib/clock";
import { recordQuiz, useGarden } from "@/lib/garden";
import { canRequiz, requizOpensAt } from "@/lib/growth";
import { computeResult, encodeRadar, optionIndex, resultHref, shuffle } from "@/lib/quiz/score";
import type { QuizOption } from "@/lib/types";
import { fadeSlide, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

type Phase = "intro" | "question" | "loading";

/**
 * Alur kuis. Semua skor dihitung di browser (lib/quiz/score.ts);
 * jawaban hanya ada di state React dan tidak dikirim ke mana pun.
 * Hasil (kode tanaman) menanam biji di Kebunku; kuis ulang mengikuti aturan Sistem Tumbuh.
 */
export function QuizFlow() {
  const router = useRouter();
  const { garden } = useGarden();
  const mine = garden?.plantCode ? getPlant(garden.plantCode) : undefined;
  const requizOpen = garden ? canRequiz(garden, now()) : true;
  const opensAt = garden ? requizOpensAt(garden) : null;
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  // urutan tampilan pilihan diacak sekali saat kuis dimulai (skor tetap terikat ke id pilihan)
  const [order, setOrder] = useState<QuizOption[][]>(() => questions.map((x) => x.pilihan));
  const [href, setHref] = useState<string | null>(null);

  const q = questions[index];
  const total = questions.length;

  function start() {
    setOrder(questions.map((x) => shuffle(x.pilihan)));
    setPhase("question");
  }

  function choose(optionId: string) {
    const next = { ...answers, [q.id]: optionId };
    setAnswers(next);
    // jeda singkat agar centang terlihat, lalu lanjut halus
    window.setTimeout(() => {
      if (index < total - 1) setIndex((i) => i + 1);
      else {
        const result = computeResult(questions.map((x) => optionIndex(next[x.id])));
        recordQuiz(result.code, encodeRadar(result.radar));
        setHref(resultHref(result));
        setPhase("loading");
      }
    }, 320);
  }

  // layar "Menyusun kartumu…" sebentar, lalu ke hasil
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
              <h1 className="text-display text-ink">Kartu Gaya Menolong</h1>
              <p className="mt-4 text-body text-ink/75">
                8 pertanyaan singkat · bukan tes kepribadian atau diagnosis
              </p>
              {mine && (
                <p role="note" className="mt-5 rounded-card bg-white/55 px-4 py-3 text-[14px] leading-snug text-ink/85">
                  {requizOpen
                    ? `Kuis ulang terbuka. Kalau jenismu berubah dari ${mine.nama}, tahap dan daun latihanmu ikut pindah ke tanaman baru.`
                    : (garden?.stage ?? 0) >= 4 && opensAt
                      ? `Kuis ulang maksimal sekali tiap 30 hari. Kuis berikutnya untuk ${mine.nama} terbuka pada ${opensAt.toLocaleDateString("id-ID", { day: "numeric", month: "long" })}. Hasil kali ini tidak mengubah kebunmu.`
                      : `Kamu sudah menanam ${mine.nama}. Kuis ulang terbuka mulai tahap Tanaman Muda. Hasil kali ini tidak mengubah kebunmu.`}
                </p>
              )}
            </div>
            <Button size="lg" block onClick={start}>
              Mulai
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
              <ProgressBar value={index + 1} max={total} label="Progres kuis" />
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
                <ul className="mt-8 flex flex-col gap-3" role="radiogroup" aria-label="Pilihan jawaban">
                  {order[index].map((o) => {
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
              <PlantAvatar code="R-T-H-G" stage={1} size="lg" title="Biji sedang ditanam" />
            </div>
            <h1 className="mt-10 text-title text-ink">Menyusun kartumu…</h1>
            <p className="mt-2 text-body text-ink/75">Sebentar, ambil napas dulu.</p>
            {href && (
              <Button href={href} size="lg" className="mt-10 w-full">
                Lihat hasil
              </Button>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
