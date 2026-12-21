"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PlantAvatar, type PracticeMark } from "@/components/plants/PlantAvatar";
import { type Stage } from "@/lib/growth";
import { useLang } from "@/lib/i18n";
import { localizeStageName } from "@/lib/i18n/enData";
import { GrowthStage } from "./GrowthStage";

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
  scene,
}: {
  code: string;
  stage: Stage;
  /** Tahap sebelumnya (mis. dari momen rapor) untuk memutar animasi tumbuh. */
  from?: Stage;
  resting?: boolean;
  px?: number;
  practice?: PracticeMark[];
  /** Tampilkan latar diorama pertumbuhan (tanah → rumput → bukit → cahaya emas). */
  scene?: "hero" | "compact";
}) {
  const { lang, isEn } = useLang();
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

  const avatar = (
    <motion.div
      key={shown}
      initial={grew ? { scale: 0.82, y: 12, opacity: 0.6 } : false}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: "50% 80%" }}
    >
      <PlantAvatar code={code} stage={shown} resting={resting} px={px} practice={practice} />
    </motion.div>
  );

  const badge = (
    <AnimatePresence>
      {grew && grew > 1 && (
        <motion.p
          role="status"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className={
            scene
              ? "mt-2 rounded-full bg-white/85 px-3 py-1 text-[13px] font-medium text-ink shadow-soft"
              : "mt-2 rounded-full bg-white/70 px-3 py-1 text-[13px] font-medium text-ink shadow-soft"
          }
        >
          {isEn
            ? `Your plant grew into ${localizeStageName(grew as Exclude<Stage, 0>, lang)}`
            : `Tanamanmu tumbuh jadi ${localizeStageName(grew as Exclude<Stage, 0>, lang)}`}
        </motion.p>
      )}
    </AnimatePresence>
  );

  if (scene) {
    return (
      <div className="flex w-full flex-col items-center">
        <GrowthStage stage={shown} resting={resting} size={scene}>
          {avatar}
        </GrowthStage>
        {badge}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {avatar}
      {badge}
    </div>
  );
}
