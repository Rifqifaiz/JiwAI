import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getPlant, plants } from "@/data/plants";
import { resilienceScore } from "@/lib/quiz/score";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResultCard } from "@/components/hasil/ResultCard";
import { HasilCard, HasilDetails } from "@/components/hasil/HasilView";
import { FadeIn } from "@/components/ui";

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
    <ResultCard plant={c} result={{ code: c.code, radar: c.radarBawaan, bateraiEmpati: resilienceScore(c.radarBawaan) }} />
  );

  return (
    <>
      <PageHeader back="/beranda" />
      <FadeIn className="flex flex-col gap-4 px-5 pb-8 pt-2">
        {/* radar dari ?r= dibaca di klien; fallback = radar bawaan karakter */}
        <Suspense fallback={fallbackCard}>
          <HasilCard plant={c} />
        </Suspense>
        <HasilDetails plant={c} />
      </FadeIn>
    </>
  );
}
