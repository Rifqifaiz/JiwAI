"use client";
import { motion } from "framer-motion";
import { Leaf, MessageCircleHeart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, Card, SoftNotice } from "@/components/ui";
import { CERITA_TOPICS, DEMO_KEY_PREFIX, SEEKER_KEY_STORAGE, type CeritaTopic } from "@/data/cerita";
import { getApi, postApi, type FailStatus } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { fadeUp } from "@/lib/motion";
import { QUEUE_REDA_OFFER_MS } from "@/lib/piket";
import { ChatRoom, type EndReason } from "./ChatRoom";
import { PrototypeChatRoom } from "./PrototypeChatRoom";

type Queue =
  | { status: "waiting"; position: number; createdAt: string }
  | { status: "active"; channel: string; matchedAt: string; topic: string }
  | { status: "ended"; channel: null; matchedAt: string | null; topic: string };

type View =
  | { kind: "loading" }
  | { kind: "none" }
  | { kind: "demo"; topic: CeritaTopic }
  | { kind: "fail"; status: FailStatus }
  | { kind: "queue"; q: Queue }
  | { kind: "ended"; reason: EndReason };

/** Sisi pencari cerita: antrean → chat realtime (atau simulasi prototipe) → selesai. */
export function CeritaSession() {
  const router = useRouter();
  const { isEn } = useLang();
  const [key, setKey] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: "loading" });
  const [now, setNow] = useState(0);

  useEffect(() => {
    const k = sessionStorage.getItem(SEEKER_KEY_STORAGE);
    if (!k) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setView({ kind: "none" });
      return;
    }
    if (k.startsWith(DEMO_KEY_PREFIX)) {
      const rawTopic = k.slice(DEMO_KEY_PREFIX.length) as CeritaTopic;
      const validTopic = CERITA_TOPICS.includes(rawTopic) ? rawTopic : CERITA_TOPICS[0];
      setView({ kind: "demo", topic: validTopic });
      return;
    }
    setKey(k);
  }, []);

  const waiting = view.kind === "queue" && view.q.status === "waiting";
  const polling = view.kind === "loading" || waiting;

  // polling antrean selama menunggu (mode Supabase)
  useEffect(() => {
    if (!key || !polling) return;
    let alive = true;
    const poll = async () => {
      const res = await getApi<Queue>(`/api/copilot/queue?t=${encodeURIComponent(key)}`);
      if (!alive) return;
      if (!res.ok) {
        if (res.status === "not_found" || res.status === "error") return void setView({ kind: "none" });
        return void setView({ kind: "fail", status: res.status });
      }
      if (res.data.status === "ended") {
        sessionStorage.removeItem(SEEKER_KEY_STORAGE);
        return void setView({ kind: "ended", reason: "other" });
      }
      setView({ kind: "queue", q: res.data });
      setNow(Date.now());
    };
    void poll();
    const t = window.setInterval(poll, 4000);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, [key, polling]);

  async function cancel() {
    if (key) await postApi("/api/copilot/end", { key });
    sessionStorage.removeItem(SEEKER_KEY_STORAGE);
    router.push("/cerita");
  }

  if (view.kind === "demo")
    return (
      <PrototypeChatRoom
        role="seeker"
        topic={view.topic}
        onEnded={(reason) => {
          sessionStorage.removeItem(SEEKER_KEY_STORAGE);
          setView({ kind: "ended", reason });
        }}
      />
    );

  if (view.kind === "queue" && view.q.status === "active" && key)
    return (
      <ChatRoom
        role="seeker"
        sessionKey={key}
        channel={view.q.channel}
        matchedAt={view.q.matchedAt}
        topic={view.q.topic}
        onEnded={(reason) => {
          sessionStorage.removeItem(SEEKER_KEY_STORAGE);
          setView({ kind: "ended", reason });
        }}
      />
    );

  return (
    <>
      <PageHeader back="/cerita" />
      <div className="flex flex-1 flex-col px-5 pb-8 pt-6">
        {view.kind === "loading" && <Card className="h-40 animate-pulse" aria-label="Memuat" />}

        {view.kind === "none" && (
          <Centered
            title={isEn ? "No active session" : "Belum ada sesi"}
            text={isEn ? "Pick a topic in the lobby to start chatting." : "Pilih topik di lobi untuk mulai ngobrol."}
          >
            <Button href="/cerita" size="lg" block>
              {isEn ? "Back to Story Space lobby" : "Ke lobi Ruang Cerita"}
            </Button>
          </Centered>
        )}

        {view.kind === "fail" && <SoftNotice status={view.status} onRetry={() => router.refresh()} />}

        {view.kind === "queue" && view.q.status === "waiting" && (
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="flex flex-col gap-4">
            <Card className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-sage/40">
                <MessageCircleHeart size={26} strokeWidth={1.5} aria-hidden />
              </span>
              <p className="text-subtitle text-ink">{isEn ? "Waiting for a Peer Guard" : "Menunggu Penjaga Sebaya"}</p>
              <p className="text-body text-ink/75" aria-live="polite">
                {isEn ? "Your queue position: " : "Posisimu di antrean: "}
                <span className="font-semibold text-ink">{view.q.position}</span>
              </p>
              <p className="text-label text-ink/70">
                {isEn ? "Take a slow breath. We'll connect you as soon as someone is ready." : "Tarik napas pelan. Kami kabari begitu ada yang siap."}
              </p>
            </Card>
            {now > 0 && now - new Date(view.q.createdAt).getTime() > QUEUE_REDA_OFFER_MS && (
              <motion.div variants={fadeUp} initial="hidden" animate="show">
                <Card tone="sage" className="flex flex-col gap-3">
                  <p className="text-[14px] leading-snug text-ink">
                    {isEn
                      ? "The queue is a bit busy right now. Want to unwind in 7-Min Calm Space while you wait?"
                      : "Antreannya agak lama malam ini. Sambil menunggu, mau menenangkan diri dulu di Ruang Reda?"}
                  </p>
                  <Button href="/reda" variant="soft" size="sm" icon={<Leaf size={16} strokeWidth={1.5} />}>
                    {isEn ? "Open Calm Space" : "Buka Ruang Reda"}
                  </Button>
                </Card>
              </motion.div>
            )}
            <Button variant="ghost" size="sm" onClick={cancel}>
              {isEn ? "Leave queue" : "Batalkan antrean"}
            </Button>
          </motion.div>
        )}

        {view.kind === "ended" && (
          <Centered
            title={
              view.reason === "crisis"
                ? isEn
                  ? "Session paused for your safety"
                  : "Sesi dijeda demi keselamatanmu"
                : isEn
                  ? "Session ended"
                  : "Sesi sudah selesai"
            }
            text={
              view.reason === "crisis"
                ? isEn
                  ? "Professional support is always here. You can open the Crisis Card anytime from the top right."
                  : "Bantuan profesional selalu ada. Kartu Krisis bisa kamu buka kapan saja dari tombol di kanan atas."
                : view.reason === "timeout"
                  ? isEn
                    ? "The 30-minute session has ended. Thank you for sharing—chat messages have been cleared."
                    : "Waktu 30 menit sudah habis. Terima kasih sudah bercerita. Isi obrolan sudah dihapus."
                  : isEn
                    ? "Thank you for sharing. All chat messages have been cleared from your device."
                    : "Terima kasih sudah bercerita. Isi obrolan sudah dihapus dari perangkat."
            }
          >
            <Button href="/reda" variant="secondary" size="lg" block icon={<Leaf size={18} strokeWidth={1.5} />}>
              {isEn ? "Unwind in Calm Space" : "Tenangkan diri di Ruang Reda"}
            </Button>
            <Button href="/beranda" variant="ghost" size="md" block>
              {isEn ? "Back to Home" : "Kembali ke beranda"}
            </Button>
          </Centered>
        )}
      </div>
    </>
  );
}

function Centered({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show" className="flex flex-col gap-4">
      <Card className="flex flex-col items-center gap-2 py-8 text-center">
        <p className="text-subtitle text-ink">{title}</p>
        <p className="text-body text-ink/75">{text}</p>
      </Card>
      {children}
    </motion.div>
  );
}
