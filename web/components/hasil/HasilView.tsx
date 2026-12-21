"use client";
import { ArrowRight, BookOpenCheck, Download, Leaf, Share2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PlantGallery } from "@/components/kebun/PlantGallery";
import { InstallHint } from "@/components/pwa/InstallHint";
import { CodeLegend } from "./CodeLegend";
import { ResultCard } from "./ResultCard";
import { Button, Card } from "@/components/ui";
import { decodeRadar, resilienceScore } from "@/lib/quiz/score";
import { renderPng, downloadBlob, shareImage } from "@/lib/share";
import { markSeen } from "@/lib/storage";
import { useGarden } from "@/lib/garden";
import { useLang } from "@/lib/i18n";
import { localizeDimensions, localizePlant, localizePsychLiterature } from "@/lib/i18n/enData";
import type { Plant } from "@/lib/types";

/** Kartu + tombol bagikan. Membaca radar dari ?r= (tanpa server). */
export function HasilCard({ plant: rawPlant }: { plant: Plant }) {
  const params = useSearchParams();
  const { lang, isEn } = useLang();
  const c = localizePlant(rawPlant, lang);
  const { garden } = useGarden();
  const userStage = garden?.plantCode === c.code ? Math.max(1, garden.stage) : 1;
  const radar = decodeRadar(params.get("r")) ?? c.radarBawaan;
  const result = { code: c.code, radar, bateraiEmpati: resilienceScore(radar) };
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
      const caption = isEn
        ? `I'm ${c.nama}, ${c.julukan}. Which plant are you?`
        : `Aku ${c.nama}, ${c.julukan}. Kamu tanaman apa?`;
      const out = await shareImage(blob, filename, url, caption);
      if (out === "downloaded") {
        setNote(isEn ? "Image saved and link copied." : "Gambar tersimpan dan tautan sudah disalin.");
      }
    } catch {
      setNote(isEn ? "Could not generate card yet. Please try again." : "Kartu belum bisa dibuat. Coba sekali lagi, ya.");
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
      setNote(isEn ? "Could not save image yet. Please try again." : "Gambar belum bisa disimpan. Coba sekali lagi, ya.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <ResultCard ref={cardRef} plant={rawPlant} result={result} userStage={userStage as 1} lang={lang} />
      <CodeLegend code={c.code} />
      <div className="grid grid-cols-2 gap-3">
        <Button variant="primary" className="px-4!" disabled={busy !== null} onClick={onShare} icon={<Share2 size={18} strokeWidth={1.5} />}>
          {busy === "share" ? (isEn ? "Preparing…" : "Menyiapkan…") : isEn ? "Share Story" : "Bagikan Story"}
        </Button>
        <Button variant="secondary" className="px-4!" disabled={busy !== null} onClick={onSave} icon={<Download size={18} strokeWidth={1.5} />}>
          {busy === "save" ? (isEn ? "Saving…" : "Menyimpan…") : isEn ? "Save PNG" : "Simpan PNG"}
        </Button>
      </div>
      <p className="-mt-1.5 text-center text-label text-ink/65">
        {isEn ? "HD 9:16 format (1080×1920) · ready for Instagram Story" : "Ukuran 9:16 HD (1080×1920) · siap dibagikan ke Instagram Story"}
      </p>
      {note && (
        <p role="status" className="-mt-1 text-center text-label text-ink/75">
          {note}
        </p>
      )}
    </>
  );
}

/** Bagian penjelasan botani, literatur psikologi, CTA Lab, dan galeri kebun (dwibahasa). */
export function HasilDetails({ plant: rawPlant }: { plant: Plant }) {
  const { lang, isEn } = useLang();
  const c = localizePlant(rawPlant, lang);
  const literature = localizePsychLiterature(lang);
  const dims = localizeDimensions(lang);

  return (
    <>
      <Card tone="cream" className="flex flex-col gap-1.5">
        <p className="text-label text-ink/75">{isEn ? "About your plant" : "Fakta tanamanmu"}</p>
        <p className="text-body font-medium text-ink">{c.faktaBotani}</p>
        <p className="text-[14px] leading-snug text-ink/80">{c.korelasi}</p>
      </Card>

      <div className="mt-2 grid gap-3">
        <Card tone="sage">
          <p className="text-label text-ink/75">{isEn ? "Your signature line" : "Kalimat khasmu"}</p>
          <p className="mt-1 text-subtitle text-ink">“{c.kalimatKhas}”</p>
        </Card>
        <Card tone="cream">
          <p className="text-label text-ink/75">{isEn ? "Watch out for" : "Hati-hati dengan"}</p>
          <p className="mt-1 text-body font-medium text-ink">{c.hatiHati}</p>
        </Card>
      </div>

      <Card className="flex flex-col gap-4 p-6">
        <p className="text-subtitle text-ink">
          {isEn
            ? "Practice your blind spot through realistic simulations and grow your plant to full bloom."
            : "Latih blind spot-mu lewat simulasi, dan tumbuhkan tanamanmu sampai mekar."}
        </p>
        <Button href={`/lab/${c.latihanLabId}`} block icon={<ArrowRight size={18} strokeWidth={1.5} />}>
          {isEn ? "Try in Peer Guard Lab" : "Coba di Lab Penjaga Sebaya"}
        </Button>
      </Card>

      <Card tone="cream" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <BookOpenCheck size={17} strokeWidth={1.7} className="shrink-0 text-ink/80" aria-hidden />
          <h2 className="text-[15px] font-semibold text-ink">
            {isEn ? "Psychological Literature Basis" : "Landasan Literatur Psikologi"}
          </h2>
        </div>
        <p className="text-[13px] leading-relaxed text-ink/80">
          {isEn ? (
            <>
              This mapping uses a <em>Situational Judgment Test</em> (SJT) across 6 peer-support competencies—not a clinical diagnostic tool:
            </>
          ) : (
            <>
              Pemetaan ini menggunakan pendekatan <em>Situational Judgment Test</em> (SJT) pada 6 kompetensi pendampingan sebaya, bukan alat diagnosis klinis:
            </>
          )}
        </p>
        <ul className="grid gap-2">
          {literature.map((item) => (
            <li key={item.judul} className="rounded-[15px] border border-white/80 bg-white/65 px-3.5 py-2.5">
              <p className="text-[13px] font-semibold leading-snug text-ink">{item.judul}</p>
              <p className="text-[11px] font-medium text-ink/60">{item.sumber}</p>
              <p className="mt-1 text-[12.5px] leading-snug text-ink/80">{item.ringkas}</p>
            </li>
          ))}
        </ul>
        <div className="rounded-[14px] bg-sage/25 px-3.5 py-2.5">
          <p className="text-[11.5px] font-semibold text-ink">
            {isEn ? "6 Radar Constructs:" : "6 Konstruk pada Diagram Radar:"}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink/80">
            {dims.map((d) => `${d.label} (${d.construct})`).join(" · ")}
          </p>
        </div>
      </Card>

      <p className="px-2 text-center text-body text-ink/75">
        {isEn
          ? "If a friend ever says they feel tired of living, ask calmly and encourage reaching out to professional support."
          : "Kalau teman bilang capek hidup, tanya langsung dan ajak cari bantuan profesional."}
      </p>

      <InstallHint />

      <HasilGallery plant={rawPlant} />

      <Link
        href="/reda"
        className="mx-auto mt-2 inline-flex min-h-11 items-center gap-1.5 text-label text-ink/75 underline-offset-4 hover:underline"
      >
        <Leaf size={14} strokeWidth={1.5} aria-hidden />{" "}
        {isEn ? "Need a quiet pause? Enter Calm Space" : "Butuh jeda sebentar? Masuk Ruang Reda"}
      </Link>
    </>
  );
}

/** Kebun 16 tanaman; ingat kode yang pernah ditemui di localStorage. */
export function HasilGallery({ plant: c }: { plant: Plant }) {
  const { isEn } = useLang();
  const [seen, setSeen] = useState<string[]>([c.code]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
    setSeen(markSeen(c.code));
  }, [c.code]);
  return (
    <section className="mt-4" aria-labelledby="galeri">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="galeri" className="text-subtitle text-ink">
          {isEn ? "16-Plant Garden" : "Kebun 16 tanaman"}
        </h2>
        <span className="text-label text-ink/70">
          {isEn ? `${seen.length} of 16 discovered` : `${seen.length} dari 16 ditemui`}
        </span>
      </div>
      <PlantGallery owned={seen} current={c.code} />
    </section>
  );
}
