import Link from "next/link";
import { ArrowRight, FlaskConical, HeartHandshake, Leaf, MessagesSquare } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KebunkuCard } from "@/components/kebun/KebunkuCard";
import { PlantStrip } from "@/components/kebun/PlantStrip";
import { Button, FadeIn } from "@/components/ui";
import { menuCards } from "@/data/features";
import { DemoBanner } from "@/components/welcome/DemoBanner";
import { WelcomeGate } from "@/components/welcome/WelcomeGate";

const icons = { flask: FlaskConical, messages: MessagesSquare, leaf: Leaf, home: HeartHandshake };

export default function Beranda() {
  return (
    <>
      <PageHeader />
      <WelcomeGate />
      <DemoBanner />
      <FadeIn className="flex flex-col px-5 pb-8">
        <section className="pt-10 pb-8">
          <h1 className="text-display text-ink">Seberapa baik kamu menjadi pendengar?</h1>
          <p className="mt-4 max-w-[30ch] text-body text-ink/75">
            Kenali gaya menolongmu, latih empatimu, temani sesama.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <Button href="/kuis" size="lg" block>
              Cek Gaya Mendengarmu · 1 menit
            </Button>
            <Button href="/lab" variant="secondary" size="lg" block>
              Masuk Lab Penjaga Sebaya
            </Button>
          </div>
          <Link
            href="/reda"
            className="mt-5 inline-flex min-h-11 items-center gap-1 text-[14px] text-ink/75 underline-offset-4 hover:text-ink hover:underline"
          >
            Lagi overthinking? Masuk Ruang Reda 7 Menit <ArrowRight size={15} strokeWidth={1.5} aria-hidden />
          </Link>
        </section>

        <KebunkuCard />
        <section aria-label="Fitur JiwAI" className="grid grid-cols-2 gap-3">
          {menuCards.map((m) => {
            const Icon = icons[m.icon];
            return (
              <Link
                key={m.href}
                href={m.href}
                className="glass flex min-h-[156px] flex-col rounded-card p-4 shadow-soft transition-transform duration-200 ease-calm active:scale-[0.98]"
              >
                <span className="grid size-10 place-items-center rounded-full bg-sage/35">
                  <Icon size={20} strokeWidth={1.5} aria-hidden />
                </span>
                <span className="mt-auto pt-4 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {m.nama}
                </span>
                <span className="mt-1 text-[13px] leading-snug text-ink/75">{m.baris}</span>
                <span className="mt-2 text-[11px] font-medium text-ink/70">{m.label}</span>
              </Link>
            );
          })}
        </section>

        <section className="mt-10" aria-labelledby="karakter">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="karakter" className="text-subtitle text-ink">
              Kamu yang mana?
            </h2>
            <span className="text-label text-ink/70">16 tanaman</span>
          </div>
          <PlantStrip />
        </section>

        <p className="mt-10 text-center text-label text-ink/70">
          Tempat anak muda belajar mendengar, dan berani bercerita.
        </p>
      </FadeIn>
    </>
  );
}
