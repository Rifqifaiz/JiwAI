"use client";
import { Download, Share2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ResultCard } from "@/components/character/ResultCard";
import { CharacterGallery } from "@/components/character/CharacterGallery";
import { CodeLegend } from "@/components/character/CodeLegend";
import { Button } from "@/components/ui";
import { decodeRadar } from "@/lib/quiz/score";
import { renderPng, downloadBlob, shareImage } from "@/lib/share";
import { markSeen } from "@/lib/storage";
import type { Character } from "@/lib/types";

/** Kartu + tombol bagikan. Membaca radar dari ?r= (tanpa server). */
export function HasilCard({ character: c }: { character: Character }) {
  const params = useSearchParams();
  const radar = decodeRadar(params.get("r")) ?? c.radarBawaan;
  const result = { code: c.code, radar, bateraiEmpati: radar.bts };
  const cardRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState<null | "share" | "save">(null);
  const [note, setNote] = useState<string | null>(null);

  const filename = `jiwai-${c.code}.png`;

  async function onShare() {
    if (!cardRef.current) return;
    setBusy("share");
    setNote(null);
    try {
      const blob = await renderPng(cardRef.current);
      const url = window.location.href;
      const out = await shareImage(blob, filename, url, `Gaya menolongku: ${c.nama}. Kamu yang mana?`);
      if (out === "downloaded") setNote("Gambar tersimpan dan tautan sudah disalin.");
    } catch {
      setNote("Kartu belum bisa dibuat. Coba sekali lagi, ya.");
    } finally {
      setBusy(null);
    }
  }

  async function onSave() {
    if (!cardRef.current) return;
    setBusy("save");
    setNote(null);
    try {
      downloadBlob(await renderPng(cardRef.current), filename);
    } catch {
      setNote("Gambar belum bisa disimpan. Coba sekali lagi, ya.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <ResultCard ref={cardRef} character={c} result={result} />
      <CodeLegend code={c.code} />
      <div className="grid grid-cols-2 gap-3">
        <Button variant="primary" className="px-4!" disabled={busy !== null} onClick={onShare} icon={<Share2 size={18} strokeWidth={1.5} />}>
          {busy === "share" ? "Menyiapkan…" : "Bagikan"}
        </Button>
        <Button variant="secondary" className="px-4!" disabled={busy !== null} onClick={onSave} icon={<Download size={18} strokeWidth={1.5} />}>
          {busy === "save" ? "Menyimpan…" : "Simpan gambar"}
        </Button>
      </div>
      {note && (
        <p role="status" className="-mt-1 text-center text-label text-ink/75">
          {note}
        </p>
      )}
    </>
  );
}

/** Galeri 16 karakter; ingat kode yang pernah dilihat di localStorage. */
export function HasilGallery({ character: c }: { character: Character }) {
  const [seen, setSeen] = useState<string[]>([c.code]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
    setSeen(markSeen(c.code));
  }, [c.code]);
  return (
    <section className="mt-4" aria-labelledby="galeri">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="galeri" className="text-subtitle text-ink">
          16 Gaya Menolong
        </h2>
        <span className="text-label text-ink/70">{seen.length} dari 16 terbuka</span>
      </div>
      <CharacterGallery owned={seen} current={c.code} />
    </section>
  );
}
