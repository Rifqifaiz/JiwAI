import { z } from "zod";
import type { AiMessage } from "./openaiHelpers";

/**
 * Utilitas murni untuk adapter Google Gemini REST API (`generativelanguage.googleapis.com/v1beta`).
 * Tanpa `server-only` agar bisa diuji langsung di Vitest.
 */

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
export const DEFAULT_GEMINI_FALLBACKS = ["gemini-3.5-flash-lite", "gemini-2.5-flash"] as const;
export const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

const SAFETY_SETTINGS = [
  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
];

export function resolveGeminiConfig(env: Record<string, string | undefined> = process.env) {
  const apiKey = (env.GEMINI_API_KEY?.trim() || env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() || "");
  const model = env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const baseUrl = (env.GEMINI_BASE_URL?.trim() || DEFAULT_GEMINI_BASE_URL).replace(/\/+$/, "");

  const rawFallbacks = env.GEMINI_FALLBACK_MODELS?.trim();
  const fallbacks =
    rawFallbacks === "off"
      ? []
      : rawFallbacks
        ? rawFallbacks
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [...DEFAULT_GEMINI_FALLBACKS];

  // Daftar model unik berurutan: model utama dulu, diikuti cadangan free-tier
  const models = Array.from(new Set([model, ...fallbacks]));
  return { apiKey, model, models, baseUrl };
}

const STRIP_GEMINI_SCHEMA_KEYS = new Set(["$schema", "default", "propertyNames"]);

function cleanGeminiSchemaNode(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const src = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(src)) {
    if (STRIP_GEMINI_SCHEMA_KEYS.has(k)) continue;
    if (k === "properties" && v && typeof v === "object" && !Array.isArray(v)) {
      const props: Record<string, unknown> = {};
      for (const [pk, pv] of Object.entries(v as Record<string, unknown>)) {
        props[pk] = cleanGeminiSchemaNode(pv);
      }
      out.properties = props;
      continue;
    }
    if (k === "items" && v && typeof v === "object") {
      out.items = cleanGeminiSchemaNode(v);
      continue;
    }
    if ((k === "anyOf" || k === "oneOf") && Array.isArray(v)) {
      out[k] = v.map((branch) => cleanGeminiSchemaNode(branch));
      continue;
    }
    out[k] = v;
  }

  return out;
}

/** Ubah skema Zod v4 ke JSON Schema standar untuk `generationConfig.responseJsonSchema` Gemini. */
export function toGeminiJsonSchema(schema: z.ZodType): Record<string, unknown> {
  return cleanGeminiSchemaNode(z.toJSONSchema(schema));
}

/** Ubah riwayat pesan menjadi format `contents` Gemini dan gabungkan peran berurutan yang sama. */
export function toGeminiContents(messages: AiMessage[]): Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> {
  const out: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  for (const m of messages) {
    const role: "user" | "model" = m.role === "assistant" ? "model" : "user";
    const last = out[out.length - 1];
    if (last && last.role === role) {
      last.parts.push({ text: m.content });
    } else {
      out.push({ role, parts: [{ text: m.content }] });
    }
  }
  return out;
}

export function buildGeminiBody(opts: {
  system: string;
  messages: AiMessage[];
  maxTokens: number;
  jsonSchema?: Record<string, unknown>;
  jsonOnly?: boolean;
}): Record<string, unknown> {
  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: opts.maxTokens,
    temperature: opts.jsonSchema || opts.jsonOnly ? 0.2 : 0.7,
  };

  if (opts.jsonSchema) {
    generationConfig.responseMimeType = "application/json";
    generationConfig.responseJsonSchema = opts.jsonSchema;
  } else if (opts.jsonOnly) {
    generationConfig.responseMimeType = "application/json";
  }

  return {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: toGeminiContents(opts.messages),
    generationConfig,
    safetySettings: SAFETY_SETTINGS,
  };
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiCandidate {
  content?: { parts?: GeminiPart[] };
  finishReason?: string;
}

interface GeminiPayload {
  candidates?: GeminiCandidate[];
  promptFeedback?: { blockReason?: string };
}

const BLOCK_FINISH_REASONS = new Set(["SAFETY", "RECITATION", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII"]);

/** Ambil teks jawaban nyata (mengabaikan bagian `thought: true` dari model thinking). */
export function extractGeminiResponse(data: GeminiPayload): { text: string; blocked: boolean } {
  if (data.promptFeedback?.blockReason) return { text: "", blocked: true };
  const cand = data.candidates?.[0];
  if (!cand) return { text: "", blocked: false };
  const blocked = Boolean(cand.finishReason && BLOCK_FINISH_REASONS.has(cand.finishReason));
  const text = (cand.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text!)
    .join("");
  return { text, blocked };
}

export interface GeminiSseResult {
  deltas: string[];
  blocked: boolean;
  rest: string;
}

/** Parse chunk SSE dari Gemini `:streamGenerateContent?alt=sse` secara inkremental. */
export function parseGeminiSseBuffer(buffer: string): GeminiSseResult {
  const deltas: string[] = [];
  let blocked = false;
  const lines = buffer.split(/\r?\n/);
  const rest = lines.pop() ?? "";

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      const parsed = JSON.parse(payload) as GeminiPayload;
      const res = extractGeminiResponse(parsed);
      if (res.blocked) blocked = true;
      if (res.text) deltas.push(res.text);
    } catch {
      // Abaikan baris SSE yang bukan JSON valid
    }
  }

  return { deltas, blocked, rest };
}
