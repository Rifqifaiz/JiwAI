"use client";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabaseClient";

export type Role = "seeker" | "helper";
export interface WireMsg {
  id: string;
  from: Role;
  text: string;
}

/**
 * Kanal Supabase Realtime *broadcast* untuk satu sesi.
 * Pesan hanya lewat (tidak pernah ditulis ke database).
 */
export function useCopilotChannel(
  channel: string | null,
  handlers: { onMsg: (m: WireMsg) => void; onCrisis: () => void; onEnd: () => void }
) {
  const ref = useRef<RealtimeChannel | null>(null);
  const h = useRef(handlers);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    h.current = handlers;
  });

  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb || !channel) return;
    const ch = sb.channel(`copilot:${channel}`, { config: { broadcast: { self: false, ack: true } } });
    ch.on("broadcast", { event: "msg" }, ({ payload }) => h.current.onMsg(payload as WireMsg))
      .on("broadcast", { event: "crisis" }, () => h.current.onCrisis())
      .on("broadcast", { event: "end" }, () => h.current.onEnd())
      .subscribe((status) => setReady(status === "SUBSCRIBED"));
    ref.current = ch;
    return () => {
      ref.current = null;
      setReady(false);
      void sb.removeChannel(ch);
    };
  }, [channel]);

  const send = useCallback(async (event: "msg" | "crisis" | "end", payload: object = {}) => {
    const res = await ref.current?.send({ type: "broadcast", event, payload });
    return res === "ok";
  }, []);

  return { ready, send };
}
