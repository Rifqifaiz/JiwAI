import { z } from "zod";

/**
 * Utilitas murni untuk adapter OpenAI Chat Completions (tanpa `server-only` agar bisa diuji Vitest).
 * Menangani: pemilihan provider, normalisasi JSON Schema strict OpenAI, pembersihan `null`,
 * penyusunan payload untuk model standar maupun model reasoning, dan parser stream SSE.
 */

export type AiProvider = "gemini" | "openai" | "anthropic";
export type Effort = "low" | "medium" | "high";

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";
export const DEFAULT_OPENAI_BASE_URL = "https://api.openai.com/v1";

/** Tentukan provider aktif dari env. Urutan otomatis: Gemini → OpenAI → Anthropic. */
export function resolveAiProvider(env: Record<string, string | undefined> = process.env): AiProvider | null {
  const explicit = env.AI_PROVIDER?.trim().toLowerCase();
  const hasGemini = Boolean(env.GEMINI_API_KEY?.trim() || env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
  const hasOpenAI = Boolean(env.OPENAI_API_KEY?.trim());
  const hasAnthropic = Boolean(env.ANTHROPIC_API_KEY?.trim() && env.CLAUDE_MODEL?.trim());

  if (explicit === "gemini") return hasGemini ? "gemini" : null;
  if (explicit === "openai") return hasOpenAI ? "openai" : null;
  if (explicit === "anthropic") return hasAnthropic ? "anthropic" : null;
  if (hasGemini) return "gemini";
  if (hasOpenAI) return "openai";
  if (hasAnthropic) return "anthropic";
  return null;
}

export function resolveOpenAIConfig(env: Record<string, string | undefined> = process.env) {
  const apiKey = env.OPENAI_API_KEY?.trim() ?? "";
  const model = env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const baseUrl = (env.OPENAI_BASE_URL?.trim() || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, "");
  return { apiKey, model, baseUrl };
}

/** Model reasoning OpenAI memakai `reasoning_effort` dan menolak `temperature` kustom. */
export function isReasoningModel(model: string): boolean {
  const base = (model.trim().toLowerCase().split("/").pop() ?? "").trim();
  if (/^(o1|o3|o4)($|-)/.test(base)) return true;
  if (/^gpt-5($|-)/.test(base) && !base.includes("chat")) return true;
  return false;
}

const STRIP_SCHEMA_KEYS = new Set([
  "$schema",
  "minLength",
  "maxLength",
  "minItems",
  "maxItems",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "pattern",
  "format",
  "default",
  "propertyNames",
]);

function makeNullable(node: Record<string, unknown>): Record<string, unknown> {
  if (Array.isArray(node.anyOf)) {
    const hasNull = node.anyOf.some((x) => typeof x === "object" && x !== null && (x as Record<string, unknown>).type === "null");
    return hasNull ? node : { ...node, anyOf: [...node.anyOf, { type: "null" }] };
  }
  return { anyOf: [node, { type: "null" }] };
}

function normalizeSchemaNode(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const src = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(src)) {
    if (STRIP_SCHEMA_KEYS.has(k)) continue;
    if (k === "properties" || k === "items" || k === "anyOf" || k === "oneOf" || k === "required") continue;
    out[k] = v;
  }

  if (src.type === "object" && src.properties && typeof src.properties === "object" && !Array.isArray(src.properties)) {
    const origRequired = new Set(Array.isArray(src.required) ? (src.required as string[]) : []);
    const props: Record<string, unknown> = {};
    for (const [key, propSchema] of Object.entries(src.properties as Record<string, unknown>)) {
      const normalized = normalizeSchemaNode(propSchema);
      props[key] = origRequired.has(key) ? normalized : makeNullable(normalized);
    }
    out.properties = props;
    out.required = Object.keys(props);
    out.additionalProperties = false;
  }

  if (src.items && typeof src.items === "object") {
    out.items = normalizeSchemaNode(src.items);
  }

  if (Array.isArray(src.anyOf)) {
    out.anyOf = src.anyOf.map((branch) => normalizeSchemaNode(branch));
  }

  if (Array.isArray(src.oneOf)) {
    out.anyOf = src.oneOf.map((branch) => normalizeSchemaNode(branch));
  }

  return out;
}

/**
 * Ubah skema Zod v4 menjadi JSON Schema yang patuh aturan OpenAI Structured Outputs (`strict: true`):
 * semua properti wajib masuk `required`, field opsional diubah menjadi nullable, `additionalProperties: false`,
 * dan keyword batas panjang/jumlah yang ditolak strict mode dibersihkan (tetap divalidasi ulang oleh Zod).
 */
export function toOpenAIStrictSchema(schema: z.ZodType): Record<string, unknown> {
  return normalizeSchemaNode(z.toJSONSchema(schema));
}

/** Hapus properti bernilai `null` pada objek agar cocok kembali dengan field `.optional()` Zod. */
export function stripNulls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripNulls);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === null || v === undefined) continue;
      out[k] = stripNulls(v);
    }
    return out;
  }
  return value;
}

/** Ambil string JSON bersih jika model membungkus keluaran dengan pagar markdown ```json. */
export function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

export function buildOpenAIChatBody(opts: {
  model: string;
  system: string;
  messages: AiMessage[];
  effort?: Effort;
  maxTokens: number;
  stream?: boolean;
  jsonSchema?: Record<string, unknown>;
  fallbackJsonObject?: boolean;
}): Record<string, unknown> {
  const reasoning = isReasoningModel(opts.model);
  const body: Record<string, unknown> = {
    model: opts.model,
    messages: [{ role: "system", content: opts.system }, ...opts.messages],
    max_completion_tokens: opts.maxTokens,
  };

  if (reasoning) {
    body.reasoning_effort = opts.effort ?? "low";
  } else {
    body.temperature = opts.jsonSchema || opts.fallbackJsonObject ? 0.2 : 0.7;
  }

  if (opts.stream) body.stream = true;

  if (opts.jsonSchema && !opts.fallbackJsonObject) {
    body.response_format = {
      type: "json_schema",
      json_schema: { name: "jiwai_response", strict: true, schema: opts.jsonSchema },
    };
  } else if (opts.fallbackJsonObject) {
    body.response_format = { type: "json_object" };
  }

  return body;
}

export interface SseParseResult {
  deltas: string[];
  done: boolean;
  refused: boolean;
  rest: string;
}

/** Parse chunk SSE dari OpenAI Chat Completions secara inkremental (aman untuk potongan antar chunk). */
export function parseOpenAISseBuffer(buffer: string): SseParseResult {
  const deltas: string[] = [];
  let done = false;
  let refused = false;
  const lines = buffer.split(/\r?\n/);
  const rest = lines.pop() ?? "";

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload) continue;
    if (payload === "[DONE]") {
      done = true;
      continue;
    }
    try {
      const parsed = JSON.parse(payload) as {
        choices?: Array<{
          delta?: { content?: string | null; refusal?: string | null };
          finish_reason?: string | null;
        }>;
      };
      const choice = parsed.choices?.[0];
      if (!choice) continue;
      if (choice.delta?.refusal || choice.finish_reason === "content_filter") refused = true;
      if (typeof choice.delta?.content === "string" && choice.delta.content.length > 0) {
        deltas.push(choice.delta.content);
      }
    } catch {
      // Abaikan baris SSE yang bukan JSON valid
    }
  }

  return { deltas, done, refused, rest };
}
