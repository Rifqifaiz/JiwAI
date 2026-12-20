"use client";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, CloudRain, Heart, Sprout, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { Button, IconButton } from "@/components/ui";
import { mix, tint } from "@/lib/color";
import type { Plant } from "@/lib/types";

/** Penjelasan sederhana & ramah untuk 4 sumbu tipe gaya menolong (8 huruf unik). */
const TRAIT_INFO = {
  R: { sumbu: "Fokus", nama: "Rasa", arti: "Peka ke perasaan" },
  L: { sumbu: "Fokus", nama: "Langkah", arti: "Cari jalan keluar" },
  T: { sumbu: "Tempo", nama: "Tenang", arti: "Pelan & sabar" },
  S: { sumbu: "Tempo", nama: "Sigap", arti: "Cepat tanggap" },
  H: { sumbu: "Energi", nama: "Hanyut", arti: "Mudah ikut larut" },
  J: { sumbu: "Energi", nama: "Jaga", arti: "Jaga batas energi" },
  G: { sumbu: "Arah", nama: "Rangkul", arti: "Temani langsung" },
  U: { sumbu: "Arah", nama: "Rujuk", arti: "Ajak cari bantuan" },
} as const;

type TraitLetter = keyof typeof TRAIT_INFO;

export function PlantDetailSheet({
  plant,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: {
  plant: Plant | null;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const open = plant !== null;
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Kunci scroll halaman + dukung tombol Esc, Panah Kiri, Panah Kanan
  useEffect(() => {
    if (!open) {
      wasOpen.current = false;
      return;
    }
    if (!wasOpen.current) {
      wasOpen.current = true;
      panelRef.current?.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, onPrev, onNext]);

  // Reset posisi gulir ke atas saat berganti tanaman
  useEffect(() => {
    if (plant && scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [plant]);

  const sheetBg = plant ? mix(plant.aksen, "#F9F6F2", 0.9) : "#F9F6F2";

  return (
    <AnimatePresence>
      {plant && (
        <div className="fixed inset-0 z-50 flex justify-center">
          <motion.button
            type="button"
            aria-label="Tutup detail tanaman"
            className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Detail tanaman ${plant.nama}`}
            tabIndex={-1}
            className="paper-noise absolute bottom-0 flex max-h-[89dvh] w-full max-w-phone flex-col overflow-hidden rounded-t-[30px] shadow-lift focus:outline-none"
            style={{ backgroundColor: sheetBg }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Pegangan + bar atas */}
            <div className="shrink-0 px-5 pb-2 pt-3">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-ink/15" aria-hidden />
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3 py-1 text-[11px] font-semibold text-ink/80 shadow-[0_2px_10px_rgba(40,54,24,0.04)]">
                  <span>
                    {index + 1} / {total}
                  </span>
                  <span aria-hidden className="size-1 rounded-full bg-ink/25" />
                  <span className="tracking-[0.12em]">{plant.code}</span>
                </div>
                <IconButton
                  aria-label="Tutup detail tanaman"
                  onClick={onClose}
                  className="-mr-1.5 size-10 bg-white/65 hover:bg-white/95"
                >
                  <X size={18} strokeWidth={1.75} />
                </IconButton>
              </div>
            </div>

            {/* Isi detail yang dapat digulir halus */}
            <div ref={scrollRef} className="no-scrollbar flex-1 overflow-y-auto px-5 pb-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={plant.code}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-3.5"
                >
                  <PlantShowcase plant={plant} />
                  <TraitGrid plant={plant} />
                  <StoryCard plant={plant} />
                  <CareNotes plant={plant} />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bar aksi bawah: geser antar 16 tanaman + ajakan kuis */}
            <div className="flex shrink-0 items-center gap-2 border-t border-ink/8 bg-white/55 px-5 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] backdrop-blur-md">
              <button
                type="button"
                aria-label="Tanaman sebelumnya"
                onClick={onPrev}
                className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/12 bg-white/85 text-ink transition-transform duration-150 hover:bg-white active:scale-95"
              >
                <ChevronLeft size={19} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                aria-label="Tanaman berikutnya"
                onClick={onNext}
                className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/12 bg-white/85 text-ink transition-transform duration-150 hover:bg-white active:scale-95"
              >
                <ChevronRight size={19} strokeWidth={1.75} />
              </button>
              <Button
                href="/kuis"
                size="sm"
                onClick={onClose}
                className="min-h-11 flex-1 px-4!"
                icon={<ArrowRight size={16} strokeWidth={1.75} />}
              >
                Cek apakah ini kamu
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Panggung mini lucu: karakter mekar yang bisa diketuk + balon kalimat khas. */
function PlantShowcase({ plant }: { plant: Plant }) {
  const hopCtrl = useAnimationControls();
  const [hearts, setHearts] = useState<number[]>([]);
  const heartId = useRef(0);

  const a = plant.aksen;
  const deep = mix(a, "#283618", 0.56);
  const stageTop = tint(a, 0.72);
  const stageBottom = mix(a, "#E6DFD3", 0.42);
  const hillFill = tint(a, 0.88);

  function onTapPlant() {
    void hopCtrl.start({
      y: [0, -14, 0, -4, 0],
      transition: { duration: 0.6, ease: "easeOut" },
    });
    heartId.current += 1;
    setHearts((prev) => [...prev.slice(-4), heartId.current]);
  }

  return (
    <div className="flex flex-col items-center text-center">
      <div
        className="relative flex w-full flex-col items-center overflow-hidden rounded-[24px] border border-white/80 px-4 pb-2.5 pt-3.5"
        style={{ background: `linear-gradient(180deg, ${stageTop} 0%, ${stageBottom} 100%)` }}
      >
        {/* Kilau bintang botani kecil (ditempatkan di samping karakter agar tidak menyentuh balon teks) */}
        <Sparkle className="left-[10%] top-[46%] size-4" color={deep} />
        <Sparkle className="right-[11%] top-[42%] size-3.5 [animation-delay:1.1s]" color={deep} />
        <Sparkle className="right-[17%] bottom-[22%] size-3 [animation-delay:2s]" color={deep} />

        {/* Bukit lembut di alas kaki */}
        <svg
          aria-hidden
          viewBox="0 0 360 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-11 w-full"
        >
          <path d="M0 32 Q180 -6 360 32 L360 56 L0 56 Z" fill={hillFill} opacity={0.85} />
        </svg>

        {/* Balon kalimat khas */}
        <div className="relative z-10 mb-1 max-w-[260px] rounded-[16px] bg-white/95 px-3.5 py-2 text-[12.5px] font-medium leading-snug text-ink shadow-[0_6px_18px_rgba(40,54,24,0.07)]">
          “{plant.kalimatKhas}”
          <span
            aria-hidden
            className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 rounded-[2px] bg-white/95"
          />
        </div>

        {/* Hati mungil melayang saat tanaman diketuk */}
        <AnimatePresence>
          {hearts.map((id) => (
            <motion.span
              key={id}
              aria-hidden
              className="pointer-events-none absolute top-[44%] z-20"
              initial={{ opacity: 0, y: 0, scale: 0.45, x: 0 }}
              animate={{ opacity: [0, 1, 0], y: -64, scale: 1, x: (id % 2 ? 1 : -1) * 18 }}
              transition={{ duration: 1.05, ease: "easeOut" }}
              onAnimationComplete={() => setHearts((list) => list.filter((x) => x !== id))}
            >
              <Heart size={18} fill={deep} color={deep} strokeWidth={1.5} />
            </motion.span>
          ))}
        </AnimatePresence>

        {/* Karakter tanaman mekar (stage 5) — ketuk untuk menyapa */}
        <motion.div animate={hopCtrl} className="relative z-10 mt-1">
          <motion.button
            type="button"
            onClick={onTapPlant}
            whileTap={{ scale: 0.94 }}
            aria-label={`Sapa ${plant.nama}`}
            className="plant-idle block rounded-full focus-visible:outline-2 focus-visible:outline-ink/40"
          >
            <PlantAvatar code={plant.code} stage={5} px={106} title={plant.nama} />
          </motion.button>
        </motion.div>
      </div>

      {/* Nama, julukan, dan hashtag */}
      <h2 className="mt-3 text-[24px] font-bold leading-tight tracking-[-0.025em] text-ink">{plant.nama}</h2>
      <p className="mt-0.5 text-[13.5px] font-semibold" style={{ color: deep }}>
        {plant.julukan}
      </p>
      <p className="mt-1 text-[11.5px] text-ink/65">{plant.hashtag.join("  ·  ")}</p>
    </div>
  );
}

/** 4 ciri tipe gaya menolong dalam bahasa sehari-hari. */
function TraitGrid({ plant }: { plant: Plant }) {
  const pillBg = tint(plant.aksen, 0.48);

  return (
    <section aria-label="Tipe gaya menolong">
      <div className="mb-2 flex items-baseline justify-between px-0.5">
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink/65">Tipenya gimana?</h3>
        <span className="text-[11px] text-ink/55">4 ciri utama</span>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {(plant.code.split("-") as TraitLetter[]).map((letter) => {
          const info = TRAIT_INFO[letter];
          return (
            <li
              key={info.sumbu}
              className="flex items-center gap-2.5 rounded-[18px] border border-white/85 bg-white/80 px-2.5 py-2.5"
            >
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold text-ink"
                style={{ backgroundColor: pillBg }}
              >
                {letter}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold leading-tight text-ink">
                  {info.nama} <span className="font-normal text-ink/50">· {info.sumbu}</span>
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-ink/70">{info.arti}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Penjelasan singkat tentang tanaman & gaya menolongnya. */
function StoryCard({ plant }: { plant: Plant }) {
  const deep = mix(plant.aksen, "#283618", 0.56);
  const divider = tint(deep, 0.65);

  return (
    <div className="rounded-[20px] border border-white/85 bg-white/82 p-3.5">
      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink/65">
        <Sprout size={14} strokeWidth={1.75} style={{ color: deep }} aria-hidden />
        <span>Kenalan dengan tanamannya</span>
      </div>
      <p className="mt-1 text-[13px] leading-relaxed text-ink">{plant.faktaBotani}</p>

      <div className="my-2.5 border-t border-dashed" style={{ borderColor: divider }} />

      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink/65">
        <Heart size={13.5} strokeWidth={1.75} style={{ color: deep }} aria-hidden />
        <span>Kalau kamu tipe ini</span>
      </div>
      <p className="mt-1 text-[13px] leading-relaxed text-ink">{plant.gaya}</p>
    </div>
  );
}

/** Dua catatan ringan: titik rawan & cara merawat diri. */
function CareNotes({ plant }: { plant: Plant }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-[18px] border border-white/85 bg-white/70 p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink/65">
          <CloudRain size={13.5} strokeWidth={1.75} aria-hidden />
          Perlu dijaga
        </p>
        <p className="mt-1 text-[12px] leading-snug text-ink/90">{plant.blindSpot}</p>
      </div>
      <div className="rounded-[18px] border border-white/85 bg-white/70 p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink/65">
          <Sun size={13.5} strokeWidth={1.75} aria-hidden />
          Cara merawat
        </p>
        <p className="mt-1 text-[12px] leading-snug text-ink/90">{plant.caraMerawat}</p>
      </div>
    </div>
  );
}

function Sparkle({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={`sparkle pointer-events-none absolute ${className ?? ""}`}>
      <path d="M10 0 C10.8 6 14 9.2 20 10 C14 10.8 10.8 14 10 20 C9.2 14 6 10.8 0 10 C6 9.2 9.2 6 10 0Z" fill={color} opacity={0.45} />
    </svg>
  );
}
