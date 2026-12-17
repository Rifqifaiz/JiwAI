import type { Metadata } from "next";
import { WelcomeView } from "@/components/welcome/WelcomeView";

export const metadata: Metadata = {
  title: "Selamat datang di JiwAI",
  description: "Masuk, coba akun demo, atau langsung jelajahi JiwAI.",
};

export default function MulaiPage() {
  return <WelcomeView />;
}
