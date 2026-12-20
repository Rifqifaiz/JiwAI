import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  DEFAULT_GEMINI_BASE_URL,
  DEFAULT_GEMINI_FALLBACKS,
  DEFAULT_GEMINI_MODEL,
  buildGeminiBody,
  extractGeminiResponse,
  parseGeminiSseBuffer,
  resolveGeminiConfig,
  toGeminiContents,
  toGeminiJsonSchema,
} from "./geminiHelpers";
import { resolveAiProvider } from "./openaiHelpers";

describe("resolveGeminiConfig & provider selection", () => {
  it("memilih gemini secara otomatis bila GEMINI_API_KEY atau GOOGLE_GENERATIVE_AI_API_KEY terisi", () => {
    expect(resolveAiProvider({ GEMINI_API_KEY: "AIza-test" })).toBe("gemini");
    expect(resolveAiProvider({ GOOGLE_GENERATIVE_AI_API_KEY: "AIza-alt" })).toBe("gemini");
    expect(resolveAiProvider({ GEMINI_API_KEY: "AIza-1", OPENAI_API_KEY: "sk-1" })).toBe("gemini");
    expect(resolveAiProvider({ AI_PROVIDER: "openai", GEMINI_API_KEY: "AIza-1", OPENAI_API_KEY: "sk-1" })).toBe("openai");
  });

  it("menyusun daftar model utama dan cadangan free-tier tanpa duplikat", () => {
    const cfg = resolveGeminiConfig({ GEMINI_API_KEY: "AIza-test" });
    expect(cfg).toEqual({
      apiKey: "AIza-test",
      model: DEFAULT_GEMINI_MODEL,
      models: [DEFAULT_GEMINI_MODEL, ...DEFAULT_GEMINI_FALLBACKS],
      baseUrl: DEFAULT_GEMINI_BASE_URL,
    });

    const custom = resolveGeminiConfig({
      GEMINI_API_KEY: "AIza-test",
      GEMINI_MODEL: "gemini-3.5-flash-lite",
      GEMINI_FALLBACK_MODELS: "gemini-3.5-flash-lite, gemini-2.5-flash",
    });
    expect(custom.models).toEqual(["gemini-3.5-flash-lite", "gemini-2.5-flash"]);

    const noFb = resolveGeminiConfig({ GEMINI_API_KEY: "AIza-test", GEMINI_FALLBACK_MODELS: "off" });
    expect(noFb.models).toEqual([DEFAULT_GEMINI_MODEL]);
  });
});

describe("toGeminiContents, toGeminiJsonSchema, buildGeminiBody", () => {
  it("mengubah peran assistant → model dan menggabungkan peran berurutan", () => {
    expect(
      toGeminiContents([
        { role: "user", content: "satu" },
        { role: "user", content: "dua" },
        { role: "assistant", content: "balas" },
      ])
    ).toEqual([
      { role: "user", parts: [{ text: "satu" }, { text: "dua" }] },
      { role: "model", parts: [{ text: "balas" }] },
    ]);
  });

  it("menghapus $schema untuk responseJsonSchema dan memasang responseMimeType", () => {
    const S = z.object({ pesan: z.string().min(10) });
    const schema = toGeminiJsonSchema(S);
    expect(schema.$schema).toBeUndefined();
    expect(schema.type).toBe("object");

    const body = buildGeminiBody({
      system: "panduan",
      messages: [{ role: "user", content: "halo" }],
      maxTokens: 2048,
      jsonSchema: schema,
    });
    const gc = body.generationConfig as Record<string, unknown>;
    expect(gc.responseMimeType).toBe("application/json");
    expect(gc.responseJsonSchema).toEqual(schema);
    expect(gc.temperature).toBe(0.2);
  });
});

describe("extractGeminiResponse & parseGeminiSseBuffer", () => {
  it("mengabaikan bagian thought:true dan mengambil teks jawaban nyata", () => {
    const out = extractGeminiResponse({
      candidates: [
        {
          content: {
            parts: [
              { thought: true, text: "berpikir dulu..." },
              { text: '{"arah":"naik"}' },
            ],
          },
          finishReason: "STOP",
        },
      ],
    });
    expect(out).toEqual({ text: '{"arah":"naik"}', blocked: false });
  });

  it("mendeteksi blokir keselamatan pada promptFeedback maupun finishReason", () => {
    expect(extractGeminiResponse({ promptFeedback: { blockReason: "SAFETY" } })).toEqual({ text: "", blocked: true });
    expect(extractGeminiResponse({ candidates: [{ finishReason: "SAFETY" }] })).toEqual({ text: "", blocked: true });
  });

  it("mengurai stream SSE Gemini yang terpotong antar chunk", () => {
    const c1 = 'data: {"candidates":[{"content":{"parts":[{"thought":true,"text":"hmm"},{"text":"Halo "}]}}]}\n\ndata: {"candi';
    const r1 = parseGeminiSseBuffer(c1);
    expect(r1.deltas).toEqual(["Halo "]);
    expect(r1.blocked).toBe(false);

    const c2 = r1.rest + 'dates":[{"content":{"parts":[{"text":"kamu"}]},"finishReason":"STOP"}]}\n\n';
    const r2 = parseGeminiSseBuffer(c2);
    expect(r2.deltas).toEqual(["kamu"]);
    expect(r2.blocked).toBe(false);
  });
});
