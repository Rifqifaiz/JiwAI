import type { Metadata } from "next";
import { WelcomeView } from "@/components/welcome/WelcomeView";

export const metadata: Metadata = {
  title: "Selamat datang di JiwAI",
  description: "Masuk ke akunmu atau langsung mulai tanpa akun.",
};

export default function AwalPage() {
  return <WelcomeView />;
}
