import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

/**
 * Klien Claude (hanya di server). API key dibaca SDK dari ANTHROPIC_API_KEY,
 * nama model dari CLAUDE_MODEL — tidak di-hardcode.
 */

export class AiError extends Error {
  constructor(public kind: "unconfigured" | "refusal" | "invalid" | "failed") {
    super(kind);
    this.name = "AiError";
  }
}

export type Effort = "low" | "medium" | "high";
type Msg = Anthropic.Beta.BetaMessageParam;

let client: Anthropic | null = null;

function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new AiError("unconfigured");
  client ??= new Anthropic({ maxRetries: 1 });
  return client;
}

function getModel() {
  const m = process.env.CLAUDE_MODEL;
  if (!m) throw new AiError("unconfigured");
  return m;
}

/**
 * Fallback server-side saat model menolak (stop_reason "refusal").
 * Hanya untuk model yang mendukungnya; matikan dengan CLAUDE_FALLBACKS=off.
 */
const FALLBACK_MODELS = new Set(["claude-fable-5-2", "claude-fable-5-1", "claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5"]);
function fallbackParams(model: string) {
  if (process.env.CLAUDE_FALLBACKS === "off" || !FALLBACK_MODELS.has(model)) return {};
  return { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
}

interface Common {
  system: string;
  messages: Msg[];
  effort?: Effort;
  maxTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

/** Panggilan dengan keluaran JSON tervalidasi zod. Melempar AiError bila gagal/timeout/tak valid. */
export async function aiJSON<S extends z.ZodType>(schema: S, opts: Common): Promise<z.infer<S>> {
  const model = getModel();
  try {
    const res = await getClient().beta.messages.parse(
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

/** Stream teks dari Claude sebagai ReadableStream<Uint8Array>. */
export function aiStream(opts: Common): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        const model = getModel();
        const stream = getClient().beta.messages.stream(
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

export const aiConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY && process.env.CLAUDE_MODEL);
