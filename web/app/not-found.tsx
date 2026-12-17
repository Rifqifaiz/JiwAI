import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <PageHeader />
      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
        <h1 className="text-title text-ink">Halaman ini belum ada.</h1>
        <p className="mt-2 text-body text-ink/75">Nggak apa-apa, kita kembali pelan-pelan.</p>
        <Button href="/beranda" className="mt-8">
          Ke Beranda
        </Button>
      </div>
    </>
  );
}
