import type { Metadata } from "next";
import { RefreshSession } from "@/components/lab/RefreshSession";

export const metadata: Metadata = { title: "Sesi Penyegaran · JiwAI" };

export default function PenyegaranPage() {
  return <RefreshSession />;
}
