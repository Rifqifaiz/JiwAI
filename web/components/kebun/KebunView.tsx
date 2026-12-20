"use client";
import { ArrowRight, Droplets, HeartHandshake, Leaf, RotateCcw, Share2, Sprout } from "lucide-react";
import { useRef, useState } from "react";
import { MagicLogin } from "@/components/auth/MagicLogin";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResultCard } from "@/components/hasil/ResultCard";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { Button, Card, FadeIn, ProgressBar } from "@/components/ui";
import { getPlant } from "@/data/plants";
import { getScenarioMeta } from "@/data/scenarioMeta";
import { now, setSimulatedOffsetDays, simulatedOffsetDays, simulationAllowed } from "@/lib/clock";
import { useGarden } from "@/lib/garden";
import { canRequiz, helperModeOpen, leafIsBlindSpot, MAX_LEAVES_SHOWN, nextStep, requizOpensAt, STAGE_NAMES, stageLabel, type Stage } from "@/lib/growth";
import { decodeRadar } from "@/lib/quiz/score";
import { renderPng, shareImage } from "@/lib/share";
import { tint } from "@/lib/color";
import { GrowingPlant } from "./GrowingPlant";
import { GrowthStage } from "./GrowthStage";

const tanggal = (iso: string) => new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

/** Halaman Kebunku: tanaman sesuai tahap, progres, daun latihan, perjalanan, dan berbagi. */
export function KebunView() {
  const { garden, loggedIn, configured, refresh } = useGarden();
  const cardRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (garden === undefined)
    return (
      <>
        <PageHeader />
        <div className="px-5 pt-6">
          <Card className="h-72 animate-pulse" aria-label="Memuat kebun" />
        </div>
      </>
    );

  const p = garden?.plantCode ? getPlant(garden.plantCode) : undefined;

  if (!garden || !p) {
    const leaves = garden?.leaves.length ?? 0;
    return (
      <>
        <PageHeader />
        <FadeIn className="flex flex-1 flex-col px-5 pb-8">
          <section className="pt-6 pb-6">
            <p className="text-label text-ink/70">Kebunku</p>
            <h1 className="mt-1 text-title text-ink">Kebunmu masih kosong</h1>
          </section>
          <Card className="overflow-hidden p-0! text-center">
            <GrowthStage stage={1} size="hero">
              <PlantAvatar code="R-T-H-G" stage={1} px={176} title="Biji siap ditanam" />
            </GrowthStage>
            <div className="flex flex-col items-center gap-3 px-5 pb-7 pt-5">
              <p className="max-w-[30ch] text-body text-ink/75">
                {leaves > 0
                  ? `Kamu sudah punya ${leaves} daun latihan. Ikuti kuis 1 menit untuk menanamnya.`
                  : "Ikuti kuis 1 menit untuk menanam biji pertamamu. Tanamanmu tumbuh setiap kamu berlatih di Lab."}
              </p>
              <Button href="/kuis" size="lg" className="mt-2" icon={<Sprout size={18} strokeWidth={1.5} />}>
                Tanam lewat kuis
              </Button>
            </div>
          </Card>
        </FadeIn>
      </>
    );
  }

  const t = now();
  const stage = Math.max(1, garden.stage) as Exclude<Stage, 0>;
  const step = nextStep(garden, t);
  const leaves = [...garden.leaves].reverse();
  const practice = garden.leaves.slice(-MAX_LEAVES_SHOWN).map((l) => ({ blind: leafIsBlindSpot(garden, l) }));
  const requiz = canRequiz(garden, t);
  const opensAt = requizOpensAt(garden);
  const radar = decodeRadar(garden.radar) ?? p.radarBawaan;
  const shareHref = `/hasil/${p.code}${garden.radar ? `?r=${garden.radar}` : ""}`;

  async function share() {
    if (!cardRef.current) return;
    setBusy(true);
    setNote(null);
    try {
      const blob = await renderPng(cardRef.current);
      const out = await shareImage(blob, `kebun-jiwai-${p!.code}.png`, `${window.location.origin}${shareHref}`, `Kebunku: ${p!.nama} · ${STAGE_NAMES[stage]}. Kamu tanaman apa?`);
      if (out === "downloaded") setNote("Gambar tersimpan dan tautan sudah disalin.");
    } catch {
      setNote("Kartu belum bisa dibuat. Coba sekali lagi, ya.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader />
      <FadeIn className="flex flex-col gap-4 px-5 pb-8 pt-2">
        <section className="pt-4">
          <p className="text-label text-ink/70">Kebunku</p>
          <h1 className="mt-1 text-title text-ink">{p.nama}</h1>
          <p className="mt-1 text-body text-ink/75">{p.julukan}</p>
        </section>

        <Card className="overflow-hidden p-0!">
          <GrowingPlant code={p.code} stage={stage} resting={garden.resting} px={176} practice={practice} scene="hero" />
          <div className="flex flex-col items-center gap-3 px-5 pb-6 pt-4">
            <div className="flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-ink px-3 py-1 text-[13px] font-semibold text-paper">{STAGE_NAMES[stage]}</span>
              {garden.resting && <span className="rounded-full bg-white/70 px-3 py-1 text-[13px] font-medium text-ink">Sedang istirahat</span>}
            </div>
            {step.target && (
              <div className="mt-1 w-full">
                <div className="mb-1.5 flex justify-between text-label text-ink/75">
                  <span>Menuju {STAGE_NAMES[step.target as Exclude<Stage, 0>]}</span>
                  <span className="tabular-nums">{Math.round(step.progress * 100)}%</span>
                </div>
                <ProgressBar value={step.progress} max={1} label={`Progres menuju ${STAGE_NAMES[step.target as Exclude<Stage, 0>]}`} />
              </div>
            )}
            <p className="text-center text-[14px] leading-snug text-ink">{step.text}</p>
          </div>
        </Card>

        {garden.resting && (
          <Card tone="sage" className="flex flex-col gap-3">
            <p className="text-[15px] font-semibold text-ink">Tanamanmu sedang istirahat. Siram lagi lewat satu sesi singkat, yuk.</p>
            {stage >= 4 && <p className="text-[14px] text-ink/80">Mode Penolong dijeda sampai 1 Sesi Penyegaran selesai.</p>}
            <Button href="/lab/penyegaran" icon={<Droplets size={18} strokeWidth={1.5} />}>
              Siram tanamanmu
            </Button>
          </Card>
        )}

        {stage >= 2 && !garden.resting && (
          <div className="grid gap-3">
            {helperModeOpen(garden) && (
              <Button href="/cerita/penolong" icon={<HeartHandshake size={18} strokeWidth={1.5} />}>
                Buka Mode Penolong
              </Button>
            )}
            {stage >= 4 && (
              <Button href="/lab/penyegaran" variant="secondary" icon={<Droplets size={18} strokeWidth={1.5} />}>
                Sesi Penyegaran · 6 putaran
              </Button>
            )}
          </div>
        )}

        <section aria-labelledby="daun" className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <h2 id="daun" className="text-subtitle text-ink">
              Daun latihan
            </h2>
            <span className="text-label text-ink/70">{garden.leaves.length} daun</span>
          </div>
          {leaves.length === 0 ? (
            <Card tone="cream" className="flex items-center justify-between gap-3 p-4">
              <p className="text-[14px] text-ink/80">Setiap skenario Lab yang selesai menumbuhkan satu daun.</p>
              <Button href="/lab" size="sm" variant="soft">
                Ke Lab
              </Button>
            </Card>
          ) : (
            <ul className="flex flex-col gap-2">
              {leaves.slice(0, MAX_LEAVES_SHOWN).map((l) => {
                const blind = leafIsBlindSpot(garden, l);
                return (
                  <li key={l.id} className="flex items-center gap-3 rounded-[18px] bg-white/55 px-4 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: blind ? tint(p.aksen, 0.3) : "rgba(163,177,138,0.35)" }}>
                      <Leaf size={16} strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-ink">{getScenarioMeta(l.scenarioId)?.judul ?? l.scenarioId}</span>
                      <span className="block text-label text-ink/70">
                        {tanggal(l.at)}
                        {l.refresh ? " · Sesi Penyegaran" : blind ? " · blind spot" : ""}
                      </span>
                    </span>
                    <span className="text-[14px] font-semibold tabular-nums text-ink">{l.skor}</span>
                  </li>
                );
              })}
              {leaves.length > MAX_LEAVES_SHOWN && (
                <li className="text-center text-label text-ink/70">+{leaves.length - MAX_LEAVES_SHOWN} daun lainnya</li>
              )}
            </ul>
          )}
        </section>

        {garden.journey.length > 0 && (
          <section aria-labelledby="perjalanan" className="flex flex-col gap-2">
            <h2 id="perjalanan" className="text-subtitle text-ink">
              Perjalananmu
            </h2>
            <Card tone="cream" className="flex flex-col gap-2 p-4">
              {garden.journey.map((j) => (
                <p key={j.at} className="flex items-center justify-between gap-2 text-[14px] text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    {getPlant(j.from)?.nama} <ArrowRight size={14} strokeWidth={1.5} aria-label="menjadi" /> {getPlant(j.to)?.nama}
                  </span>
                  <span className="text-label text-ink/70">{tanggal(j.at)}</span>
                </p>
              ))}
            </Card>
          </section>
        )}

        {stage >= 4 &&
          (requiz ? (
            <Button href="/kuis" variant="ghost" icon={<RotateCcw size={16} strokeWidth={1.5} />}>
              Kuis ulang
            </Button>
          ) : (
            opensAt && <p className="text-center text-label text-ink/70">Kuis ulang terbuka lagi {tanggal(opensAt.toISOString())}.</p>
          ))}

        <Button block size="lg" disabled={busy} onClick={share} icon={<Share2 size={18} strokeWidth={1.5} />}>
          {busy ? "Menyiapkan…" : "Bagikan kebunku"}
        </Button>
        {note && (
          <p role="status" className="-mt-2 text-center text-label text-ink/75">
            {note}
          </p>
        )}

        {configured &&
          (loggedIn ? (
            <p className="text-center text-label text-ink/70">Kebunmu tersimpan di akunmu.</p>
          ) : (
            <Card tone="cream" className="flex flex-col gap-3">
              <p className="text-[15px] font-semibold text-ink">Simpan kebunmu</p>
              <MagicLogin redirectPath="/kebun" note="Kebunmu sekarang hanya ada di perangkat ini. Masuk dengan email supaya tidak hilang." />
            </Card>
          ))}

        {simulationAllowed && <SimulasiWaktu onChange={refresh} />}
      </FadeIn>

      {/* kartu 9:16 untuk PNG (di luar layar) */}
      <div aria-hidden className="pointer-events-none fixed -left-[2000px] top-0 w-[390px] px-5">
        <ResultCard
          ref={cardRef}
          id="kartu-kebun"
          plant={p}
          result={{ code: p.code, radar, bateraiEmpati: radar.bts }}
          userStage={stage}
          avatarStage={stage}
          resting={garden.resting}
        />
      </div>
      <span className="sr-only">{stageLabel(stage)}</span>
    </>
  );
}

/** Khusus pengujian: majukan jam perangkat untuk mencoba istirahat 150 hari / kuis ulang 30 hari. */
function SimulasiWaktu({ onChange }: { onChange: () => void }) {
  const [days, setDays] = useState(() => simulatedOffsetDays());
  const set = (d: number | null) => {
    setSimulatedOffsetDays(d);
    setDays(d ?? 0);
    onChange();
  };
  return (
    <Card tone="cream" className="flex flex-col gap-2 p-4">
      <p className="text-label font-semibold text-ink">Simulasi waktu (pengujian) · +{days} hari</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="soft" onClick={() => set(days + 30)}>
          +30 hari
        </Button>
        <Button size="sm" variant="soft" onClick={() => set(days + 151)}>
          +151 hari
        </Button>
        <Button size="sm" variant="ghost" onClick={() => set(null)}>
          Reset
        </Button>
      </div>
    </Card>
  );
}
