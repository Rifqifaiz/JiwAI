import type { Metadata } from "next";
import { KebunView } from "@/components/kebun/KebunView";

export const metadata: Metadata = { title: "Kebunku · JiwAI" };

export default function KebunPage() {
  return <KebunView />;
}
