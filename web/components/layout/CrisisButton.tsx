"use client";
import { LifeBuoy } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useCrisis } from "./CrisisProvider";

/** Tombol "Butuh bantuan sekarang?" / "Need help now?" — selalu di pojok kanan atas. */
export function CrisisButton() {
  const { openCrisis } = useCrisis();
  const { isEn } = useLang();
  return (
    <button
      type="button"
      onClick={openCrisis}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/60 px-3 text-[11.5px] font-medium text-ink shadow-soft transition-colors hover:bg-white/80"
    >
      <LifeBuoy size={15} strokeWidth={1.5} className="shrink-0 text-crisis" aria-hidden />
      <span>{isEn ? "Need help now?" : "Butuh bantuan?"}</span>
    </button>
  );
}
