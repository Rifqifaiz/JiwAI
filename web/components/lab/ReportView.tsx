"use client";
import { Download, MessageSquareQuote } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, Card, FadeIn, ProgressBar, SoftNotice } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { GrowthMoment } from "@/components/kebun/GrowthMoment";
import { getScenarioMeta, type ScenarioMeta } from "@/data/scenarioMeta";
import { postApi, type FailStatus } from "@/lib/api";
import { takeGrowthEvent, type GrowthEvent } from "@/lib/garden";
import { REFRESH_KEY, readRapor, saveProgress, saveRapor, type StoredRapor } from "@/lib/labStore";
import { downloadBlob, renderPng } from "@/lib/share";
import { accessToken, supabaseBrowser } from "@/lib/supabaseClient";
import { cn } from "@/lib/cn";

const LABELS: [keyof StoredRapor["rapor"]["indikator"], string][] = [
  ["mendengarValidasi", "Mendengar & Validasi"],
  ["hindariMenghakimi", "Hindari Menghakimi"],
  ["beraniBertanya", "Berani Bertanya"],
  ["ketepatanRujukan", "Ketepatan Rujukan"],
];

/** Rapor dari Agen B + daun latihan baru + sertifikat mikro (hanya bila skor ≥80). */
export function ReportView({ scenario: fixed, refresh = false }: { scenario?: ScenarioMeta; refresh?: boolean }) {
  const [data, setData] = useState<StoredRapor | null | undefined>(undefined);
  const [growth, setGrowth] = useState<GrowthEvent | null>(null);
  const key = refresh ? REFRESH_KEY : fixed!.id;
  const scenario = fixed ?? (data ? getScenarioMeta(data.scenarioId) : undefined) ?? { id: "sidang-gagal", judul: "Sesi Penyegaran" } as ScenarioMeta;
  const [nama, setNama] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<FailStatus | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const certRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
    setData(readRapor(key));
    const ev = takeGrowthEvent();
    if (ev) setGrowth(ev);
    const sb = supabaseBrowser();
    sb?.auth.getSession().then(({ data }) => setLoggedIn(!!data.session));
    const sub = sb?.auth.onAuthStateChange((_e, s) => setLoggedIn(!!s));
    return () => sub?.data.subscription.unsubscribe();
  }, [key]);

  const verifyUrl = data?.certId ? `${typeof window !== "undefined" ? window.location.origin : ""}/verifikasi/${data.certId}` : null;

  useEffect(() => {
    if (verifyUrl) QRCode.toDataURL(verifyUrl, { margin: 0, width: 240, color: { dark: "#283618", light: "#FFFFFF" } }).then(setQr).catch(() => setQr(null));
  }, [verifyUrl]);

  // setelah login, tautkan sertifikat yang sudah terbit ke akun (membuka Mode Penolong)
  useEffect(() => {
    if (!loggedIn || !data?.certId || !data.passToken) return;
    void (async () => postApi("/api/certificates", { passToken: data.passToken, nama: "-tautkan-" }, await accessToken()))();
  }, [loggedIn, data?.certId, data?.passToken]);

  async function issue() {
    if (!data?.passToken || nama.trim().length < 2) return;
    setBusy(true);
    setFail(null);
    const res = await postApi<{ id: string }>("/api/certificates", { passToken: data.passToken, nama: nama.trim() }, await accessToken());
    setBusy(false);
    if (!res.ok) return setFail(res.status);
    const next = { ...data, certId: res.data.id, certNama: nama.trim() };
    saveRapor(next, key);
    saveProgress(scenario.id, { skor: data.rapor.skorTotal, lulus: true, certId: res.data.id });
    setData(next);
  }

  async function download() {
    if (!certRef.current) return;
    try {
      downloadBlob(await renderPng(certRef.current, 1200), `sertifikat-jiwai-${data?.certId?.slice(0, 8)}.png`);
    } catch {
      setFail("error");
    }
  }

  if (data === undefined) return <PageHeader back="/lab" />;

  if (!data)
    return (
      <>
        <PageHeader back="/lab" />
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
          <h1 className="text-title text-ink">Belum ada rapor</h1>
          <p className="mt-2 text-body text-ink/75">{refresh ? "Selesaikan Sesi Penyegaran dulu, ya." : `Selesaikan simulasi “${scenario.judul}” dulu, ya.`}</p>
          <Button href={refresh ? "/lab/penyegaran" : `/lab/${scenario.id}`} className="mt-8">
            Mulai simulasi
          </Button>
        </div>
      </>
    );

  const r = data.rapor;
  const tanggal = new Date(data.at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <PageHeader back="/lab" />
      <FadeIn className="flex flex-col gap-4 px-5 pb-8 pt-4">
        <section className="text-center">
          <p className="text-label text-ink/70">
            {data.refresh ? "Sesi Penyegaran" : "Rapor"} · {scenario.judul}
          </p>
          <p className="mt-3 text-[64px] font-bold leading-none tracking-[-0.04em] text-ink">
            {r.skorTotal}
            <span className="text-[24px] font-semibold text-ink/60">/100</span>
          </p>
          <p className="mt-3 text-body text-ink/75">
            {data.refresh ? "Terima kasih sudah menyiram tanamanmu." : data.lulus ? "Lulus. Kamu menemani dengan baik." : "Hampir. Coba sekali lagi, ya."}
          </p>
        </section>

        {growth && <GrowthMoment event={growth} />}

        <Card className="flex flex-col gap-4">
          {LABELS.map(([k, label]) => (
            <div key={k}>
              <div className="mb-1.5 flex justify-between text-[14px]">
                <span className="text-ink">{label}</span>
                <span className="tabular-nums text-ink/75">{r.indikator[k]}/25</span>
              </div>
              <ProgressBar value={r.indikator[k]} max={25} label={label} />
            </div>
          ))}
        </Card>

        <div className="flex flex-col gap-3">
          {r.kutipan.map((k, i) => (
            <Card key={i} tone={k.jenis === "baik" ? "sage" : "cream"} className="p-4">
              <p className="flex gap-2 text-body font-medium text-ink">
                <MessageSquareQuote size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden />“{k.kalimatPengguna}”
              </p>
              <p className="mt-1.5 pl-[26px] text-[14px] text-ink/75">{k.catatan}</p>
            </Card>
          ))}
        </div>

        <p className="px-2 text-center text-body text-ink">{r.saranUtama}</p>

        {fail && <SoftNotice status={fail} onRetry={data.certId ? download : issue} />}

        {data.lulus && !data.certId && (
          <Card className="flex flex-col gap-3">
            <p className="text-[15px] font-semibold text-ink">Terbitkan sertifikat mikro</p>
            <label htmlFor="nama" className="sr-only">
              Nama di sertifikat
            </label>
            <input
              id="nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              maxLength={60}
              placeholder="Nama di sertifikat"
              className="min-h-12 rounded-full bg-white/75 px-5 text-body text-ink shadow-soft placeholder:text-ink/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            />
            <Button block disabled={busy || nama.trim().length < 2} onClick={issue}>
              {busy ? "Menerbitkan…" : "Terbitkan sertifikat"}
            </Button>
          </Card>
        )}

        {data.lulus && !loggedIn && (
          <Card tone="cream" className="flex flex-col gap-3">
            <MagicLogin
              redirectPath={refresh ? "/lab/penyegaran/rapor" : `/lab/${scenario.id}/rapor`}
              note="Ingin jadi Penjaga Sebaya di Co-Pilot Empati? Masuk dengan email agar sertifikat dan kebunmu tersimpan di akunmu."
            />
          </Card>
        )}

        {data.certId && (
          <>
            <article
              ref={certRef}
              aria-label="Sertifikat mikro"
              className={cn("paper-noise mt-2 rounded-card-lg bg-paper p-5 shadow-lift ring-1 ring-sage/60")}
            >
              <div className="flex items-start justify-between">
                <Logo size="sm" />
                <span className="text-label text-ink/70">Sertifikat Mikro P3LP</span>
              </div>
              <p className="mt-6 text-label text-ink/70">Diberikan kepada</p>
              <p className="text-subtitle text-ink">{data.certNama ?? "Penjaga Sebaya"}</p>
              <p className="mt-1 text-[14px] text-ink/75">
                Lulus simulasi “{scenario.judul}” · skor {r.skorTotal}
              </p>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div className="text-label text-ink/75">
                  <p className="break-all">ID {data.certId.slice(0, 8).toUpperCase()}</p>
                  <p>{tanggal}</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {qr && <img src={qr} alt="Kode QR verifikasi sertifikat" width={72} height={72} className="rounded-lg bg-white p-1" />}
              </div>
            </article>
            <Button block size="lg" onClick={download} icon={<Download size={18} strokeWidth={1.5} />}>
              Unduh Sertifikat
            </Button>
            {verifyUrl && (
              <Button href={`/verifikasi/${data.certId}`} variant="ghost" block>
                Lihat halaman verifikasi
              </Button>
            )}
          </>
        )}

        <Button href="/kebun" variant="secondary" block>
          Lihat Kebunku
        </Button>
        <Button href="/lab" variant="ghost" block>
          Kembali ke daftar skenario
        </Button>
      </FadeIn>
    </>
  );
}
