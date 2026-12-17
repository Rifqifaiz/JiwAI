"use client";
import Link from "next/link";
import { Check, ChevronRight, Clock, Droplets, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, Chip, ProgressBar } from "@/components/ui";
import { scenarioMeta } from "@/data/scenarioMeta";
import { readProgress, readSession, type LabProgress } from "@/lib/labStore";
import { cn } from "@/lib/cn";

/** Daftar skenario + progres sertifikat (dibaca dari perangkat). */
export function LabList() {
  const [progress, setProgress] = useState<LabProgress>({});
  const [running, setRunning] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
    setProgress(readProgress());
    setRunning(Object.fromEntries(scenarioMeta.map((s) => [s.id, !!readSession(s.id)])));
  }, []);

  const selesai = scenarioMeta.filter((s) => progress[s.id]).length;
  const lulus = scenarioMeta.filter((s) => progress[s.id]?.lulus).length;

  return (
    <>
      <Card className="mb-6">
        <div className="flex items-baseline justify-between">
          <p className="text-[14px] font-semibold text-ink">Sertifikat Penjaga Sebaya</p>
          <p className="text-label tabular-nums text-ink/75">
            {selesai} dari {scenarioMeta.length} skenario selesai
          </p>
        </div>
        <ProgressBar value={selesai} max={scenarioMeta.length} className="mt-3" label="Progres skenario" />
        {lulus > 0 && <p className="mt-2 text-label text-ink/75">{lulus} lulus dengan skor ≥80</p>}
      </Card>

      <ul className="flex flex-col gap-3">
        {scenarioMeta.map((s) => {
          const p = progress[s.id];
          const status = p ? "selesai" : running[s.id] ? "berjalan" : "baru";
          return (
            <li key={s.id}>
              <Link
                href={`/lab/${s.id}`}
                className="glass flex items-center gap-4 rounded-card p-4 shadow-soft transition-transform duration-200 ease-calm active:scale-[0.99]"
              >
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", p ? "bg-sage/50" : "bg-white/70")} aria-hidden>
                  {p ? <Check size={18} strokeWidth={1.5} /> : <Play size={16} strokeWidth={1.5} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-ink">{s.judul}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-label text-ink/70">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} strokeWidth={1.5} aria-hidden /> {s.durasi}
                    </span>
                    <span aria-hidden>·</span>
                    <span>{s.tingkat}</span>
                    {p && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="tabular-nums">Skor {p.skor}</span>
                      </>
                    )}
                  </span>
                </span>
                <Chip className={cn(p ? "bg-sage/40" : status === "berjalan" ? "bg-ink text-paper" : "")}>
                  {p ? "Ulangi" : status === "berjalan" ? "Lanjutkan" : "Mulai"}
                </Chip>
                <ChevronRight size={18} strokeWidth={1.5} className="-ml-2 text-ink/50" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>

      <Link
        href="/lab/penyegaran"
        className="mt-4 flex items-center gap-4 rounded-card bg-sage/30 p-4 shadow-soft transition-transform duration-200 ease-calm active:scale-[0.99]"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/70" aria-hidden>
          <Droplets size={18} strokeWidth={1.5} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-ink">Sesi Penyegaran</span>
          <span className="mt-1 block text-label text-ink/70">6 putaran · skenario acak · menyiram tanamanmu</span>
        </span>
        <ChevronRight size={18} strokeWidth={1.5} className="text-ink/50" aria-hidden />
      </Link>
    </>
  );
}
