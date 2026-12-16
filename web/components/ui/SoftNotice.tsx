"use client";
import { LifeBuoy, RotateCcw } from "lucide-react";
import { useCrisis } from "@/components/layout/CrisisProvider";
import type { FailStatus } from "@/lib/api";

const COPY: Partial<Record<FailStatus, string>> = {
  crisis: "Sesi dijeda demi keselamatanmu. Bantuan selalu ada.",
  unverified: "Kami belum bisa memeriksa pesanmu dengan aman. Kalau kamu sedang dalam bahaya, hubungi bantuan sekarang.",
  limited: "Pelan-pelan dulu, ya. Coba lagi sebentar lagi.",
  unavailable: "Fitur ini belum aktif. Coba lagi nanti, ya.",
};
const DEFAULT = "Maaf, sedang tersendat. Coba sekali lagi, ya.";

/** Pesan lembut untuk semua kegagalan. Tidak pernah menampilkan error teknis. */
export function SoftNotice({ status, onRetry }: { status: FailStatus; onRetry?: () => void }) {
  const { openCrisis } = useCrisis();
  const showCrisis = status === "crisis" || status === "unverified";
  return (
    <div role="status" className="rounded-card bg-white/60 p-4 text-center shadow-soft">
      <p className="text-[14px] leading-snug text-ink">{COPY[status] ?? DEFAULT}</p>
      <div className="mt-3 flex justify-center gap-2">
        {showCrisis && (
          <button
            type="button"
            onClick={openCrisis}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/80 px-4 text-[13px] font-medium text-ink shadow-soft"
          >
            <LifeBuoy size={15} strokeWidth={1.5} className="text-crisis" aria-hidden /> Buka Kartu Krisis
          </button>
        )}
        {onRetry && !showCrisis && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-medium text-paper"
          >
            <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> Coba lagi
          </button>
        )}
      </div>
    </div>
  );
}
