import { notFound } from "next/navigation";
import { getScenarioMeta, scenarioMeta } from "@/data/scenarioMeta";
import { ReportView } from "@/components/lab/ReportView";

export function generateStaticParams() {
  return scenarioMeta.map((s) => ({ id: s.id }));
}

export default async function RaporPage({ params }: PageProps<"/lab/[id]/rapor">) {
  const { id } = await params;
  const scenario = getScenarioMeta(id);
  if (!scenario) notFound();
  return <ReportView scenario={scenario} />;
}
