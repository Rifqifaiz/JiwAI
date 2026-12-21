/**
 * Agen A — Persona Teman. Alur per putaran:
 * 1) verifikasi state → 2) Radar Krisis (mode "self") → 3) nilai perubahan keterbukaan
 * → 4) stream balasan persona → 5) tutup stream dengan state baru bertanda tangan.
 */
import { z } from "zod";
import { LAB_MAX_TURNS, LAB_REFRESH_TURNS, getScenarioMeta } from "@/data/scenarioMeta";
import { scenarioScripts } from "@/data/scenarios";
import { LAB_OPENNESS_SYSTEM } from "@/lib/prompts/labOpenness";
import { labPersonaSystem } from "@/lib/prompts/labPersona";
import { AiError, STREAM_ERROR, aiJSON, aiStream } from "@/lib/server/claude";
import { guardText } from "@/lib/server/guard";
import { badRequest, crisis, limited, readBody, streamResponse, unavailable, unverified } from "@/lib/server/http";
import { newLabState, readLabState, signLabState, turnsOf, type LabState } from "@/lib/server/labState";
import { rateLimit } from "@/lib/server/rateLimit";
import { aiConfigured } from "@/lib/server/claude";
import type { ScenarioId } from "@/lib/types";

const Body = z.object({
  scenarioId: z.string(),
  state: z.string().optional(),
  message: z.string().trim().min(1).max(800),
  refresh: z.boolean().optional(),
  lang: z.enum(["id", "en"]).optional(),
});

const Openness = z.object({ arah: z.enum(["naik", "tetap", "turun"]) });

const STATE_MARK = "\u0000__STATE__:";

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!rateLimit(req, "lab-chat", 30)) return limited();
  const body = await readBody(req, Body);
  if (!body || !getScenarioMeta(body.scenarioId)) return badRequest();
  if (!aiConfigured()) return unavailable();

  const scenarioId = body.scenarioId as ScenarioId;
  const state: LabState | null = body.state ? readLabState(body.state) : newLabState(scenarioId, !!body.refresh);
  if (!state || state.scenarioId !== scenarioId) return badRequest();
  if (turnsOf(state) >= (state.refresh ? LAB_REFRESH_TURNS : LAB_MAX_TURNS)) return badRequest();

  // Radar hanya untuk pernyataan pengguna tentang dirinya sendiri (pengguna berperan sebagai penolong)
  const g = await guardText([body.message], { mode: "self" });
  if (g === "crisis") return crisis();
  if (g === "unverified") return unverified();

  const script = scenarioScripts[scenarioId];
  const history = state.transcript
    .slice(-8)
    .map((t) => `${t.from === "penolong" ? "PENOLONG" : "TEMAN"}: ${t.text}`)
    .join("\n");

  // Lapis penilai keterbukaan; bila gagal, keterbukaan tetap (tidak menghentikan latihan)
  let delta = 0;
  try {
    const o = await aiJSON(Openness, {
      system: LAB_OPENNESS_SYSTEM,
      messages: [{ role: "user", content: `Percakapan sebelumnya:\n${history}\n\nPesan TERAKHIR penolong:\n${body.message}` }],
      effort: "low",
      maxTokens: 2000,
      timeoutMs: 12_000,
    });
    delta = o.arah === "naik" ? 1 : o.arah === "turun" ? -1 : 0;
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
  }

  const next: LabState = {
    ...state,
    keterbukaan: Math.max(0, Math.min(5, state.keterbukaan + delta)),
    transcript: [...state.transcript, { from: "penolong", text: body.message }],
  };

  // Persona: penolong = "user", teman = "assistant"; pesan pertama harus "user"
  const messages = [
    { role: "user" as const, content: "(mulai obrolan)" },
    ...next.transcript.map((t) => ({ role: t.from === "penolong" ? ("user" as const) : ("assistant" as const), content: t.text })),
  ];

  const upstream = aiStream({ system: labPersonaSystem(script, next.keterbukaan, body.lang ?? "id"), messages, effort: "low", maxTokens: 3000 });
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  let reply = "";
  let failed = false;

  const out = upstream.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        const s = dec.decode(chunk, { stream: true });
        if (s.includes(STREAM_ERROR)) failed = true;
        else reply += s;
        controller.enqueue(chunk);
      },
      flush(controller) {
        if (failed || !reply.trim()) return;
        try {
          const final: LabState = { ...next, transcript: [...next.transcript, { from: "teman", text: reply.trim() }] };
          controller.enqueue(enc.encode(STATE_MARK + signLabState(final)));
        } catch {
          console.error("[JiwAI] Gagal menandatangani state Lab (pastikan APP_SIGNING_SECRET terisi min. 32 karakter).");
          controller.enqueue(enc.encode(STREAM_ERROR));
        }
      },
    })
  );
  return streamResponse(out);
}

