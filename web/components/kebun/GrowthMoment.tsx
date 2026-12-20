"use client";
import { motion } from "framer-motion";
import { getPlant } from "@/data/plants";
import { tint } from "@/lib/color";
import type { GrowthEvent } from "@/lib/garden";
import { Leaf } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { GrowingPlant } from "./GrowingPlant";

/** Momen kecil di rapor: daun baru tumbuh, dan bila tahap naik, tanaman ikut tumbuh. */
export function GrowthMoment({ event }: { event: GrowthEvent }) {
  const p = event.plantCode ? getPlant(event.plantCode) : undefined;
  const leafColor = event.leaf.blind && p ? tint(p.aksen, 0.25) : "#A3B18A";
  return (
    <Card tone="cream" className="flex flex-col items-center gap-2 py-5 text-center">
      <motion.span
        initial={{ scale: 0, rotate: -40, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        className="grid size-12 place-items-center rounded-full"
        style={{ background: leafColor }}
        aria-hidden
      >
        <Leaf size={22} strokeWidth={1.5} />
      </motion.span>
      <p className="text-[15px] font-semibold text-ink">
        {event.leaf.refresh ? "Tanamanmu sudah disiram" : "Daun latihan baru tumbuh"}
        {event.leaf.blind && !event.leaf.refresh ? " · blind spot" : ""}
      </p>
      {p ? (
        <>
          {event.after > event.before && <GrowingPlant code={p.code} stage={event.after} from={event.before} resting={event.resting} px={120} scene="compact" />}
          {event.after === event.before && <p className="text-[14px] text-ink/75">Lihat progres {p.nama} di Kebunku.</p>}
        </>
      ) : (
        <>
          <p className="text-[14px] text-ink/75">Ikuti kuis 1 menit untuk menanam daunmu di Kebunku.</p>
          <Button href="/kuis" size="sm" variant="soft">
            Tanam lewat kuis
          </Button>
        </>
      )}
    </Card>
  );
}
