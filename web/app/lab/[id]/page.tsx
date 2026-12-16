import { notFound } from "next/navigation";
import { getScenarioMeta, scenarioMeta } from "@/data/scenarioMeta";
import { RoleplayView } from "@/components/lab/RoleplayView";

export function generateStaticParams() {
  return scenarioMeta.map((s) => ({ id: s.id }));
}

export default async function RoleplayPage({ params }: PageProps<"/lab/[id]">) {
  const { id } = await params;
  const scenario = getScenarioMeta(id);
  if (!scenario) notFound();
  return <RoleplayView scenario={scenario} />;
}
