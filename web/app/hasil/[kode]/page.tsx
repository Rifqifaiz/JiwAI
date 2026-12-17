import { notFound } from "next/navigation";
import { ArrowRight, Leaf } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getPlant, plants } from "@/data/plants";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResultCard } from "@/components/hasil/ResultCard";
import { HasilCard, HasilGallery } from "@/components/hasil/HasilView";
import { InstallHint } from "@/components/pwa/InstallHint";
import { Button, Card, FadeIn } from "@/components/ui";

export function generateStaticParams() {
  return plants.map((c) => ({ kode: c.code }));
}

export async function generateMetadata({ params }: PageProps<"/hasil/[kode]">): Promise<Metadata> {
  const { kode } = await params;
  const c = getPlant(decodeURIComponent(kode));
  if (!c) return {};
  const title = `${c.nama} · ${c.julukan}`;
  const description = `${c.julukan}. ${c.korelasi} Temukan tanamanmu di JiwAI.`;
  return {
    title: `${title} · JiwAI`,
    description,
    openGraph: { title, description, type: "website", locale: "id_ID", siteName: "JiwAI" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function HasilPage({ params }: PageProps<"/hasil/[kode]">) {
  const { kode } = await params;
  const c = getPlant(decodeURIComponent(kode));
  if (!c) notFound();

  const fallbackCard = (
    <ResultCard plant={c} result={{ code: c.code, radar: c.radarBawaan, bateraiEmpati: c.radarBawaan.bts }} />
  );

  return (
    <>
      <PageHeader back="/" />
      <FadeIn className="flex flex-col gap-4 px-5 pb-8 pt-2">
        {/* radar dari ?r= dibaca di klien; fallback = radar bawaan karakter */}
        <Suspense fallback={fallbackCard}>
          <HasilCard plant={c} />
        </Suspense>

        <Card tone="cream" className="flex flex-col gap-1.5">
          <p className="text-label text-ink/75">Fakta tanamanmu</p>
          <p className="text-body font-medium text-ink">{c.faktaBotani}</p>
          <p className="text-[14px] leading-snug text-ink/80">{c.korelasi}</p>
        </Card>

        <div className="mt-2 grid gap-3">
          <Card tone="sage">
            <p className="text-label text-ink/75">Kalimat khasmu</p>
            <p className="mt-1 text-subtitle text-ink">“{c.kalimatKhas}”</p>
          </Card>
          <Card tone="cream">
            <p className="text-label text-ink/75">Hati-hati dengan</p>
            <p className="mt-1 text-body font-medium text-ink">{c.hatiHati}</p>
          </Card>
        </div>

        <Card className="flex flex-col gap-4 p-6">
          <p className="text-subtitle text-ink">Latih blind spot-mu lewat simulasi, dan tumbuhkan tanamanmu sampai mekar.</p>
          <Button href={`/lab/${c.latihanLabId}`} block icon={<ArrowRight size={18} strokeWidth={1.5} />}>
            Coba di Lab Penjaga Sebaya
          </Button>
        </Card>

        <p className="px-2 text-center text-body text-ink/75">
          Kalau teman bilang capek hidup, tanya langsung dan ajak cari bantuan profesional.
        </p>

        <InstallHint />

        <HasilGallery plant={c} />

        <Link
          href="/reda"
          className="mx-auto mt-2 inline-flex min-h-11 items-center gap-1.5 text-label text-ink/75 underline-offset-4 hover:underline"
        >
          <Leaf size={14} strokeWidth={1.5} aria-hidden /> Butuh jeda sebentar? Masuk Ruang Reda
        </Link>
      </FadeIn>
    </>
  );
}
