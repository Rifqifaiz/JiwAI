"use client";

import { useEffect } from "react";

/**
 * Satu pendengar klik untuk seluruh aplikasi: klik tanaman mana pun (PlantAvatar)
 * membuat tangannya melambai. PlantAvatar sendiri tetap tanpa hook supaya bisa
 * dipakai di server, kartu PNG, dan gambar OG.
 */
export function PlantWave() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-plant]");
      if (!el) return;
      el.classList.remove("melambai");
      void (el as HTMLElement).offsetWidth; // mulai ulang animasi
      el.classList.add("melambai");
      window.setTimeout(() => el.classList.remove("melambai"), 1200);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
