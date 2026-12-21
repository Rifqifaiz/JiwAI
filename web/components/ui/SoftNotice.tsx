"use client";
import { LifeBuoy, RotateCcw } from "lucide-react";
import { useCrisis } from "@/components/layout/CrisisProvider";
import type { FailStatus } from "@/lib/api";
import { useLang } from "@/lib/i18n";

const COPY_ID: Partial<Record<FailStatus, string>> = {
  crisis: "Sesi dijeda demi keselamatanmu. Bantuan selalu ada.",
  unverified: "Kami belum bisa memeriksa pesanmu dengan aman. Kalau kamu sedang dalam bahaya, hubungi bantuan sekarang.",
  limited: "Pelan-pelan dulu, ya. Coba lagi sebentar lagi.",
  unavailable: "Fitur ini belum aktif. Coba lagi nanti, ya.",
};

const COPY_EN: Partial<Record<FailStatus, string>> = {
  crisis: "Session paused for your safety. Support is always here.",
  unverified: "We couldn't safely verify your message. If you are in danger, please contact help right away.",
  limited: "Let's slow down a little. Please try again in a moment.",
  unavailable: "This feature isn't active yet. Please try again later.",
};

/** Pesan lembut untuk semua kegagalan. Tidak pernah menampilkan error teknis. */
export function SoftNotice({ status, onRetry }: { status: FailStatus; onRetry?: () => void }) {
  const { openCrisis } = useCrisis();
  const { isEn } = useLang();
  const showCrisis = status === "crisis" || status === "unverified";
  const text = isEn
    ? COPY_EN[status] ?? "Sorry, things hit a small snag. Please try again."
    : COPY_ID[status] ?? "Maaf, sedang tersendat. Coba sekali lagi, ya.";

  return (
    <div role="status" className="rounded-card bg-white/60 p-4 text-center shadow-soft">
      <p className="text-[14px] leading-snug text-ink">{text}</p>
      <div className="mt-3 flex justify-center gap-2">
        {showCrisis && (
          <button
            type="button"
            onClick={openCrisis}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/80 px-4 text-[13px] font-medium text-ink shadow-soft"
          >
            <LifeBuoy size={15} strokeWidth={1.5} className="text-crisis" aria-hidden />{" "}
            {isEn ? "Open Crisis Card" : "Buka Kartu Krisis"}
          </button>
        )}
        {onRetry && !showCrisis && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-medium text-paper"
          >
            <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> {isEn ? "Try again" : "Coba lagi"}
          </button>
        )}
      </div>
    </div>
  );
}
