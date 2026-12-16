import type { Metadata } from "next";
import { HelperDesk } from "@/components/cerita/HelperDesk";

export const metadata: Metadata = { title: "Meja Penjaga Sebaya · JiwAI", robots: { index: false } };

export default function PenolongPage() {
  return <HelperDesk />;
}
