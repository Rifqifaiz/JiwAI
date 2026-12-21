"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

/**
 * Siklus napas tenang 10 detik:
 * 0–4s Tarik napas → 4–6s Tahan sebentar → 6–10s Lepaskan pelan.
 */
const PHASES_ID = [
  { key: "inhale", label: "Tarik napas", hint: "lewat hidung", duration: 4000, scale: 1.13, outerRotate: 22, innerRotate: -16 },
  { key: "hold", label: "Tahan", hint: "rasakan tenang", duration: 2000, scale: 1.15, outerRotate: 26, innerRotate: -20 },
  { key: "exhale", label: "Lepaskan", hint: "pelan-pelan", duration: 4000, scale: 0.87, outerRotate: 0, innerRotate: 0 },
] as const;

const PHASES_EN = [
  { key: "inhale", label: "Breathe in", hint: "slowly & gently", duration: 4000, scale: 1.13, outerRotate: 22, innerRotate: -16 },
  { key: "hold", label: "Hold", hint: "feel the calm", duration: 2000, scale: 1.15, outerRotate: 26, innerRotate: -20 },
  { key: "exhale", label: "Breathe out", hint: "softly & slowly", duration: 4000, scale: 0.87, outerRotate: 0, innerRotate: 0 },
] as const;

const MOTES = [
  { x: 36, y: 58, r: 2.5, delay: 0, dur: 7.5 },
  { x: 224, y: 74, r: 2, delay: 1.8, dur: 8.6 },
  { x: 52, y: 192, r: 2.2, delay: 3.1, dur: 9.2 },
  { x: 212, y: 186, r: 2.8, delay: 0.9, dur: 8.1 },
  { x: 130, y: 26, r: 2, delay: 2.4, dur: 7.8 },
];

/**
 * Pusat napas botani untuk Ruang Reda:
 * kelopak daun/teratai lembut yang mekar & menguncup mengikuti napas,
 * riak air halus, cahaya embun, dan penanda fase napas langsung di tengah.
 */
export function BreathingSanctuary() {
  const { isEn } = useLang();
  const phases = isEn ? PHASES_EN : PHASES_ID;
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [ripples, setRipples] = useState<number[]>([]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setPhaseIdx((i) => (i + 1) % phases.length);
    }, phases[phaseIdx].duration);
    return () => window.clearTimeout(t);
  }, [phaseIdx, phases]);

  const phase = phases[phaseIdx];
  const transitionSec = phase.duration / 1000;

  function triggerRipple() {
    setRipples((prev) => [...prev.slice(-3), Date.now()]);
  }

  return (
    <div className="relative flex h-[240px] w-full max-w-[280px] items-center justify-center select-none">
      {/* Pendar cahaya pagi lembut di belakang */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute size-[232px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(163,177,138,0.34) 0%, rgba(211,221,212,0.22) 48%, rgba(249,246,242,0) 74%)",
        }}
        animate={{ scale: phase.scale * 1.04, opacity: phase.key === "exhale" ? 0.62 : 0.95 }}
        transition={{ duration: transitionSec, ease: [0.4, 0, 0.2, 1] }}
      />

      {/* Riak air organik saat ketuk (opsional, grounding halus) */}
      <AnimatePresence>
        {ripples.map((id) => (
          <motion.span
            key={id}
            aria-hidden
            className="pointer-events-none absolute size-36 rounded-full border border-sage/55"
            initial={{ scale: 0.8, opacity: 0.6 }}
            animate={{ scale: 1.72, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, ease: "easeOut" }}
            onAnimationComplete={() => setRipples((list) => list.filter((x) => x !== id))}
          />
        ))}
      </AnimatePresence>

      {/* Kanvas SVG botani utama */}
      <button
        type="button"
        onClick={triggerRipple}
        aria-label={`Panduan napas: ${phase.label}, ${phase.hint}. Ketuk untuk memunculkan riak lembut.`}
        className="relative grid size-[240px] place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ink/40"
      >
        <svg viewBox="0 0 260 260" className="size-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id="reda-core-grad" cx="50%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#FFFDF9" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#EEF2E7" stopOpacity="0.92" />
            </radialGradient>
            <linearGradient id="reda-petal-outer" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#B8C7A1" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#8CA174" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="reda-petal-inner" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F8F5EE" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#CED9BD" stopOpacity="0.52" />
            </linearGradient>
          </defs>

          {/* Semua lapisan terpusat di (0,0) lewat translate(130 130) agar rotasi & skala selalu simetris di semua browser */}
          <g transform="translate(130 130)">
            {/* Cincin riak kolam tipis yang mengembang pelan */}
            <motion.circle
              cx={0}
              cy={0}
              r={104}
              fill="none"
              stroke="#8FA375"
              strokeWidth={0.95}
              strokeDasharray="3 7"
              animate={{
                scale: phase.scale * 0.98,
                opacity: phase.key === "exhale" ? 0.24 : 0.48,
                rotate: phase.outerRotate * 0.5,
              }}
              transition={{ duration: transitionSec, ease: [0.4, 0, 0.2, 1] }}
            />
            <motion.circle
              cx={0}
              cy={0}
              r={88}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={1.2}
              animate={{
                scale: phase.scale,
                opacity: phase.key === "exhale" ? 0.38 : 0.72,
              }}
              transition={{ duration: transitionSec, ease: [0.4, 0, 0.2, 1] }}
            />

            {/* Lapisan kelopak luar (8 kelopak sage lembut) */}
            <motion.g
              animate={{ scale: phase.scale, rotate: phase.outerRotate }}
              transition={{ duration: transitionSec, ease: [0.4, 0, 0.2, 1] }}
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <path
                  key={deg}
                  d="M0 -86 C20 -58 22 -28 0 -4 C-22 -28 -20 -58 0 -86Z"
                  fill="url(#reda-petal-outer)"
                  transform={`rotate(${deg})`}
                />
              ))}
            </motion.g>

            {/* Lapisan kelopak dalam (8 kelopak krem-embun berlawanan arah) */}
            <motion.g
              animate={{ scale: phase.scale * 0.94, rotate: phase.innerRotate }}
              transition={{ duration: transitionSec, ease: [0.4, 0, 0.2, 1] }}
            >
              {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                <path
                  key={deg}
                  d="M0 -70 C16 -48 17 -22 0 -2 C-17 -22 -16 -48 0 -70Z"
                  fill="url(#reda-petal-inner)"
                  transform={`rotate(${deg})`}
                />
              ))}
            </motion.g>

            {/* Inti tenang di tengah */}
            <motion.circle
              cx={0}
              cy={0}
              r={57}
              fill="url(#reda-core-grad)"
              stroke="rgba(255,255,255,0.92)"
              strokeWidth={1.5}
              animate={{ scale: phase.key === "exhale" ? 0.96 : 1.03 }}
              transition={{ duration: transitionSec, ease: [0.4, 0, 0.2, 1] }}
            />
          </g>

          {/* Titik cahaya embun mengambang pelan */}
          {MOTES.map((m, i) => (
            <motion.circle
              key={i}
              cx={m.x}
              cy={m.y}
              r={m.r}
              fill={i % 2 === 0 ? "#8FA375" : "#E3CFA0"}
              animate={{
                y: [0, -9, 0],
                opacity: [0.22, 0.65, 0.22],
              }}
              transition={{
                duration: m.dur,
                delay: m.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </svg>

        {/* Teks panduan napas lembut di tengah inti */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          {/* Ikon daun mungil di atas teks */}
          <svg viewBox="0 0 24 16" className="mb-1.5 h-3.5 w-5 text-sage" aria-hidden>
            <path
              d="M12 14 C12 8 15.5 3.5 21 2 C19.5 8 16.5 12.5 12 14Z"
              fill="#8FA375"
              opacity={0.9}
            />
            <path
              d="M12 14 C12 9 8.5 5 3.5 4 C5 9.2 7.8 12.8 12 14Z"
              fill="#A3B18A"
              opacity={0.75}
            />
          </svg>
          <AnimatePresence mode="wait">
            <motion.div
              key={phase.key}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <span className="text-[14.5px] font-semibold tracking-[-0.01em] text-ink">
                {phase.label}
              </span>
              <span className="mt-0.5 text-[10.5px] text-ink/60">{phase.hint}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </button>
    </div>
  );
}

/**
 * Latar suasana botani sangat halus untuk Ruang Reda:
 * siluet ranting daun samar di sudut layar + pendar kabut pagi,
 * membuat seluruh halaman terasa teduh tanpa mengganggu teks.
 */
export function RedaAmbientBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-y-0 left-1/2 -z-10 w-full max-w-phone -translate-x-1/2 overflow-hidden bg-reda-gradient"
    >
      {/* Kabut cahaya hangat bagian atas */}
      <div
        className="absolute -top-20 left-1/2 size-[360px] -translate-x-1/2 rounded-full opacity-70 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(255,252,244,0.95) 0%, rgba(235,227,208,0) 70%)" }}
      />
      {/* Pendar sage lembut di bagian bawah */}
      <div
        className="absolute -bottom-24 right-[-60px] size-[280px] rounded-full opacity-45 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(163,177,138,0.65) 0%, rgba(163,177,138,0) 72%)" }}
      />

      {/* Siluet ranting daun lembut di sudut kanan atas */}
      <svg
        viewBox="0 0 180 200"
        className="absolute -right-4 top-6 w-[148px] text-[#7D9166] opacity-[0.14]"
        fill="currentColor"
      >
        <path
          d="M172 6 C140 42 112 88 96 154"
          stroke="currentColor"
          strokeWidth={1.6}
          fill="none"
          strokeLinecap="round"
        />
        <path d="M148 34 C122 28 106 38 98 54 C118 54 136 48 148 34Z" />
        <path d="M130 64 C154 64 166 78 168 96 C148 92 135 80 130 64Z" />
        <path d="M118 92 C92 88 76 100 68 118 C90 116 108 108 118 92Z" />
        <path d="M107 122 C130 124 142 138 142 154 C124 150 112 138 107 122Z" />
      </svg>

      {/* Siluet ranting daun lembut di sudut kiri bawah */}
      <svg
        viewBox="0 0 180 200"
        className="absolute -left-6 bottom-20 w-[140px] text-[#7D9166] opacity-[0.12]"
        fill="currentColor"
      >
        <path
          d="M12 192 C44 154 70 110 86 48"
          stroke="currentColor"
          strokeWidth={1.6}
          fill="none"
          strokeLinecap="round"
        />
        <path d="M34 164 C60 170 76 160 84 144 C64 144 46 150 34 164Z" />
        <path d="M52 134 C28 134 16 120 14 102 C34 106 47 118 52 134Z" />
        <path d="M64 106 C90 110 106 98 114 80 C92 82 74 90 64 106Z" />
      </svg>
    </div>
  );
}
