"use client";
import { Bot } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { useCrisis } from "@/components/layout/CrisisProvider";
import { Button, ChatInput, ChatList, SoftNotice } from "@/components/ui";
import { LAB_MAX_TURNS, LAB_MIN_TURNS, LAB_REFRESH_TURNS, type ScenarioMeta } from "@/data/scenarioMeta";
import { postApi, streamApi, type FailStatus } from "@/lib/api";
import { detectCrisis } from "@/lib/crisisRadar";
import { recordLeaf } from "@/lib/garden";
import { useLang } from "@/lib/i18n";
import { localizeScenarioMeta } from "@/lib/i18n/enData";
import { clearRefreshPick } from "./RefreshSession";
import type { PracticeLeaf } from "@/lib/growth";
import { REFRESH_KEY, readSession, saveProgress, saveRapor, saveSession, type StoredRapor } from "@/lib/labStore";
import type { ChatMessage } from "@/lib/types";

const STATE_MARK = "\u0000__STATE__:";
let seq = 0;
const mid = () => `l${Date.now()}${++seq}`;

/**
 * Roleplay Lab: Agen A membalas (stream), state sesi dijaga server sebagai token bertanda tangan.
 * Setelah 12 putaran atau "Selesai" (≥6 putaran) → Agen B menilai.
 * Sesi Penyegaran (`refresh`): skenario acak, 6 putaran, menyiram tanaman yang istirahat.
 * Setiap rapor menumbuhkan satu daun latihan di Kebunku.
 */
export function RoleplayView({ scenario: rawScenario, refresh = false }: { scenario: ScenarioMeta; refresh?: boolean }) {
  const { lang, isEn } = useLang();
  const scenario = localizeScenarioMeta(rawScenario, lang);
  const sessionKey = refresh ? REFRESH_KEY : scenario.id;
  const maxTurns = refresh ? LAB_REFRESH_TURNS : LAB_MAX_TURNS;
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

  // lanjutkan sesi yang belum selesai di tab ini (atau sinkronkan pembuka dengan bahasa aktif)
  useEffect(() => {
    const s = readSession(sessionKey);
    if (s) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- baca penyimpanan browser setelah hidrasi
      setToken(s.token);
      setMessages(s.messages);
    } else {
      setMessages([{ id: "p0", from: "them", text: scenario.pembuka }]);
    }
  }, [sessionKey, scenario.pembuka]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  function lock() {
    setLocked(true);
    setFail("crisis");
    saveSession(sessionKey, null);
    openCrisis();
  }

  async function send() {
    const text = draft.trim();
    if (!text || busy || locked || putaran >= maxTurns) return;
    // Pengguna berperan sebagai penolong: Radar hanya memeriksa pernyataan tentang dirinya sendiri
    if (detectCrisis(text, { mode: "self" }).flagged) return lock();

    const before = messages;
    const history: ChatMessage[] = [...messages, { id: mid(), from: "me", text }];
    setMessages(history);
    setDraft("");
    setBusy("chat");
    setFail(null);
    const replyId = mid();
    const res = await streamApi(
      "/api/lab/chat",
      { scenarioId: scenario.id, state: token, message: text, lang, ...(refresh && !token ? { refresh: true } : {}) },
      (shown) => setMessages([...history, { id: replyId, from: "them", text: shown }])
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
    saveSession(sessionKey, { token: newToken, messages: next as { id: string; from: "me" | "them"; text: string }[] });
    if (next.filter((m) => m.from === "me").length >= maxTurns) void evaluate(newToken);
  }

  async function evaluate(t = token) {
    if (!t || busy === "eval") return;
    setBusy("eval");
    setFail(null);
    const res = await postApi<Omit<StoredRapor, "at"> & { leaf?: PracticeLeaf }>("/api/lab/evaluate", { state: t, lang });
    setBusy(null);
    if (!res.ok) return setFail(res.status);
    const { leaf, ...rapor } = res.data;
    saveRapor({ ...rapor, refresh: !!rapor.refresh, at: new Date().toISOString() });
    if (!rapor.refresh) saveProgress(scenario.id, { skor: rapor.rapor.skorTotal, lulus: rapor.lulus });
    if (leaf) recordLeaf(leaf);
    saveSession(sessionKey, null);
    if (rapor.refresh) clearRefreshPick();
    router.push(rapor.refresh ? "/lab/penyegaran/rapor" : `/lab/${scenario.id}/rapor`);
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
              <Bot size={12} strokeWidth={1.5} aria-hidden />{" "}
              {isEn ? "AI simulation · not a real person" : "Simulasi AI · bukan orang sungguhan"}
            </p>
          </div>
          <span className="rounded-full bg-white/70 px-3 py-1 text-label tabular-nums text-ink" aria-label={isEn ? `Turn ${putaran} of ${maxTurns}` : `Putaran ${putaran} dari ${maxTurns}`}>
            {putaran}/{maxTurns}
          </span>
        </div>
      </div>

      <div className="flex-1 px-5 py-4">
        {refresh && (
          <p className="mx-auto mb-2 w-fit rounded-full bg-sage/40 px-3 py-1 text-label font-medium text-ink">
            {isEn ? `Refresh Session · ${LAB_REFRESH_TURNS} turns` : `Sesi Penyegaran · ${LAB_REFRESH_TURNS} putaran`}
          </p>
        )}
        <p className="mx-auto mb-5 max-w-[30ch] text-center text-label text-ink/70">{scenario.ringkas}</p>
        <ChatList messages={messages} />
        {busy === "chat" && messages[messages.length - 1]?.from === "me" && (
          <p className="mt-3 text-label text-ink/70">
            {scenario.persona.split(",")[0]} {isEn ? "is typing…" : "sedang mengetik…"}
          </p>
        )}
        {busy === "eval" && (
          <p className="mt-6 text-center text-body text-ink/75">
            {isEn ? "Preparing your empathy report…" : "Menyusun rapormu…"}
          </p>
        )}
        {fail && (
          <div className="mt-5">
            <SoftNotice status={fail} onRetry={putaran >= maxTurns ? () => evaluate() : undefined} />
          </div>
        )}
        <div className="mt-6 flex justify-center">
          {canFinish ? (
            <Button onClick={() => evaluate()} variant="soft" size="sm">
              {isEn ? "Finish & view report" : "Selesai & lihat rapor"}
            </Button>
          ) : (
            !locked &&
            putaran < LAB_MIN_TURNS && (
              <p className="text-label text-ink/70">
                {isEn ? `Report unlocks after ${LAB_MIN_TURNS} turns.` : `Rapor tersedia setelah ${LAB_MIN_TURNS} putaran.`}
              </p>
            )
          )}
        </div>
        <div ref={bottomRef} />
      </div>

      {!locked && putaran < maxTurns && (
        <div className="sticky bottom-0 bg-gradient-to-t from-sage/60 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-4">
          <ChatInput value={draft} onChange={setDraft} onSend={send} disabled={!!busy} maxLength={800} />
        </div>
      )}
    </div>
  );
}
