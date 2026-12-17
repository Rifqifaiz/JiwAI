"use client";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { CrisisButton } from "./CrisisButton";

/**
 * Header atas setiap halaman. Kiri: logo / tombol kembali / elemen kustom.
 * Kanan: tombol krisis (selalu ada).
 */
export function PageHeader({
  back,
  onBack,
  left,
}: {
  back?: string;
  onBack?: () => void;
  left?: ReactNode;
}) {
  const backCls =
    "-ml-2 grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5";
  let leftNode: ReactNode = left ?? (
    <Link href="/beranda" aria-label="JiwAI, ke Beranda" className="flex min-h-11 items-center">
      <Logo size="sm" />
    </Link>
  );
  if (onBack)
    leftNode = (
      <button type="button" onClick={onBack} aria-label="Kembali" className={backCls}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </button>
    );
  else if (back)
    leftNode = (
      <Link href={back} aria-label="Kembali" className={backCls}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </Link>
    );

  return (
    <header className="flex items-center justify-between gap-3 px-5 pt-[max(env(safe-area-inset-top),14px)] pb-2">
      <div className="flex min-w-0 items-center">{leftNode}</div>
      <CrisisButton />
    </header>
  );
}
