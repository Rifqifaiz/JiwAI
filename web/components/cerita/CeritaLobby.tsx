"use client";
import { AnimatePresence, motion } from "framer-motion";
import { HeartHandshake, Leaf, Moon, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, Card, Chip, SoftNotice } from "@/components/ui";
import { CERITA_TOPICS, SEEKER_KEY_STORAGE, type CeritaTopic } from "@/data/cerita";
import { getApi, postApi, type FailStatus } from "@/lib/api";
import { fadeUp } from "@/lib/motion";

interface Status {
  open: boolean;
  label: string;
  helpersOnline: number;
  configured: boolean;
}

/** Lobi Co-Pilot Empati: status jam piket sungguhan + masuk antrean anonim. */
export function CeritaLobby() {
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [topic, setTopic] = useState<CeritaTopic | null>(null);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<FailStatus | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const res = await getApi<Status>("/api/copilot/status");
      if (alive && res.ok) setStatus(res.data);
    };
    void load();
    const t = window.setInterval(load, 30000);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, []);

  async function start() {
    if (!topic) return;
    setBusy(true);
    setFail(null);
    const res = await postApi<{ key: string }>("/api/copilot/queue", { topic });
    setBusy(false);
    if (!res.ok) {
      if (res.status === "closed") setStatus((s) => (s ? { ...s, open: false } : s));
      else setFail(res.status);
      return;
    }
    sessionStorage.setItem(SEEKER_KEY_STORAGE, res.data.key);
    router.push("/cerita/sesi");
  }

  const open = status?.open ?? false;

  return (
    <>
      <PageHeader />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <section className="pt-6 pb-6">
          <p className="text-label text-ink/70">Ruang Cerita</p>
          <h1 className="mt-1 text-title text-ink">Co-Pilot Empati</h1>
          <p className="mt-2 text-body text-ink/75">Ngobrol anonim dengan Penjaga Sebaya bersertifikat.</p>
        </section>

        {!status ? (
          <Card className="h-[76px] animate-pulse" aria-label="Memuat status" />
        ) : (
          <AnimatePresence mode="wait">
            {open ? (
              <motion.div key="open" variants={fadeUp} initial="hidden" animate="show" exit="exit" className="flex flex-col gap-6">
                <Card className="flex items-center gap-4">
                  <span className="relative grid size-11 place-items-center rounded-full bg-sage/40">
                    <Users size={20} strokeWidth={1.5} aria-hidden />
                    <span className="absolute right-0.5 top-0.5 size-2.5 rounded-full bg-sage ring-2 ring-paper" />
                  </span>
                  <div>
                    <p className="text-[15px] font-semibold text-ink">Jam piket sedang buka</p>
                    <p className="text-label text-ink/70">
                      {status.label} ·{" "}
                      {status.helpersOnline > 0 ? `${status.helpersOnline} penjaga siap` : "penjaga segera bergabung"}
                    </p>
                  </div>
                </Card>

                <div>
                  <p className="mb-3 text-[15px] font-semibold text-ink">Mau ngobrol soal apa?</p>
                  <div className="flex flex-wrap gap-2">
                    {CERITA_TOPICS.map((t) => (
                      <Chip key={t} as="button" active={topic === t} onClick={() => setTopic(t)}>
                        {t}
                      </Chip>
                    ))}
                  </div>
                </div>

                {fail && <SoftNotice status={fail} onRetry={start} />}

                <Button size="lg" block disabled={!topic || busy} onClick={start}>
                  {busy ? "Menyiapkan…" : "Mulai ngobrol"}
                </Button>
                <p className="-mt-3 text-center text-label text-ink/70">
                  Identitasmu tidak ditampilkan ke penolong. Isi obrolan tidak disimpan.
                </p>
              </motion.div>
            ) : (
              <motion.div key="closed" variants={fadeUp} initial="hidden" animate="show" exit="exit" className="flex flex-col gap-4">
                <Card className="flex flex-col items-center gap-3 py-8 text-center">
                  <span className="grid size-14 place-items-center rounded-full bg-white/70">
                    <Moon size={24} strokeWidth={1.5} aria-hidden />
                  </span>
                  <p className="text-subtitle text-ink">Ruang cerita sedang tutup</p>
                  <p className="text-body text-ink/75">Buka pukul {status.label}.</p>
                </Card>
                <Button href="/reda" variant="secondary" size="lg" block icon={<Leaf size={18} strokeWidth={1.5} />}>
                  Tenangkan diri di Ruang Reda
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        <Link
          href="/cerita/penolong"
          className="mt-auto inline-flex min-h-11 items-center justify-center gap-1.5 pt-8 text-label text-ink/70 underline-offset-2 hover:underline"
        >
          <HeartHandshake size={14} strokeWidth={1.5} aria-hidden /> Masuk sebagai Penjaga Sebaya
        </Link>
      </div>
    </>
  );
}
