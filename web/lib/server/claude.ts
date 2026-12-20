import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import {
  buildOpenAIChatBody,
  extractJsonText,
  parseOpenAISseBuffer,
  resolveAiProvider,
  resolveOpenAIConfig,
  stripNulls,
  toOpenAIStrictSchema,
  type AiMessage,
  type AiProvider,
  type Effort,
} from "./openaiHelpers";

/**
 * Klien AI server-only (mendukung OpenAI ChatGPT/GPT sebagai utama & Anthropic Claude sebagai alternatif).
 * Kunci API dan nama model hanya dibaca di server dari environment variables.
 */

export class AiError extends Error {
  constructor(public kind: "unconfigured" | "refusal" | "invalid" | "failed") {
    super(kind);
    this.name = "AiError";
  }
}

export type { AiMessage, AiProvider, Effort };

let anthropicClient: Anthropic | null = null;

function getAnthropicClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new AiError("unconfigured");
  anthropicClient ??= new Anthropic({ maxRetries: 1 });
  return anthropicClient;
}

function getAnthropicModel() {
  const m = process.env.CLAUDE_MODEL;
  if (!m) throw new AiError("unconfigured");
  return m;
}

/**
 * Fallback server-side saat model Claude menolak (stop_reason "refusal").
 * Hanya untuk model yang mendukungnya; matikan dengan CLAUDE_FALLBACKS=off.
 */
const FALLBACK_MODELS = new Set(["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"]);
function fallbackParams(model: string) {
  if (process.env.CLAUDE_FALLBACKS === "off" || !FALLBACK_MODELS.has(model)) return {};
  return { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
}

interface Common {
  system: string;
  messages: AiMessage[];
  effort?: Effort;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

function combinedSignal(timeoutMs: number, external?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutMs);
  return external ? AbortSignal.any([timeout, external]) : timeout;
}

async function fetchOpenAI(body: Record<string, unknown>, timeoutMs: number, signal?: AbortSignal): Promise<Response> {
  const { apiKey, baseUrl } = resolveOpenAIConfig();
  if (!apiKey) throw new AiError("unconfigured");

  const url = `${baseUrl}/chat/completions`;
  let lastErr: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: combinedSignal(timeoutMs, signal),
      });
      if (res.ok) return res;
      // Retry sekali untuk error sementara (429 / 5xx)
      if ((res.status === 429 || res.status >= 500) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 350));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt === 0 && !signal?.aborted) {
        await new Promise((r) => setTimeout(r, 250));
        continue;
      }
    }
  }
  throw lastErr ?? new AiError("failed");
}

async function openaiJSON<S extends z.ZodType>(schema: S, opts: Common): Promise<z.infer<S>> {
  const { model } = resolveOpenAIConfig();
  const timeoutMs = opts.timeoutMs ?? 25_000;
  const maxTokens = opts.maxTokens ?? 4000;
  const jsonSchema = toOpenAIStrictSchema(schema);

  let body = buildOpenAIChatBody({
    model,
    system: opts.system,
    messages: opts.messages,
    effort: opts.effort,
    maxTokens,
    jsonSchema,
  });

  let res = await fetchOpenAI(body, timeoutMs, opts.signal);

  // Bila endpoint kompatibel OpenAI tidak mendukung `json_schema` strict, coba ulang dengan `json_object`
  if (res.status === 400) {
    const errText = await res.text().catch(() => "");
    if (/json_schema|response_format|strict/i.test(errText)) {
      body = buildOpenAIChatBody({
        model,
        system: opts.system,
        messages: opts.messages,
        effort: opts.effort,
        maxTokens,
        fallbackJsonObject: true,
      });
      res = await fetchOpenAI(body, timeoutMs, opts.signal);
    } else {
      console.error("[JiwAI AI] OpenAI bad request:", res.status);
      throw new AiError("failed");
    }
  }

  if (!res.ok) {
    console.error("[JiwAI AI] OpenAI request failed:", res.status);
    throw new AiError("failed");
  }

  const data = (await res.json()) as {
    choices?: Array<{
      message?: { content?: string | null; refusal?: string | null };
      finish_reason?: string | null;
    }>;
  };
  const choice = data.choices?.[0];
  if (!choice) throw new AiError("invalid");
  if (choice.message?.refusal || choice.finish_reason === "content_filter") throw new AiError("refusal");
  const rawContent = choice.message?.content;
  if (!rawContent) throw new AiError("invalid");

  let decoded: unknown;
  try {
    decoded = JSON.parse(extractJsonText(rawContent));
  } catch {
    throw new AiError("invalid");
  }

  const parsed = schema.safeParse(stripNulls(decoded));
  if (!parsed.success) throw new AiError("invalid");
  return parsed.data;
}

/** Panggilan dengan keluaran JSON tervalidasi zod. Melempar AiError bila gagal/timeout/tak valid. */
export async function aiJSON<S extends z.ZodType>(schema: S, opts: Common): Promise<z.infer<S>> {
  const provider = resolveAiProvider();
  if (!provider) throw new AiError("unconfigured");

  if (provider === "openai") {
    try {
      return await openaiJSON(schema, opts);
    } catch (err) {
      if (err instanceof AiError) throw err;
      throw new AiError("failed");
    }
  }

  const model = getAnthropicModel();
  try {
    const res = await getAnthropicClient().beta.messages.parse(
      {
        model,
        max_tokens: opts.maxTokens ?? 8000,
        system: opts.system,
        messages: opts.messages,
        output_config: { effort: opts.effort ?? "low", format: betaZodOutputFormat(schema) },
        ...fallbackParams(model),
      },
      { timeout: opts.timeoutMs ?? 25_000, signal: opts.signal }
    );
    if (res.stop_reason === "refusal") throw new AiError("refusal");
    const parsed = schema.safeParse(res.parsed_output);
    if (!parsed.success) throw new AiError("invalid");
    return parsed.data;
  } catch (err) {
    if (err instanceof AiError) throw err;
    throw new AiError("failed");
  }
}

/** Penanda di akhir stream bila terjadi galat; klien menampilkan pesan lembut. */
export const STREAM_ERROR = "\u0000__JIWAI_ERROR__";

function openaiStream(opts: Common): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        const { model } = resolveOpenAIConfig();
        const body = buildOpenAIChatBody({
          model,
          system: opts.system,
          messages: opts.messages,
          effort: opts.effort,
          maxTokens: opts.maxTokens ?? 2000,
          stream: true,
        });
        const res = await fetchOpenAI(body, opts.timeoutMs ?? 45_000, opts.signal);
        if (!res.ok || !res.body) {
          console.error("[JiwAI AI] OpenAI stream failed:", res.status);
          controller.enqueue(enc.encode(STREAM_ERROR));
          return;
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buffer = "";
        let refused = false;

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += dec.decode(value, { stream: true });
          const parsed = parseOpenAISseBuffer(buffer);
          buffer = parsed.rest;
          if (parsed.refused) refused = true;
          for (const d of parsed.deltas) controller.enqueue(enc.encode(d));
          if (parsed.done) break;
        }
        if (buffer.trim()) {
          const tail = parseOpenAISseBuffer(buffer + "\n");
          if (tail.refused) refused = true;
          for (const d of tail.deltas) controller.enqueue(enc.encode(d));
        }
        if (refused) controller.enqueue(enc.encode(STREAM_ERROR));
      } catch {
        controller.enqueue(enc.encode(STREAM_ERROR));
      } finally {
        controller.close();
      }
    },
  });
}

/** Stream teks dari AI (OpenAI / Claude) sebagai ReadableStream<Uint8Array>. */
export function aiStream(opts: Common): ReadableStream<Uint8Array> {
  const provider = resolveAiProvider();
  if (provider === "openai") return openaiStream(opts);

  const enc = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        if (!provider) {
          controller.enqueue(enc.encode(STREAM_ERROR));
          return;
        }
        const model = getAnthropicModel();
        const stream = getAnthropicClient().beta.messages.stream(
          {
            model,
            max_tokens: opts.maxTokens ?? 4000,
            system: opts.system,
            messages: opts.messages,
            output_config: { effort: opts.effort ?? "low" },
            ...fallbackParams(model),
          },
          { timeout: opts.timeoutMs ?? 45_000, signal: opts.signal }
        );
        for await (const ev of stream) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            controller.enqueue(enc.encode(ev.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(enc.encode(STREAM_ERROR));
      } catch {
        controller.enqueue(enc.encode(STREAM_ERROR));
      } finally {
        controller.close();
      }
    },
  });
}

export const aiProvider = (): AiProvider | null => resolveAiProvider();
export const aiConfigured = () => Boolean(resolveAiProvider());
export const aiModelName = (): string | null => {
  const p = resolveAiProvider();
  if (p === "openai") return resolveOpenAIConfig().model;
  if (p === "anthropic") return process.env.CLAUDE_MODEL?.trim() || null;
  return null;
};
