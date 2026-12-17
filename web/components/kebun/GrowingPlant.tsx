"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PlantAvatar, type PracticeMark } from "@/components/plants/PlantAvatar";
import { STAGE_NAMES, type Stage } from "@/lib/growth";

/**
 * Tanaman yang tumbuh: saat tahap naik (atau `from` < `stage`), animasi tumbuh 600ms
 * dan teks kecil "Tanamanmu tumbuh jadi …". Menghormati prefers-reduced-motion (MotionConfig).
 */
export function GrowingPlant({
  code,
  stage,
  from,
  resting,
  px = 168,
  practice,
}: {
  code: string;
  stage: Stage;
  /** Tahap sebelumnya (mis. dari momen rapor) untuk memutar animasi tumbuh. */
  from?: Stage;
  resting?: boolean;
  px?: number;
  practice?: PracticeMark[];
}) {
  const prev = useRef<Stage>(from ?? stage);
  const [shown, setShown] = useState<Stage>(from ?? stage);
  const [grew, setGrew] = useState<Stage | null>(null);

  useEffect(() => {
    if (stage > prev.current) {
      const t = window.setTimeout(() => {
        prev.current = stage;
        setShown(stage);
        setGrew(stage);
      }, from !== undefined ? 500 : 0);
      return () => window.clearTimeout(t);
    }
    prev.current = stage;
    setShown(stage);
  }, [stage, from]);

  return (
    <div className="flex flex-col items-center">
      <motion.div
        key={shown}
        initial={grew ? { scale: 0.82, y: 10, opacity: 0.6 } : false}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "50% 70%" }}
      >
        <PlantAvatar code={code} stage={shown} resting={resting} px={px} practice={practice} />
      </motion.div>
      <AnimatePresence>
        {grew && grew > 1 && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="mt-2 rounded-full bg-white/70 px-3 py-1 text-[13px] font-medium text-ink shadow-soft"
          >
            Tanamanmu tumbuh jadi {STAGE_NAMES[grew as Exclude<Stage, 0>]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
