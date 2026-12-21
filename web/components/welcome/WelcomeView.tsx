"use client";
import { useState } from "react";
import { ArrowRight, Globe, LogIn, Sprout } from "lucide-react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, FadeIn } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useGarden } from "@/lib/garden";
import { useLang, type Lang } from "@/lib/i18n";
import { IdlePlants } from "./IdlePlants";

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "id", label: "Indonesia" },
  { code: "en", label: "English" },
];

/** Halaman awal (/): pilih bahasa, lalu masuk / daftar atau mulai tanpa akun. */
export function WelcomeView() {
  const { loggedIn } = useGarden();
  const { lang, setLang, isEn } = useLang();
  const [login, setLogin] = useState(false);

  return (
    <>
      <PageHeader left={<span />} hideLang />
      <FadeIn className="flex flex-1 flex-col px-5 pb-8">
        {/* Pemilih bahasa utama tepat di awal halaman */}
        <div className="mb-1 flex justify-center">
          <div
            role="group"
            aria-label={isEn ? "Choose language" : "Pilih bahasa"}
            className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/60 p-1 shadow-soft backdrop-blur-sm"
          >
            <span className="grid size-7 place-items-center rounded-full text-ink/65" aria-hidden>
              <Globe size={14} strokeWidth={1.7} />
            </span>
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLang(opt.code)}
                  className={cn(
                    "min-h-8 rounded-full px-3.5 text-[12.5px] font-semibold transition-all duration-200 ease-calm",
                    active ? "bg-ink text-paper shadow-xs" : "text-ink/75 hover:text-ink"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <IdlePlants />
        <p className="mt-1 text-center text-[12px] text-ink/60">
          {isEn ? "Tap the plants—they love saying hello." : "Ketuk tanamannya, mereka suka disapa."}
        </p>

        <h1 className="mt-5 text-center text-[52px] font-extrabold leading-none tracking-[-0.04em]">
          <span className="text-ink">Jiw</span>
          <span className="relative inline-block text-[#8FA274]">
            AI
            <svg viewBox="0 0 20 20" aria-hidden className="sparkle pointer-events-none absolute -right-4 -top-1.5 size-4">
              <path d="M10 0 C10.8 6 14 9.2 20 10 C14 10.8 10.8 14 10 20 C9.2 14 6 10.8 0 10 C6 9.2 9.2 6 10 0Z" fill="#D5BE8B" />
            </svg>
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-[30ch] text-center text-body text-ink/75">
          {isEn
            ? "A gentle space for young people to learn how to listen—and feel brave enough to share."
            : "Tempat anak muda belajar mendengar, dan berani bercerita."}
        </p>

        <div className="mt-7 flex flex-col gap-3">
          {loggedIn ? (
            <Button size="lg" block href="/beranda" icon={<ArrowRight size={18} strokeWidth={1.5} />}>
              {isEn ? "You're signed in · Continue" : "Kamu sudah masuk · Lanjut"}
            </Button>
          ) : login ? (
            <div className="rounded-card bg-white/55 p-4 shadow-soft">
              <MagicLogin
                redirectPath="/beranda"
                note={
                  isEn
                    ? "Enter your email. We'll send a passwordless magic link—new accounts are created automatically."
                    : "Masukkan email. Kami kirim tautan masuk, tanpa kata sandi. Akun baru dibuat otomatis."
                }
              />
            </div>
          ) : (
            <Button size="lg" block icon={<LogIn size={18} strokeWidth={1.5} />} onClick={() => setLogin(true)}>
              {isEn ? "Sign in or sign up" : "Masuk atau daftar"}
            </Button>
          )}
          {!loggedIn && (
            <Button variant="secondary" size="lg" block href="/beranda" icon={<Sprout size={18} strokeWidth={1.5} />}>
              {isEn ? "Start without an account" : "Mulai tanpa akun"}
            </Button>
          )}
        </div>

        <p className="mx-auto mt-6 max-w-[34ch] text-center text-[12.5px] leading-relaxed text-ink/60">
          {isEn
            ? "Without an account, you can still use the Quiz, Lab, Garden, Calm Space, Co-Pilot prototype, and Crisis Card. Your progress stays on this device."
            : "Tanpa akun, kuis, Lab, Kebun, Ruang Reda, Co-Pilot prototipe, dan Kartu Krisis tetap bisa dipakai. Progresmu disimpan di perangkat ini."}
        </p>
      </FadeIn>
    </>
  );
}
