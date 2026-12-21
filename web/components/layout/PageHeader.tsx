"use client";
import Link from "next/link";
import { ChevronLeft, Globe } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { useLang } from "@/lib/i18n";
import { CrisisButton } from "./CrisisButton";

/**
 * Header atas setiap halaman. Kiri: logo / tombol kembali / elemen kustom.
 * Kanan: pemilih bahasa ringkas (ID/EN) + tombol krisis (selalu ada).
 */
export function PageHeader({
  back,
  onBack,
  left,
  hideLang,
}: {
  back?: string;
  onBack?: () => void;
  left?: ReactNode;
  hideLang?: boolean;
}) {
  const { lang, toggleLang } = useLang();
  const backLabel = lang === "en" ? "Back" : "Kembali";
  const backCls =
    "-ml-2 grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5";
  let leftNode: ReactNode = left ?? (
    <Link
      href="/beranda"
      aria-label={lang === "en" ? "JiwAI, go to Home" : "JiwAI, ke Beranda"}
      className="flex min-h-11 items-center"
    >
      <Logo size="sm" />
    </Link>
  );
  if (onBack)
    leftNode = (
      <button type="button" onClick={onBack} aria-label={backLabel} className={backCls}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </button>
    );
  else if (back)
    leftNode = (
      <Link href={back} aria-label={backLabel} className={backCls}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </Link>
    );

  return (
    <header className="flex items-center justify-between gap-2 px-5 pt-[max(env(safe-area-inset-top),14px)] pb-2">
      <div className="flex min-w-0 items-center">{leftNode}</div>
      <div className="flex shrink-0 items-center gap-1.5">
        {!hideLang && (
          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === "en" ? "Switch to Bahasa Indonesia" : "Ganti ke Bahasa Inggris"}
            className="inline-flex min-h-11 items-center gap-1 rounded-full bg-white/60 px-2.5 text-[11.5px] font-semibold uppercase tracking-[0.04em] text-ink shadow-soft transition-colors hover:bg-white/85"
          >
            <Globe size={13.5} strokeWidth={1.7} aria-hidden />
            <span>{lang.toUpperCase()}</span>
          </button>
        )}
        <CrisisButton />
      </div>
    </header>
  );
}
