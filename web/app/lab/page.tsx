import { PageHeader } from "@/components/layout/PageHeader";
import { LabList } from "@/components/lab/LabList";
import { FadeIn } from "@/components/ui";

export default function LabPage() {
  return (
    <>
      <PageHeader />
      <FadeIn className="flex flex-col px-5 pb-8">
        <section className="pt-6 pb-6">
          <p className="text-label text-ink/70">Fitur Utama</p>
          <h1 className="mt-1 text-title text-ink">Lab Penjaga Sebaya</h1>
          <p className="mt-2 text-body text-ink/75">Latih responsmu lewat simulasi. Aman untuk salah.</p>
        </section>
        <LabList />
      </FadeIn>
    </>
  );
}
