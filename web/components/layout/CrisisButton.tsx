"use client";
import { LifeBuoy } from "lucide-react";
import { useCrisis } from "./CrisisProvider";

/** Tombol "Butuh bantuan sekarang?" — selalu di pojok kanan atas. */
export function CrisisButton() {
  const { openCrisis } = useCrisis();
  return (
    <button
      type="button"
      onClick={openCrisis}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/60 px-3.5 text-[12px] font-medium text-ink shadow-soft transition-colors hover:bg-white/80"
    >
      <LifeBuoy size={16} strokeWidth={1.5} className="text-crisis" aria-hidden />
      Butuh bantuan sekarang?
    </button>
  );
}
