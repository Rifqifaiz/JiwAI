import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  applicationName: "JiwAI",
  appleWebApp: { capable: true, title: "JiwAI", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
  title: "JiwAI · Belajar mendengar, berani bercerita",
  description:
    "Tempat anak muda belajar mendengar, dan berani bercerita. Latihan Pertolongan Pertama Psikologis Sebaya (P3LP).",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F9F6F2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
