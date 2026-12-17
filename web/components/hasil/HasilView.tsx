"use client";
import { Download, Share2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PlantGallery } from "@/components/kebun/PlantGallery";
import { CodeLegend } from "./CodeLegend";
import { ResultCard } from "./ResultCard";
import { Button } from "@/components/ui";
import { decodeRadar } from "@/lib/quiz/score";
import { renderPng, downloadBlob, shareImage } from "@/lib/share";
import { markSeen } from "@/lib/storage";
import { useGarden } from "@/lib/garden";
import type { Plant } from "@/lib/types";

/** Kartu + tombol bagikan. Membaca radar dari ?r= (tanpa server). */
export function HasilCard({ plant: c }: { plant: Plant }) {
  const params = useSearchParams();
  const { garden } = useGarden();
  const userStage = garden?.plantCode === c.code ? Math.max(1, garden.stage) : 1;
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
      const out = await shareImage(blob, filename, url, `Aku ${c.nama}, ${c.julukan}. Kamu tanaman apa?`);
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
      <ResultCard ref={cardRef} plant={c} result={result} userStage={userStage as 1} />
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

/** Kebun 16 tanaman; ingat kode yang pernah ditemui di localStorage. */
export function HasilGallery({ plant: c }: { plant: Plant }) {
  const [seen, setSeen] = useState<string[]>([c.code]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
    setSeen(markSeen(c.code));
  }, [c.code]);
  return (
    <section className="mt-4" aria-labelledby="galeri">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="galeri" className="text-subtitle text-ink">
          Kebun 16 tanaman
        </h2>
        <span className="text-label text-ink/70">{seen.length} dari 16 ditemui</span>
      </div>
      <PlantGallery owned={seen} current={c.code} />
    </section>
  );
}
