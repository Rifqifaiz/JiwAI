"use client";
import { Bot } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCrisis } from "@/components/layout/CrisisProvider";
import { Button, ChatInput, ChatList, SoftNotice } from "@/components/ui";
import { LAB_MAX_TURNS, LAB_MIN_TURNS, type ScenarioMeta } from "@/data/scenarioMeta";
import { postApi, streamApi, type FailStatus } from "@/lib/api";
import { detectCrisis } from "@/lib/crisisRadar";
import { readSession, saveProgress, saveRapor, saveSession, type StoredRapor } from "@/lib/labStore";
import type { ChatMessage } from "@/lib/types";

const STATE_MARK = "\u0000__STATE__:";
let seq = 0;
const mid = () => `l${Date.now()}${++seq}`;

/**
 * Roleplay Lab: Agen A membalas (stream), state sesi dijaga server sebagai token bertanda tangan.
 * Setelah 12 putaran atau "Selesai" (≥6 putaran) → Agen B menilai.
 */
export function RoleplayView({ scenario }: { scenario: ScenarioMeta }) {
  const router = useRouter();
  const { openCrisis } = useCrisis();
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "p0", from: "them", text: scenario.pembuka }]);
  const [token, setToken] = useState<string | undefined>();
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState<null | "chat" | "eval">(null);
  const [fail, setFail] = useState<FailStatus | null>(null);
  const [locked, setLocked] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const putaran = messages.filter((m) => m.from === "me").length;

  // lanjutkan sesi yang belum selesai di tab ini
  useEffect(() => {
    const s = readSession(scenario.id);
    if (s) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
      setToken(s.token);
      setMessages(s.messages);
    }
  }, [scenario.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  function lock() {
    setLocked(true);
    setFail("crisis");
    saveSession(scenario.id, null);
    openCrisis();
  }

  async function send() {
    const text = draft.trim();
    if (!text || busy || locked || putaran >= LAB_MAX_TURNS) return;
    // Pengguna berperan sebagai penolong: Radar hanya memeriksa pernyataan tentang dirinya sendiri
    if (detectCrisis(text, { mode: "self" }).flagged) return lock();

    const before = messages;
    const history: ChatMessage[] = [...messages, { id: mid(), from: "me", text }];
    setMessages(history);
    setDraft("");
    setBusy("chat");
    setFail(null);
    const replyId = mid();
    const res = await streamApi("/api/lab/chat", { scenarioId: scenario.id, state: token, message: text }, (shown) =>
      setMessages([...history, { id: replyId, from: "them", text: shown }])
    );
    setBusy(null);
    if (!res.ok) {
      setMessages(before);
      setDraft(text);
      if (res.status === "crisis") return lock();
      return setFail(res.status);
    }
    const [reply, newToken] = res.data.split(STATE_MARK);
    const next: ChatMessage[] = [...history, { id: replyId, from: "them", text: reply.trim() }];
    setMessages(next);
    setToken(newToken);
    saveSession(scenario.id, { token: newToken, messages: next as { id: string; from: "me" | "them"; text: string }[] });
    if (next.filter((m) => m.from === "me").length >= LAB_MAX_TURNS) void evaluate(newToken);
  }

  async function evaluate(t = token) {
    if (!t || busy === "eval") return;
    setBusy("eval");
    setFail(null);
    const res = await postApi<Omit<StoredRapor, "at">>("/api/lab/evaluate", { state: t });
    setBusy(null);
    if (!res.ok) return setFail(res.status);
    saveRapor({ ...res.data, at: new Date().toISOString() });
    saveProgress(scenario.id, { skor: res.data.rapor.skorTotal, lulus: res.data.lulus });
    saveSession(scenario.id, null);
    router.push(`/lab/${scenario.id}/rapor`);
  }

  const canFinish = putaran >= LAB_MIN_TURNS && !busy && !locked;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="sticky top-0 z-20 bg-paper/70 backdrop-blur-md">
        <PageHeader back="/lab" />
        <div className="flex items-center gap-3 px-5 pb-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sage text-[15px] font-semibold text-ink">
            {scenario.persona[0]}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-ink">{scenario.persona}</p>
            <p className="inline-flex items-center gap-1 text-label text-ink/70">
              <Bot size={12} strokeWidth={1.5} aria-hidden /> Simulasi AI · bukan orang sungguhan
            </p>
          </div>
          <span className="rounded-full bg-white/70 px-3 py-1 text-label tabular-nums text-ink" aria-label={`Putaran ${putaran} dari ${LAB_MAX_TURNS}`}>
            {putaran}/{LAB_MAX_TURNS}
          </span>
        </div>
      </div>

      <div className="flex-1 px-5 py-4">
        <p className="mx-auto mb-5 max-w-[30ch] text-center text-label text-ink/70">{scenario.ringkas}</p>
        <ChatList messages={messages} />
        {busy === "chat" && messages[messages.length - 1]?.from === "me" && (
          <p className="mt-3 text-label text-ink/70">{scenario.persona.split(",")[0]} sedang mengetik…</p>
        )}
        {busy === "eval" && <p className="mt-6 text-center text-body text-ink/75">Menyusun rapormu…</p>}
        {fail && (
          <div className="mt-5">
            <SoftNotice status={fail} onRetry={putaran >= LAB_MAX_TURNS ? () => evaluate() : undefined} />
          </div>
        )}
        <div className="mt-6 flex justify-center">
          {canFinish ? (
            <Button onClick={() => evaluate()} variant="soft" size="sm">
              Selesai & lihat rapor
            </Button>
          ) : (
            !locked &&
            putaran < LAB_MIN_TURNS && (
              <p className="text-label text-ink/70">Rapor tersedia setelah {LAB_MIN_TURNS} putaran.</p>
            )
          )}
        </div>
        <div ref={bottomRef} />
      </div>

      {!locked && putaran < LAB_MAX_TURNS && (
        <div className="sticky bottom-0 bg-gradient-to-t from-sage/60 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-4">
          <ChatInput value={draft} onChange={setDraft} onSend={send} disabled={!!busy} maxLength={800} />
        </div>
      )}
    </div>
  );
}
