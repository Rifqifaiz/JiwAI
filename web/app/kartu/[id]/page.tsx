import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PanduanOrtu } from "@/components/jembatan/PanduanOrtu";
import { Card } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { supabaseAdmin } from "@/lib/server/supabase";

export const metadata = {
  title: "Kartu Cerita · JiwAI",
  description: "Ada cerita yang ingin disampaikan anakmu. Bacalah pelan-pelan.",
  robots: { index: false, follow: false },
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Kartu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = supabaseAdmin();
  const { data } =
    sb && UUID.test(id)
      ? await sb.from("story_cards").select("pesan, expires_at").eq("id", id).gt("expires_at", new Date().toISOString()).maybeSingle()
      : { data: null };

  if (!data)
    return (
      <Card className="py-10 text-center">
        <p className="text-subtitle text-ink">Kartu ini sudah tidak tersedia</p>
        <p className="mt-2 text-body text-ink/75">Kartu Cerita hanya berlaku 7 hari.</p>
      </Card>
    );

  return (
    <>
      <article aria-label="Kartu Cerita" className="paper-noise rounded-card-lg bg-paper p-6 shadow-lift">
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          <span className="text-label text-ink/70">Kartu Cerita</span>
        </div>
        <p className="mt-5 whitespace-pre-line text-[16px] leading-[1.7] text-ink">{data.pesan}</p>
      </article>
      <PanduanOrtu />
    </>
  );
}

export default function KartuPage({ params }: PageProps<"/kartu/[id]">) {
  return (
    <>
      <PageHeader />
      <div className="flex flex-col gap-4 px-5 pb-10 pt-6">
        <div>
          <h1 className="text-title text-ink">Ada cerita untukmu</h1>
          <p className="mt-2 text-body text-ink/75">Bacalah pelan-pelan, lalu dengarkan tanpa memotong.</p>
        </div>
        <Suspense fallback={<p className="text-body text-ink/75">Membuka kartu…</p>}>
          <Kartu params={params} />
        </Suspense>
      </div>
    </>
  );
}
