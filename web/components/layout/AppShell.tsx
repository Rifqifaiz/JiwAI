"use client";
import { MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ServiceWorker } from "@/components/pwa/ServiceWorker";
import { PlantWave } from "@/components/plants/PlantWave";
import { BottomNav } from "@/components/ui/BottomNav";
import { LanguageProvider } from "@/lib/i18n";
import { CrisisProvider } from "./CrisisProvider";

/** Rute yang fokus (layar chat / kuis): bottom nav disembunyikan. */
const HIDE_NAV = [/^\/$/, /^\/kuis/, /^\/lab\/[^/]+$/, /^\/cerita\/sesi/, /^\/cerita\/penolong/];

/**
 * Bingkai HP: di layar lebar konten ditaruh di tengah (maks 430px)
 * di atas latar gradasi penuh.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <CrisisProvider>
          <ServiceWorker />
          <PlantWave />
          {/* lapisan gradasi tetap (andal di iOS, tidak ikut memanjang saat scroll) */}
          <div aria-hidden className="fixed inset-0 -z-20 bg-jiwai-gradient" />
          <div className="paper-noise min-h-dvh">
            <div className="relative mx-auto flex min-h-dvh w-full max-w-phone flex-col min-[431px]:my-0 min-[431px]:border-x min-[431px]:border-white/40 min-[431px]:bg-white/10 min-[431px]:shadow-lift">
              <main className="flex flex-1 flex-col">{children}</main>
              <Suspense fallback={null}>
                <NavGate />
              </Suspense>
            </div>
          </div>
        </CrisisProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}

/** Pathname baru tersedia saat runtime pada rute dinamis, jadi dibaca di dalam Suspense. */
function NavGate() {
  const path = usePathname();
  return HIDE_NAV.some((r) => r.test(path)) ? null : <BottomNav />;
}
