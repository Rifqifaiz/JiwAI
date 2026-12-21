"use client";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { getPlant } from "@/data/plants";
import { useGarden } from "@/lib/garden";
import { useLang } from "@/lib/i18n";
import { localizePlant, localizeStageName } from "@/lib/i18n/enData";
import type { Stage } from "@/lib/growth";

/** Kartu kecil "Kebunku" di Beranda (hanya bila pengguna sudah menanam). */
export function KebunkuCard() {
  const { garden } = useGarden();
  const { lang, isEn } = useLang();
  const raw = garden?.plantCode ? getPlant(garden.plantCode) : undefined;
  if (!garden || !raw) return null;
  const p = localizePlant(raw, lang);
  const stage = Math.max(1, garden.stage) as Exclude<Stage, 0>;

  return (
    <Link
      href="/kebun"
      className="glass mb-3 flex items-center gap-3 rounded-card px-4 py-3 shadow-soft transition-transform duration-200 ease-calm active:scale-[0.99]"
    >
      <PlantAvatar code={p.code} stage={stage} resting={garden.resting} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium text-ink/70">{isEn ? "My Garden" : "Kebunku"}</span>
        <span className="block truncate text-[15px] font-semibold text-ink">{p.nama}</span>
        <span className="block text-label text-ink/75">
          {localizeStageName(stage, lang)}
          {garden.resting ? (isEn ? " · resting" : " · sedang istirahat") : ""}
        </span>
      </span>
      <ChevronRight size={18} strokeWidth={1.5} className="text-ink/50" aria-hidden />
    </Link>
  );
}
