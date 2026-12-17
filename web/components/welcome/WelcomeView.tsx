"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LogIn, Sprout } from "lucide-react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, FadeIn } from "@/components/ui";
import { useGarden } from "@/lib/garden";
import { endDemo, isDemo, markWelcomed, startDemo } from "@/lib/welcome";
import { IdlePlants } from "./IdlePlants";

/** Halaman awal: masuk / daftar, coba akun demo, atau jelajahi tanpa akun. */
export function WelcomeView() {
  const router = useRouter();
  const { loggedIn } = useGarden();
  const [login, setLogin] = useState(false);

  function go(path: string) {
    markWelcomed();
    router.push(path);
  }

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
            <Button size="lg" block onClick={() => go("/")} icon={<ArrowRight size={18} strokeWidth={1.5} />}>
              Kamu sudah masuk · Lanjut
            </Button>
          ) : login ? (
            <div className="rounded-card bg-white/55 p-4 shadow-soft">
              <MagicLogin
                redirectPath="/"
                note="Masukkan email. Kami kirim tautan masuk, tanpa kata sandi. Akun baru dibuat otomatis."
              />
            </div>
          ) : (
            <Button
              size="lg"
              block
              icon={<LogIn size={18} strokeWidth={1.5} />}
              onClick={() => {
                if (isDemo()) endDemo();
                markWelcomed();
                setLogin(true);
              }}
            >
              Masuk atau daftar
            </Button>
          )}
          <Button
            variant="secondary"
            size="lg"
            block
            icon={<Sprout size={18} strokeWidth={1.5} />}
            onClick={() => {
              startDemo();
              router.push("/kebun");
            }}
          >
            Coba akun demo
          </Button>
          <Button variant="ghost" block onClick={() => go("/")}>
            Jelajahi tanpa akun
          </Button>
        </div>

        <p className="mx-auto mt-6 max-w-[34ch] text-center text-[12.5px] leading-relaxed text-ink/60">
          Kuis, Ruang Reda, dan Kartu Krisis bisa dipakai tanpa akun. Akun menyimpan kebunmu dan membuka Mode Penolong.
          Akun demo hanya berisi kebun contoh di perangkat ini.
        </p>
      </FadeIn>
    </>
  );
}
