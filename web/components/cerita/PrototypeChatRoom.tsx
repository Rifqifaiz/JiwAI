"use client";
import { Bot, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCrisis } from "@/components/layout/CrisisProvider";
import { Button, ChatInput, ChatList, ProgressBar, SoftNotice } from "@/components/ui";
import { type CeritaTopic } from "@/data/cerita";
import { streamApi, type FailStatus } from "@/lib/api";
import { detectCrisis } from "@/lib/crisisRadar";
import { useLang } from "@/lib/i18n";
import { localizeCeritaTopic, localizeHelperOpener, localizeSeekerOpener } from "@/lib/i18n/enData";
import { REMINDER_MINUTE, SESSION_MINUTES } from "@/lib/piket";
import type { ChatMessage } from "@/lib/types";
import type { EndReason } from "./ChatRoom";
import { PlantCoach } from "./PlantCoach";

let seq = 0;
const mid = () => `d${Date.now()}${++seq}`;

/**
 * Ruang chat Co-Pilot Empati mode prototipe (24 jam, tanpa login/Supabase).
 * - role "helper": pengguna mencoba jadi Penjaga Sebaya menjawab curhatan teman simulasi,
 *   dibantu Tanaman Kecil AI (PlantCoach) yang HANYA memberi saran jika pengguna bingung.
 * - role "seeker": pengguna mencoba curhat dengan Penjaga Sebaya simulasi.
 */
export function PrototypeChatRoom({
  role,
  topic,
  onEnded,
}: {
  role: "seeker" | "helper";
  topic: CeritaTopic;
  onEnded: (reason: EndReason) => void;
}) {
  const { lang, isEn } = useLang();
  const { openCrisis } = useCrisis();
  const topicLabel = localizeCeritaTopic(topic, lang);
  const opener = role === "helper" ? localizeHelperOpener(topic, lang) : localizeSeekerOpener(topic, lang);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "sys0",
      from: "system",
      text:
        role === "helper"
          ? isEn
            ? `Prototype Mode · You're acting as a Peer Guard (${topicLabel}). Tap the mini AI plant below anytime you're unsure how to reply.`
            : `Mode Prototipe · Kamu berperan sebagai Penjaga Sebaya (${topicLabel}). Kalau bingung mau jawab apa, ketuk tanaman kecil di bawah ya.`
          : isEn
            ? `Prototype Mode · Connected with a simulated Peer Guard (${topicLabel}). Messages are never stored.`
            : `Mode Prototipe · Kamu terhubung dengan Penjaga Sebaya simulasi (${topicLabel}). Isi obrolan tidak disimpan.`,
    },
    { id: "open0", from: "them", text: opener },
  ]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<FailStatus | null>(null);
  const [radarAlert, setRadarAlert] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(0);
  const reminded = useRef(false);
  const ended = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const tick = () => {
      const min = (Date.now() - startedAt.current) / 60000;
      setElapsed(min);
      if (min >= REMINDER_MINUTE && !reminded.current) {
        reminded.current = true;
        setMessages((p) => [...p, { id: mid(), from: "system", text: "Sesi tersisa 5 menit. Pelan-pelan kita tutup, ya." }]);
      }
      if (min >= SESSION_MINUTES && !ended.current) {
        ended.current = true;
        onEnded("timeout");
      }
    };
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, [onEnded]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  function finish(reason: EndReason) {
    if (ended.current) return;
    ended.current = true;
    if (reason === "crisis") openCrisis();
    onEnded(reason);
  }

  async function send(retryHistory?: ChatMessage[]) {
    if (busy || ended.current) return;
    let history = retryHistory;
    if (!history) {
      const text = draft.trim();
      if (!text) return;
      if (detectCrisis(text, role === "helper" ? { mode: "self" } : {}).flagged) {
        setDraft("");
        return finish("crisis");
      }
      history = [...messages, { id: mid(), from: "me", text }];
      setDraft("");
    }

    setMessages(history);
    setBusy(true);
    setFail(null);
    const replyId = mid();
    const wire = history
      .filter((m): m is ChatMessage & { from: "me" | "them" } => m.from === "me" || m.from === "them")
      .map(({ from, text }) => ({ from, text }));

    const res = await streamApi("/api/copilot/demo", { role, topic, messages: wire, lang }, (full) => {
      setMessages([...history!, { id: replyId, from: "them", text: full }]);
    });

    setBusy(false);
    if (!res.ok) {
      setMessages(history);
      if (res.status === "crisis") return finish("crisis");
      setFail(res.status);
    }
  }

  const menit = Math.min(SESSION_MINUTES, Math.floor(elapsed));
  const lastIsMe = messages[messages.length - 1]?.from === "me";

  // Riwayat berformat seeker/helper untuk Tanaman Kecil AI
  const coachRecent = messages
    .filter((m): m is ChatMessage & { from: "me" | "them" } => m.from === "me" || m.from === "them")
    .map((m) => ({ from: (m.from === "me" ? "helper" : "seeker") as "seeker" | "helper", text: m.text }));

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-20 bg-paper/75 backdrop-blur-md">
        <PageHeader
          back={role === "helper" ? "/cerita/penolong" : "/cerita"}
          left={
            <span className="rounded-full bg-white/70 px-3 py-1.5 text-[13px] font-medium text-ink">
              {role === "seeker" ? "Kamu bercerita" : "Mode Penolong"}
            </span>
          }
        />
        <div className="px-5 pb-3">
          <div className="flex items-center gap-3">
            <ProgressBar value={elapsed} max={SESSION_MINUTES} label="Durasi sesi" />
            <span className="shrink-0 text-label tabular-nums text-ink/70">
              {menit}/{SESSION_MINUTES} {isEn ? "min" : "mnt"}
            </span>
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 text-label text-ink/70">
            {role === "helper" ? (
              <>
                <Sparkles size={12} strokeWidth={1.5} aria-hidden />{" "}
                {isEn ? "24/7 Prototype · Mini AI plant ready to suggest replies" : "Prototipe 24 jam · Tanaman kecil AI siap memberi saran"}
              </>
            ) : (
              <>
                <Bot size={12} strokeWidth={1.5} aria-hidden />{" "}
                {isEn ? "24/7 Prototype · Simulated Peer Guard" : "Prototipe 24 jam · Penjaga Sebaya simulasi"}
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex-1 px-5 py-4">
        <ChatList messages={messages} />
        {busy && lastIsMe && (
          <p className="mt-3 text-label text-ink/70">
            {role === "helper"
              ? isEn
                ? "Friend is typing…"
                : "Teman sedang mengetik…"
              : isEn
                ? "Peer Guard is writing…"
                : "Penjaga Sebaya sedang menulis…"}
          </p>
        )}
        {fail && (
          <div className="mt-4">
            <SoftNotice status={fail} onRetry={() => void send(messages)} />
          </div>
        )}
        <div className="mt-6 flex justify-center">
          <Button variant="soft" size="sm" onClick={() => finish("self")}>
            {isEn ? "End session" : "Akhiri sesi"}
          </Button>
        </div>
        <div ref={bottomRef} />
      </div>

      <div className="sticky bottom-0 flex flex-col gap-2.5 bg-gradient-to-t from-sage/60 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-3">
        {role === "helper" && radarAlert && (
          <div role="alert" className="rounded-card bg-white/90 p-4 shadow-soft">
            <p className="text-[14px] font-semibold text-crisis">
              {isEn ? "Crisis Radar detected warning signs" : "Radar Krisis menangkap tanda bahaya"}
            </p>
            <p className="mt-1 text-[13px] leading-snug text-ink/80">
              {isEn
                ? "Don't carry this alone. Open the Crisis Card for immediate professional support."
                : "Jangan teruskan sendirian. Buka Kartu Krisis untuk bantuan profesional segera."}
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => finish("crisis")}>
                {isEn ? "Open Crisis Card" : "Buka Kartu Krisis"}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setRadarAlert(false)}>
                {isEn ? "Dismiss" : "Tutup"}
              </Button>
            </div>
          </div>
        )}

        {role === "helper" && !radarAlert && (
          <PlantCoach
            topic={topicLabel}
            recent={coachRecent}
            draft={draft}
            onPick={setDraft}
            onCrisis={() => setRadarAlert(true)}
            disabled={busy}
          />
        )}

        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={() => void send()}
          disabled={busy}
          placeholder={
            role === "helper"
              ? isEn
                ? "Reply warmly…"
                : "Balas dengan hangat…"
              : isEn
                ? "Share at your own pace…"
                : "Ceritakan pelan-pelan…"
          }
        />
      </div>
    </div>
  );
}
