import { PageHeader } from "@/components/layout/PageHeader";
import { LabList } from "@/components/lab/LabList";
import { FadeIn } from "@/components/ui";

export default function LabPage() {
  return (
    <>
      <PageHeader />
      <FadeIn className="flex flex-col px-5 pb-8">
        <LabList />
      </FadeIn>
    </>
  );
}
