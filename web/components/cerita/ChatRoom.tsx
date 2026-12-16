"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCrisis } from "@/components/layout/CrisisProvider";
import { Button, ChatInput, ChatList, ProgressBar } from "@/components/ui";
import { postApi } from "@/lib/api";
import { useCopilotChannel, type Role, type WireMsg } from "@/lib/copilot/useChannel";
import { detectCrisis } from "@/lib/crisisRadar";
import { REMINDER_MINUTE, SESSION_MINUTES } from "@/lib/piket";
import { accessToken } from "@/lib/supabaseClient";
import type { ChatMessage } from "@/lib/types";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/cn";

interface Whisper {
  peringatan?: string;
  saran: string;
  contohKalimat?: string;
}
const WARN: Record<string, string> = {
  toxic_positivity: "Hati-hati toxic positivity",
  menghakimi: "Terdengar menghakimi",
  terlalu_cepat_solusi: "Terlalu cepat ke solusi",
  batas_diri: "Jaga batas dirimu",
};

export type EndReason = "self" | "other" | "crisis" | "timeout";

let seq = 0;
const mid = () => `c${Date.now()}${++seq}`;

/**
 * Ruang chat Co-Pilot (dipakai pencari cerita & penolong).
 * - Isi chat hanya di memori kedua perangkat.
 * - Radar Krisis memeriksa pesan keluar & masuk; bila terpicu, kedua pihak menerima Kartu Krisis dan sesi berakhir.
 * - Penolong mendapat Bisikan Pelatih (debounce 800 ms) yang tidak pernah dikirim ke pencari cerita.
 */
export function ChatRoom({
  role,
  sessionKey,
  channel,
  matchedAt,
  topic,
  onEnded,
}: {
  role: Role;
  sessionKey: string;
  channel: string;
  matchedAt: string;
  topic: string;
  onEnded: (reason: EndReason) => void;
}) {
  const { openCrisis } = useCrisis();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "sys0",
      from: "system",
      text: role === "seeker" ? "Kamu terhubung dengan Penjaga Sebaya. Identitasmu tetap anonim." : `Kamu terhubung dengan pencari cerita · ${topic}`,
    },
  ]);
  const [draft, setDraft] = useState("");
  const [whisper, setWhisper] = useState<Whisper | null>(null);
  const [needsReferral, setNeedsReferral] = useState(false);
  const [radarAlert, setRadarAlert] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const ended = useRef(false);
  const reminded = useRef(false);
  const wire = useRef<WireMsg[]>([]);

  const finish = async (reason: EndReason, notifyOther: boolean) => {
    if (ended.current) return;
    ended.current = true;
    if (notifyOther) await send(reason === "crisis" ? "crisis" : "end");
    await postApi("/api/copilot/end", { key: sessionKey, crisis: reason === "crisis", needsReferral: needsReferral || reason === "crisis" });
    if (reason === "crisis") openCrisis();
    onEnded(reason);
  };

  const { ready, send } = useCopilotChannel(channel, {
    onMsg: (m) => {
      // Radar juga memeriksa pesan masuk
      const flagged = detectCrisis(m.text, m.from === "helper" ? { mode: "self" } : {}).flagged;
      if (flagged) return void finish("crisis", true);
      wire.current = [...wire.current, m].slice(-6);
      setMessages((prev) => [...prev, { id: m.id, from: "them", text: m.text }]);
    },
    onCrisis: () => void finish("crisis", false),
    onEnd: () => void finish("other", false),
  });

  // timer sesi (maks 30 menit, pengingat menit 25)
  useEffect(() => {
    const start = new Date(matchedAt).getTime();
    const tick = () => {
      const min = (Date.now() - start) / 60000;
      setElapsed(min);
      if (min >= REMINDER_MINUTE && !reminded.current) {
        reminded.current = true;
        setMessages((p) => [...p, { id: mid(), from: "system", text: "Sesi tersisa 5 menit. Pelan-pelan kita tutup, ya." }]);
      }
      if (min >= SESSION_MINUTES) void finish("timeout", true);
    };
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchedAt]);

  // Bisikan Pelatih (penolong saja), debounce ±800 ms
  useEffect(() => {
    if (role !== "helper" || draft.trim().length < 4) return;
    const t = window.setTimeout(async () => {
      const res = await postApi<Whisper>("/api/copilot/whisper", { key: sessionKey, draft, recent: wire.current }, await accessToken());
      if (res.ok) setWhisper(res.data);
      else if (res.status === "crisis" || res.status === "unverified") setRadarAlert(true);
    }, 800);
    return () => window.clearTimeout(t);
     
  }, [draft, role, sessionKey]);

  async function onSend() {
    const text = draft.trim();
    if (!text || ended.current) return;
    if (detectCrisis(text, role === "helper" ? { mode: "self" } : {}).flagged) {
      setDraft("");
      return void finish("crisis", true);
    }
    const m: WireMsg = { id: mid(), from: role, text };
    const okSent = await send("msg", m);
    if (!okSent) return;
    wire.current = [...wire.current, m].slice(-6);
    setMessages((prev) => [...prev, { id: m.id, from: "me", text }]);
    setDraft("");
    setWhisper(null);
  }

  const menit = Math.min(SESSION_MINUTES, Math.floor(elapsed));

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-20 bg-paper/70 backdrop-blur-md">
        <PageHeader
          left={
            <span className="rounded-full bg-white/60 px-3 py-1.5 text-[13px] font-medium text-ink">
              {role === "seeker" ? "Kamu bercerita" : "Mode Penolong"}
            </span>
          }
        />
        <div className="px-5 pb-3">
          <div className="flex items-center gap-3">
            <ProgressBar value={elapsed} max={SESSION_MINUTES} label="Durasi sesi" />
            <span className="shrink-0 text-label tabular-nums text-ink/70">
              {menit}/{SESSION_MINUTES} mnt
            </span>
          </div>
          <p className="mt-2 inline-flex items-center gap-1 text-label text-ink/70">
            <Sparkles size={12} strokeWidth={1.5} aria-hidden /> Penolong dibantu asisten AI
          </p>
        </div>
      </div>

      <div className="flex-1 px-5 py-4">
        <ChatList messages={messages} />
        {!ready && <p className="mt-4 text-center text-label text-ink/70">Menyambungkan…</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {role === "helper" && (
            <button
              type="button"
              aria-pressed={needsReferral}
              onClick={() => setNeedsReferral((v) => !v)}
              className={cn(
                "min-h-11 rounded-full px-4 text-[13px] font-medium transition-colors",
                needsReferral ? "bg-ink text-paper" : "bg-white/60 text-ink"
              )}
            >
              {needsReferral ? "Ditandai perlu rujukan" : "Tandai perlu rujukan"}
            </button>
          )}
          <Button variant="soft" size="sm" onClick={() => finish("self", true)}>
            Akhiri sesi
          </Button>
        </div>
      </div>

      <div className="sticky bottom-0 flex flex-col gap-3 bg-gradient-to-t from-sage/60 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-4">
        {role === "helper" && radarAlert && (
          <div role="alert" className="rounded-card bg-white/85 p-4 shadow-soft">
            <p className="text-[14px] font-semibold text-crisis">Radar Krisis menangkap tanda bahaya</p>
            <p className="mt-1 text-[13px] leading-snug text-ink/80">
              Jangan teruskan sendirian. Kirim Kartu Krisis ke temanmu; sesi akan diakhiri dan ditandai perlu rujukan.
            </p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => finish("crisis", true)}>
                Kirim Kartu Krisis
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setRadarAlert(false)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
        <AnimatePresence>
          {role === "helper" && whisper && !radarAlert && (
            <motion.aside
              variants={fadeUp}
              initial="hidden"
              animate="show"
              exit="exit"
              aria-label="Bisikan Pelatih"
              aria-live="polite"
              className="rounded-card bg-sage/55 p-4 shadow-soft backdrop-blur-md"
            >
              <p className="flex items-center gap-1.5 text-label font-semibold text-ink">
                <Sparkles size={14} strokeWidth={1.5} aria-hidden /> Bisikan Pelatih
                {whisper.peringatan && <span className="font-normal text-ink/80">· {WARN[whisper.peringatan]}</span>}
              </p>
              <p className="mt-1.5 text-[14px] leading-snug text-ink">{whisper.saran}</p>
              {whisper.contohKalimat && (
                <button
                  type="button"
                  onClick={() => setDraft(whisper.contohKalimat!)}
                  className="mt-2 text-left text-[13px] italic leading-snug text-ink/80 underline-offset-2 hover:underline"
                >
                  “{whisper.contohKalimat}”
                </button>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
        <ChatInput
          value={draft}
          onChange={setDraft}
          onSend={onSend}
          disabled={!ready}
          placeholder={role === "helper" ? "Balas dengan hangat…" : "Ceritakan pelan-pelan…"}
        />
      </div>
    </div>
  );
}
