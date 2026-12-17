"use client";
import { useState } from "react";
import { ArrowRight, LogIn, Sprout } from "lucide-react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, FadeIn } from "@/components/ui";
import { useGarden } from "@/lib/garden";
import { IdlePlants } from "./IdlePlants";

/** Halaman awal (/): masuk / daftar, atau mulai tanpa akun (progres disimpan di perangkat). */
export function WelcomeView() {
  const { loggedIn } = useGarden();
  const [login, setLogin] = useState(false);

  return (
    <>
      <PageHeader left={<span />} />
      <FadeIn className="flex flex-1 flex-col px-5 pb-8">
        <IdlePlants />
        <p className="mt-1 text-center text-[12px] text-ink/60">Ketuk tanamannya, mereka suka disapa.</p>

        <h1 className="mt-5 text-center text-[52px] font-extrabold leading-none tracking-[-0.04em]">
          <span className="text-ink">Jiw</span>
          <span className="text-[#8FA274]">AI</span>
        </h1>
        <p className="mx-auto mt-3 max-w-[30ch] text-center text-body text-ink/75">
          Tempat anak muda belajar mendengar, dan berani bercerita.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          {loggedIn ? (
            <Button size="lg" block href="/beranda" icon={<ArrowRight size={18} strokeWidth={1.5} />}>
              Kamu sudah masuk · Lanjut
            </Button>
          ) : login ? (
            <div className="rounded-card bg-white/55 p-4 shadow-soft">
              <MagicLogin
                redirectPath="/beranda"
                note="Masukkan email. Kami kirim tautan masuk, tanpa kata sandi. Akun baru dibuat otomatis."
              />
            </div>
          ) : (
            <Button size="lg" block icon={<LogIn size={18} strokeWidth={1.5} />} onClick={() => setLogin(true)}>
              Masuk atau daftar
            </Button>
          )}
          {!loggedIn && (
            <Button variant="secondary" size="lg" block href="/beranda" icon={<Sprout size={18} strokeWidth={1.5} />}>
              Mulai tanpa akun
            </Button>
          )}
        </div>

        <p className="mx-auto mt-6 max-w-[34ch] text-center text-[12.5px] leading-relaxed text-ink/60">
          Tanpa akun, kuis, Lab, Kebun, Ruang Reda, dan Kartu Krisis tetap bisa dipakai. Progresmu disimpan di
          perangkat ini, dan ikut pindah ke akun saat kamu masuk nanti. Mode Penolong butuh akun.
        </p>
      </FadeIn>
    </>
  );
}
