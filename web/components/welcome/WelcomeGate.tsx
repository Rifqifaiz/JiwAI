"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { readGarden } from "@/lib/garden";
import { welcomed } from "@/lib/welcome";

/** Kunjungan pertama ke Beranda (belum pernah disambut, belum punya kebun) diarahkan ke /mulai. */
export function WelcomeGate() {
  const router = useRouter();
  useEffect(() => {
    if (!welcomed() && !readGarden()) router.replace("/mulai");
  }, [router]);
  return null;
}
