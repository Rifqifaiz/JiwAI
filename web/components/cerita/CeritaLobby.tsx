"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, HeartHandshake, Leaf, Moon, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlantAvatar } from "@/components/plants/PlantAvatar";
import { Button, Card, Chip, SoftNotice } from "@/components/ui";
import { CERITA_TOPICS, DEMO_KEY_PREFIX, SEEKER_KEY_STORAGE, type CeritaTopic } from "@/data/cerita";
import { getApi, postApi, type FailStatus } from "@/lib/api";
import { useGarden } from "@/lib/garden";
import { useLang } from "@/lib/i18n";
import { localizeCeritaTopic } from "@/lib/i18n/enData";
import { fadeUp } from "@/lib/motion";
import { piketConfig, piketLabel } from "@/lib/piket";

interface Status {
  open: boolean;
  label: string;
  helpersOnline: number;
  configured: boolean;
}

/** Lobi Co-Pilot Empati: buka 24 jam (mode prototipe) + jalur curhat & coba jadi penolong. */
export function CeritaLobby() {
  const router = useRouter();
  const { lang, isEn } = useLang();
  const { garden } = useGarden();
  const [status, setStatus] = useState<Status>(() => {
    const cfg = piketConfig();
    return {
      open: cfg.selaluBuka,
      label: piketLabel(cfg),
      helpersOnline: 0,
      configured: false,
    };
  });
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
    setFail(null);

    if (!status.configured) {
      sessionStorage.setItem(SEEKER_KEY_STORAGE, `${DEMO_KEY_PREFIX}${topic}`);
      router.push("/cerita/sesi");
      return;
    }

    setBusy(true);
    const res = await postApi<{ key: string }>("/api/copilot/queue", { topic });
    setBusy(false);
    if (!res.ok) {
      if (res.status === "closed") setStatus((s) => ({ ...s, open: false }));
      else setFail(res.status);
      return;
    }
    sessionStorage.setItem(SEEKER_KEY_STORAGE, res.data.key);
    router.push("/cerita/sesi");
  }

  const open = status.open;
  const plantCode = garden?.plantCode ?? "R-T-H-G";
  const statusLabel = isEn
    ? status.label.includes("24")
      ? "Open 24/7 · Prototype"
      : status.label
    : status.label;

  return (
    <>
      <PageHeader />
      <div className="flex flex-1 flex-col px-5 pb-8">
        <section className="pt-6 pb-6">
          <p className="text-label text-ink/70">{isEn ? "Story Space" : "Ruang Cerita"}</p>
          <h1 className="mt-1 text-title text-ink">{isEn ? "Empathy Co-Pilot" : "Co-Pilot Empati"}</h1>
          <p className="mt-2 text-body text-ink/75">
            {isEn
              ? "Try anonymous peer sharing or step in as a Peer Guard assisted by your mini AI plant."
              : "Coba langsung curhat anonim atau berperan jadi Penjaga Sebaya dengan bantuan tanaman kecil AI."}
          </p>
        </section>

        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="open" variants={fadeUp} initial="hidden" animate="show" exit="exit" className="flex flex-col gap-5">
              <Card className="flex items-center gap-4">
                <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-sage/40">
                  <Users size={20} strokeWidth={1.5} aria-hidden />
                  <span className="absolute right-0.5 top-0.5 size-2.5 rounded-full bg-sage ring-2 ring-paper" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-ink">{isEn ? "Open all day" : "Buka seharian penuh"}</p>
                  <p className="text-label text-ink/70">
                    {statusLabel} ·{" "}
                    {status.configured
                      ? status.helpersOnline > 0
                        ? isEn
                          ? `${status.helpersOnline} peer guards ready`
                          : `${status.helpersOnline} penjaga siap`
                        : isEn
                          ? "a peer guard will join shortly"
                          : "penjaga segera bergabung"
                      : isEn
                        ? "ready to try anytime"
                        : "siap dicoba kapan saja"}
                  </p>
                </div>
              </Card>

              <div>
                <p className="mb-3 text-[15px] font-semibold text-ink">
                  {isEn ? "What would you like to talk about?" : "Mau ngobrol soal apa?"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {CERITA_TOPICS.map((t) => (
                    <Chip key={t} as="button" active={topic === t} onClick={() => setTopic(t)}>
                      {localizeCeritaTopic(t, lang)}
                    </Chip>
                  ))}
                </div>
              </div>

              {fail && <SoftNotice status={fail} onRetry={start} />}

              <Button size="lg" block disabled={!topic || busy} onClick={start}>
                {busy ? (isEn ? "Preparing…" : "Menyiapkan…") : isEn ? "Start chatting" : "Mulai ngobrol"}
              </Button>
              <p className="-mt-2 text-center text-label text-ink/70">
                {isEn
                  ? "Your identity stays private. Chat messages are never stored."
                  : "Identitasmu tidak ditampilkan. Isi obrolan tidak disimpan."}
              </p>

              {/* Jalur langsung untuk mencoba peran Penjaga Sebaya + Tanaman Kecil AI */}
              <Link
                href="/cerita/penolong"
                className="glass mt-2 flex items-center gap-3.5 rounded-card border border-white/80 p-4 shadow-soft transition-all duration-200 ease-calm hover:bg-white/75 active:scale-[0.98]"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sage/30">
                  <PlantAvatar code={plantCode} stage={4} px={38} className="plant-idle -translate-y-0.5" title="AI Co-Pilot Plant" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[14.5px] font-semibold text-ink">
                    <span>{isEn ? "Try being a Peer Guard" : "Coba jadi Penjaga Sebaya"}</span>
                    <Sparkles size={13} strokeWidth={1.75} className="text-ink/70" aria-hidden />
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-ink/75">
                    {isEn
                      ? "Reply to a friend's story with gentle AI suggestions from your mini plant."
                      : "Jawab curhatan teman dengan bantuan saran dari tanaman kecil AI."}
                  </p>
                </div>
                <ArrowRight size={18} strokeWidth={1.75} className="shrink-0 text-ink/60" aria-hidden />
              </Link>
            </motion.div>
          ) : (
            <motion.div key="closed" variants={fadeUp} initial="hidden" animate="show" exit="exit" className="flex flex-col gap-4">
              <Card className="flex flex-col items-center gap-3 py-8 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-white/70">
                  <Moon size={24} strokeWidth={1.5} aria-hidden />
                </span>
                <p className="text-subtitle text-ink">{isEn ? "Story space is closed" : "Ruang cerita sedang tutup"}</p>
                <p className="text-body text-ink/75">
                  {isEn ? `Open during ${statusLabel}.` : `Buka pukul ${statusLabel}.`}
                </p>
              </Card>
              <Button href="/reda" variant="secondary" size="lg" block icon={<Leaf size={18} strokeWidth={1.5} />}>
                {isEn ? "Unwind in Calm Space" : "Tenangkan diri di Ruang Reda"}
              </Button>
              <Link
                href="/cerita/penolong"
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 text-label text-ink/70 underline-offset-2 hover:underline"
              >
                <HeartHandshake size={14} strokeWidth={1.5} aria-hidden />{" "}
                {isEn ? "Enter as a Peer Guard" : "Masuk sebagai Penjaga Sebaya"}
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
