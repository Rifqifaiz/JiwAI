"use client";
import { AnimatePresence, motion, useAnimationControls, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { useLang } from "@/lib/i18n";
import type { PlantCode } from "@/lib/types";

/**
 * Adegan sambutan: dua tanaman bergandengan (seperti logo JiwAI).
 * Idle: bergoyang pelan, berkedip, sesekali menyapa. Interaktif: condong mengikuti jari/kursor,
 * tap tanaman = melompat + melambai + hati + sapaan, tap hati = keduanya melompat.
 */
const LINES_ID = [
  "Hai! Udah minum air hari ini?",
  "Aku dengerin kok.",
  "Pelan-pelan aja, ya.",
  "Kamu nggak sendirian.",
  "Mau tumbuh bareng?",
  "Cerita aja, aku di sini.",
  "Tarik napas dulu, yuk.",
  "Senang kamu mampir!",
];

const LINES_EN = [
  "Hi! Had some water today?",
  "I'm right here listening.",
  "Take it nice and slow.",
  "You're not alone.",
  "Want to grow together?",
  "Tell me anytime, I'm here.",
  "Let's take a gentle breath.",
  "So glad you stopped by!",
];

type Side = "kiri" | "kanan";
const PLANTS: Record<Side, { code: PlantCode; stage: 4 | 5; nama: string }> = {
  kiri: { code: "R-T-J-G", stage: 4, nama: "Lidah Mertua" },
  kanan: { code: "L-T-H-U", stage: 4, nama: "Lumut" },
};

export function IdlePlants() {
  const { isEn } = useLang();
  const scene = useRef<HTMLDivElement>(null);
  const lean = useMotionValue(0); // -1 … 1
  const leanSoft = useSpring(lean, { stiffness: 60, damping: 14 });
  const rotKiri = useTransform(leanSoft, (v) => v * 6 - 2);
  const rotKanan = useTransform(leanSoft, (v) => v * 6 + 2);
  const kiri = useAnimationControls();
  const kanan = useAnimationControls();
  const [bubble, setBubble] = useState<{ side: Side; text: string; id: number } | null>(null);
  const [hearts, setHearts] = useState<{ id: number; x: number }[]>([]);
  const idle = useRef(0);
  const n = useRef(0);

  const say = useCallback(
    (side: Side) => {
      const pool = isEn ? LINES_EN : LINES_ID;
      n.current += 1;
      setBubble({ side, text: pool[Math.floor(Math.random() * pool.length)], id: n.current });
    },
    [isEn]
  );

  const hop = useCallback(
    (side: Side) => {
      const c = side === "kiri" ? kiri : kanan;
      void c.start({ y: [0, -18, 0, -5, 0], transition: { duration: 0.7, ease: "easeOut" } });
      n.current += 1;
      setHearts((h) => [...h.slice(-5), { id: n.current, x: side === "kiri" ? 34 : 66 }]);
    },
    [kiri, kanan]
  );

  // sesekali menyapa sendiri bila tidak disentuh
  useEffect(() => {
    const t = window.setInterval(() => {
      idle.current += 1;
      if (idle.current >= 3) {
        idle.current = 0;
        say(Math.random() < 0.5 ? "kiri" : "kanan");
      }
    }, 3000);
    return () => window.clearInterval(t);
  }, [say]);

  // sapaan hilang sendiri
  useEffect(() => {
    if (!bubble) return;
    const t = window.setTimeout(() => setBubble(null), 2600);
    return () => window.clearTimeout(t);
  }, [bubble]);

  function onMove(e: PointerEvent) {
    const r = scene.current?.getBoundingClientRect();
    if (!r) return;
    lean.set(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2))));
  }

  function tap(side: Side) {
    idle.current = 0;
    hop(side);
    say(side);
  }

  return (
    <div
      ref={scene}
      onPointerMove={onMove}
      onPointerLeave={() => lean.set(0)}
      className="relative mx-auto h-[250px] w-full max-w-[340px] touch-pan-y select-none"
    >
      {/* bintang kecil */}
      <Sparkle className="left-[63%] top-[4%] size-5" />
      <Sparkle className="left-[12%] top-[38%] size-3.5 [animation-delay:1.2s]" />
      <Sparkle className="right-[6%] top-[52%] size-4 [animation-delay:2s]" />

      {/* hati di atas: tap = keduanya melompat */}
      <motion.button
        type="button"
        aria-label="Tanaman saling sayang"
        onClick={() => {
          idle.current = 0;
          hop("kiri");
          window.setTimeout(() => hop("kanan"), 120);
        }}
        className="absolute z-20 left-[54%] top-[10%] -translate-x-1/2 p-2"
        animate={{ y: [0, -5, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        whileTap={{ scale: 1.3 }}
      >
        <HeartIcon className="size-9" />
      </motion.button>

      {/* hati yang beterbangan */}
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.span
            key={h.id}
            aria-hidden
            className="pointer-events-none absolute top-[38%]"
            style={{ left: `${h.x}%` }}
            initial={{ opacity: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: [0, 1, 0], y: -90, scale: 1, x: (h.id % 2 ? 1 : -1) * 14 }}
            transition={{ duration: 1.3, ease: "easeOut" }}
            onAnimationComplete={() => setHearts((list) => list.filter((x) => x.id !== h.id))}
          >
            <HeartIcon className="size-5" />
          </motion.span>
        ))}
      </AnimatePresence>

      {/* sapaan selalu di lapisan paling depan (di atas ikon hati & tanaman) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 mx-auto h-[186px] w-[264px]">
        <AnimatePresence>
          {bubble && (
            <motion.p
              key={bubble.id}
              role="status"
              initial={{ opacity: 0, y: 6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className={`pointer-events-none absolute -top-3 w-max max-w-[160px] rounded-[14px] bg-white/95 px-3 py-1.5 text-[12.5px] font-medium leading-snug text-ink shadow-soft ${
                bubble.side === "kiri" ? "left-0" : "right-0"
              }`}
            >
              {bubble.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* dua tanaman */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-center">
        {(["kiri", "kanan"] as const).map((side) => {
          const p = PLANTS[side];
          return (
            <motion.div
              key={side}
              animate={side === "kiri" ? kiri : kanan}
              className={side === "kiri" ? "relative z-10 -mr-[18px]" : "relative -ml-[18px]"}
            >
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: side === "kiri" ? 3.2 : 3.7, repeat: Infinity, ease: "easeInOut" }}
              >
                <motion.button
                  type="button"
                  aria-label={`Sapa ${p.nama}`}
                  onClick={() => tap(side)}
                  style={{ rotate: side === "kiri" ? rotKiri : rotKanan, transformOrigin: "50% 95%" }}
                  whileTap={{ scale: 0.95 }}
                  className={`block rounded-full focus-visible:outline-2 focus-visible:outline-ink/40 ${side === "kiri" ? "plant-idle" : "plant-idle plant-idle-late"}`}
                >
                  <PlantAvatar code={p.code} stage={p.stage} px={150} title={p.nama} />
                </motion.button>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 22" className={className} aria-hidden>
      <path d="M12 21 C5 15.6 1 12 1 7 C1 3.6 3.6 1 6.8 1 C9 1 10.8 2.2 12 4 C13.2 2.2 15 1 17.2 1 C20.4 1 23 3.6 23 7 C23 12 19 15.6 12 21Z" fill="#A3B18A" />
    </svg>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={`sparkle pointer-events-none absolute ${className ?? ""}`}>
      <path d="M10 0 C10.8 6 14 9.2 20 10 C14 10.8 10.8 14 10 20 C9.2 14 6 10.8 0 10 C6 9.2 9.2 6 10 0Z" fill="#DCC9A0" />
    </svg>
  );
}
