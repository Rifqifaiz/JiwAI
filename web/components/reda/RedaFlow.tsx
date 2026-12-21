"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BatteryLow, BookOpen, Download, Moon, Timer, Users } from "lucide-react";
import { useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCrisis } from "@/components/layout/CrisisProvider";
import { Button, ChatInput, ChatList, SoftNotice, Stepper } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { apiUrl, postApi, streamApi, type FailStatus } from "@/lib/api";
import { detectCrisis } from "@/lib/crisisRadar";
import { cn } from "@/lib/cn";
import { fadeUp } from "@/lib/motion";
import { MAX_REDA_TURNS, type RedaCluster } from "@/data/reda";
import { useLang } from "@/lib/i18n";
import { localizeRedaCluster, localizeRedaOpener } from "@/lib/i18n/enData";
import { downloadBlob, renderPng } from "@/lib/share";
import type { ChatMessage } from "@/lib/types";
import { BreathingSanctuary, RedaAmbientBackdrop } from "./BreathingSanctuary";
import { TensionSlider } from "./TensionSlider";

const CLUSTERS: { id: RedaCluster; Icon: typeof BookOpen }[] = [
  { id: "akademik", Icon: BookOpen },
  { id: "malam", Icon: Moon },
  { id: "sosial", Icon: Users },
  { id: "lelah", Icon: BatteryLow },
];

interface Aksi {
  judul: string;
  detail: string;
}

let idSeq = 0;
const mid = () => `m${++idSeq}`;

/**
 * Ruang Reda 7 Menit. Tanpa login, tanpa jejak:
 * riwayat hanya di state React ini dan hilang saat halaman ditutup.
 */
export function RedaFlow() {
  const { lang, isEn } = useLang();
  const { openCrisis } = useCrisis();
  const [step, setStep] = useState(0);
  const [cluster, setCluster] = useState<RedaCluster | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<FailStatus | null>(null);
  const [locked, setLocked] = useState(false);
  const [aksi, setAksi] = useState<Aksi | null>(null);
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  const cardRef = useRef<HTMLElement>(null);

  const titles = isEn
    ? ["", "What feels heaviest right now?", "Let's untangle it gently", "One tiny step", "A card for you"]
    : ["", "Apa yang paling terasa berat?", "Kita urai pelan-pelan", "Satu langkah kecil", "Kartu untukmu"];
  const userTurns = messages.filter((m) => m.from === "me").length;
  const lastIsAi = messages[messages.length - 1]?.from === "them";

  function lock() {
    setLocked(true);
    setFail("crisis");
    openCrisis();
  }

  function handleFail(status: FailStatus) {
    if (status === "crisis") lock();
    else setFail(status);
  }

  function startDialog() {
    if (!cluster) return;
    setMessages([{ id: mid(), from: "them", text: localizeRedaOpener(cluster, lang) }]);
    setStep(2);
  }

  async function send(retry?: ChatMessage[]) {
    if (!cluster || busy || locked) return;
    let history = retry;
    if (!history) {
      const text = draft.trim();
      if (!text) return;
      // Radar Krisis di klien, sebelum teks dikirim
      if (detectCrisis(text).flagged) {
        setDraft("");
        lock();
        return;
      }
      history = [...messages, { id: mid(), from: "me", text }];
      setDraft("");
    }
    setMessages(history);
    setBusy(true);
    setFail(null);
    const replyId = mid();
    const res = await streamApi(
      "/api/reda",
      { mode: "dialog", cluster, messages: history.map(({ from, text }) => ({ from, text })), lang },
      (full) => setMessages([...history!, { id: replyId, from: "them", text: full }])
    );
    setBusy(false);
    if (!res.ok) {
      setMessages(history);
      handleFail(res.status);
    }
  }

  async function makeAksi() {
    if (!cluster || busy) return;
    setStep(3);
    setBusy(true);
    setFail(null);
    const res = await postApi<Aksi>("/api/reda", {
      mode: "aksi",
      cluster,
      messages: messages.map(({ from, text }) => ({ from, text })),
      lang,
    });
    setBusy(false);
    if (res.ok) setAksi(res.data);
    else handleFail(res.status);
  }

  async function download() {
    if (!cardRef.current) return;
    try {
      downloadBlob(await renderPng(cardRef.current), "jiwai-langkah-kecil.png");
    } catch {
      setFail("error");
    }
  }

  function finish() {
    // metrik anonim opsional: hanya angka + klaster
    if (cluster && before && after) {
      void fetch(apiUrl("/api/metrics"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cluster, before, after }),
        keepalive: true,
      }).catch(() => {});
    }
    setStep(0);
    setCluster(null);
    setMessages([]);
    setAksi(null);
    setBefore(null);
    setAfter(null);
    setFail(null);
    setLocked(false);
  }

  return (
    <div className="relative flex flex-1 flex-col">
      {/* latar suasana botani paling lembut khusus Reda */}
      <RedaAmbientBackdrop />
      <PageHeader onBack={step > 0 && !busy ? () => setStep((s) => (s === 3 ? 2 : s - 1)) : undefined} />

      <div className="flex flex-1 flex-col px-6 pb-8">
        <div className="flex items-center justify-between pt-2">
          <span className="text-label text-ink/70">{isEn ? "No login · never saved" : "Tanpa login · tidak disimpan"}</span>
          {step > 0 && <Stepper total={4} current={step} />}
        </div>

        <AnimatePresence mode="wait">
          <motion.section key={step} variants={fadeUp} initial="hidden" animate="show" exit="exit" className="flex flex-1 flex-col">
            {step === 0 && (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <BreathingSanctuary />
                <h1 className="mt-6 text-title text-ink">{isEn ? "7-Minute Calm Space" : "Ruang Reda 7 Menit"}</h1>
                <p className="mt-2 text-body text-ink/75">
                  {isEn ? "Follow the petals. Breathe in, hold, and release gently." : "Ikuti kelopaknya. Tarik, tahan, lepaskan pelan."}
                </p>
                <div className="mt-7 w-full">
                  <TensionSlider
                    value={before}
                    onChange={setBefore}
                    label={isEn ? "How tense do you feel right now?" : "Seberapa tegang kamu sekarang?"}
                  />
                </div>
                <Button size="lg" block className="mt-5" onClick={() => setStep(1)}>
                  {isEn ? "Start" : "Mulai"}
                </Button>
              </div>
            )}

            {step > 0 && <h1 className="mt-8 text-title text-ink">{titles[step]}</h1>}

            {step === 1 && (
              <>
                <div className="mt-8 grid grid-cols-2 gap-3">
                  {CLUSTERS.map(({ id, Icon }) => {
                    const active = cluster === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCluster(id)}
                        className={cn(
                          "flex min-h-[132px] flex-col justify-between rounded-card p-4 text-left shadow-soft transition-colors duration-200",
                          active ? "bg-sage/45 ring-1 ring-sage" : "bg-white/55 hover:bg-white/75"
                        )}
                      >
                        <Icon size={22} strokeWidth={1.5} aria-hidden />
                        <span className="text-[15px] font-semibold leading-snug text-ink">{localizeRedaCluster(id, lang)}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="min-h-8 flex-1" aria-hidden />
                <Button size="lg" block disabled={!cluster} onClick={startDialog}>
                  {isEn ? "Continue" : "Lanjut"}
                </Button>
              </>
            )}

            {step === 2 && (
              <>
                <ChatList messages={messages} className="mt-6" />
                {busy && !lastIsAi && <p className="mt-3 text-label text-ink/70">{isEn ? "Writing…" : "Sedang menulis…"}</p>}
                {fail && (
                  <div className="mt-4">
                    <SoftNotice status={fail} onRetry={() => send(messages)} />
                  </div>
                )}
                <div className="min-h-8 flex-1" aria-hidden />
                {!locked && (
                  <div className="flex flex-col gap-3">
                    {userTurns < MAX_REDA_TURNS && (
                      <ChatInput
                        value={draft}
                        onChange={setDraft}
                        onSend={() => send()}
                        disabled={busy}
                        placeholder={isEn ? "Write slowly…" : "Tulis pelan-pelan…"}
                      />
                    )}
                    {userTurns >= 2 && lastIsAi && !busy && (
                      <Button size="lg" block variant={userTurns >= MAX_REDA_TURNS ? "primary" : "secondary"} onClick={makeAksi}>
                        {isEn ? "Continue to a tiny step" : "Lanjut ke langkah kecil"}
                      </Button>
                    )}
                  </div>
                )}
              </>
            )}

            {step === 3 && (
              <>
                {busy && (
                  <p className="mt-8 text-body text-ink/75">
                    {isEn ? "Shaping one tiny step for you…" : "Merumuskan langkah kecilmu…"}
                  </p>
                )}
                {fail && !busy && (
                  <div className="mt-8">
                    <SoftNotice status={fail} onRetry={makeAksi} />
                  </div>
                )}
                {aksi && (
                  <div className="mt-8 rounded-card-lg bg-white/65 p-6 shadow-soft">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/40 px-3 py-1 text-label font-medium text-ink">
                      <Timer size={14} strokeWidth={1.5} aria-hidden /> {isEn ? "15 minutes" : "15 menit"}
                    </span>
                    <p className="mt-4 text-subtitle text-ink">{aksi.judul}</p>
                    <p className="mt-2 text-body text-ink/75">{aksi.detail}</p>
                  </div>
                )}
                <div className="min-h-8 flex-1" aria-hidden />
                <Button size="lg" block disabled={!aksi} onClick={() => setStep(4)}>
                  {isEn ? "I'll try this" : "Aku coba"}
                </Button>
              </>
            )}

            {step === 4 && aksi && (
              <>
                {/* Action Card: berisi aksi mikro saja, tanpa isi curhat */}
                <article ref={cardRef} aria-label="Action Card" className="paper-noise mt-8 flex aspect-[4/5] flex-col rounded-card-lg bg-paper p-6 shadow-lift">
                  <Logo size="sm" />
                  <div className="mt-auto flex flex-col gap-5">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sage/40 px-3 py-1 text-label font-medium text-ink">
                      <Timer size={14} strokeWidth={1.5} aria-hidden /> {isEn ? "15 minutes" : "15 menit"}
                    </span>
                    <div>
                      <p className="text-label text-ink/70">{isEn ? "My tiny step" : "Langkah kecilku"}</p>
                      <p className="text-subtitle text-ink">{aksi.judul}</p>
                    </div>
                    <div className="rounded-[16px] bg-sage/35 px-4 py-3">
                      <p className="text-label text-ink/75">{isEn ? "How to begin" : "Cara memulai"}</p>
                      <p className="text-[15px] font-medium text-ink">{aksi.detail}</p>
                    </div>
                  </div>
                </article>
                <div className="mt-6">
                  <TensionSlider
                    value={after}
                    onChange={setAfter}
                    label={isEn ? "How tense do you feel now?" : "Sekarang, seberapa tegang?"}
                  />
                </div>
                <div className="mt-6 flex flex-col gap-3">
                  <Button size="lg" block onClick={download} icon={<Download size={18} strokeWidth={1.5} />}>
                    {isEn ? "Download card" : "Unduh kartu"}
                  </Button>
                  <Button variant="ghost" block onClick={finish}>
                    {isEn ? "Done" : "Selesai"}
                  </Button>
                </div>
              </>
            )}
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  );
}
