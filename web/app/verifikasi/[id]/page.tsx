import { BadgeCheck, CircleSlash } from "lucide-react";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { getScenarioMeta } from "@/data/scenarioMeta";
import { supabaseAdmin } from "@/lib/server/supabase";

export const metadata = { title: "Verifikasi Sertifikat · JiwAI" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Verification({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = supabaseAdmin();
  const { data } =
    sb && UUID.test(id)
      ? await sb.from("certificates").select("id, nama, scenario_id, skor, issued_at").eq("id", id).maybeSingle()
      : { data: null };

  if (!data)
    return (
      <Card className="flex flex-col items-center gap-3 py-10 text-center">
        <CircleSlash size={28} strokeWidth={1.5} aria-hidden />
        <p className="text-subtitle text-ink">Sertifikat tidak ditemukan</p>
        <p className="text-body text-ink/75">Periksa kembali tautan atau kode QR-nya.</p>
      </Card>
    );

  const tanggal = new Date(data.issued_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  return (
    <article className="paper-noise rounded-card-lg bg-paper p-6 shadow-lift ring-1 ring-sage/60">
      <div className="flex items-start justify-between">
        <Logo size="sm" />
        <span className="inline-flex items-center gap-1 rounded-full bg-sage/40 px-3 py-1 text-label font-medium text-ink">
          <BadgeCheck size={14} strokeWidth={1.5} aria-hidden /> Sah
        </span>
      </div>
      <p className="mt-6 text-label text-ink/70">Sertifikat Mikro P3LP diberikan kepada</p>
      <p className="text-title text-ink">{data.nama}</p>
      <p className="mt-2 text-body text-ink/75">
        Lulus simulasi “{getScenarioMeta(data.scenario_id)?.judul ?? data.scenario_id}” dengan skor {data.skor}/100.
      </p>
      <p className="mt-5 text-label text-ink/70">
        ID {data.id.slice(0, 8).toUpperCase()} · {tanggal}
      </p>
    </article>
  );
}

export default function VerifikasiPage({ params }: PageProps<"/verifikasi/[id]">) {
  return (
    <>
      <PageHeader />
      <div className="flex flex-col gap-4 px-5 pb-10 pt-6">
        <h1 className="text-title text-ink">Verifikasi sertifikat</h1>
        <Suspense fallback={<p className="text-body text-ink/75">Memeriksa…</p>}>
          <Verification params={params} />
        </Suspense>
      </div>
    </>
  );
}
