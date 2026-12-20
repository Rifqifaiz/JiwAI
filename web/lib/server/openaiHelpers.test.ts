import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  DEFAULT_OPENAI_BASE_URL,
  DEFAULT_OPENAI_MODEL,
  buildOpenAIChatBody,
  extractJsonText,
  isReasoningModel,
  parseOpenAISseBuffer,
  resolveAiProvider,
  resolveOpenAIConfig,
  stripNulls,
  toOpenAIStrictSchema,
} from "./openaiHelpers";

describe("resolveAiProvider & resolveOpenAIConfig", () => {
  it("memilih openai bila OPENAI_API_KEY terisi tanpa perlu OPENAI_MODEL", () => {
    expect(resolveAiProvider({ OPENAI_API_KEY: "sk-test" })).toBe("openai");
    expect(resolveOpenAIConfig({ OPENAI_API_KEY: "sk-test" })).toEqual({
      apiKey: "sk-test",
      model: DEFAULT_OPENAI_MODEL,
      baseUrl: DEFAULT_OPENAI_BASE_URL,
    });
  });

  it("memprioritaskan openai saat kedua kunci ada, kecuali AI_PROVIDER=anthropic", () => {
    const both = { OPENAI_API_KEY: "sk-o", ANTHROPIC_API_KEY: "sk-a", CLAUDE_MODEL: "claude-opus-5-5" };
    expect(resolveAiProvider(both)).toBe("openai");
    expect(resolveAiProvider({ ...both, AI_PROVIDER: "anthropic" })).toBe("anthropic");
  });

  it("mengembalikan null saat kunci tidak ada atau AI_PROVIDER tak cocok", () => {
    expect(resolveAiProvider({})).toBeNull();
    expect(resolveAiProvider({ AI_PROVIDER: "openai", ANTHROPIC_API_KEY: "sk-a", CLAUDE_MODEL: "m" })).toBeNull();
  });

  it("membersihkan garis miring akhir pada OPENAI_BASE_URL", () => {
    expect(resolveOpenAIConfig({ OPENAI_API_KEY: "sk-1", OPENAI_MODEL: "gpt-4.1-mini", OPENAI_BASE_URL: "https://example.com/v1///" })).toEqual({
      apiKey: "sk-1",
      model: "gpt-4.1-mini",
      baseUrl: "https://example.com/v1",
    });
  });
});

describe("isReasoningModel & buildOpenAIChatBody", () => {
  it("membedakan model standar dan model reasoning", () => {
    expect(isReasoningModel("gpt-4o-mini")).toBe(false);
    expect(isReasoningModel("gpt-4.1-mini")).toBe(false);
    expect(isReasoningModel("gpt-5-chat-latest")).toBe(false);
    expect(isReasoningModel("o3-mini")).toBe(true);
    expect(isReasoningModel("o4-mini")).toBe(true);
    expect(isReasoningModel("gpt-5-mini")).toBe(true);
    expect(isReasoningModel("openai/o3")).toBe(true);
  });

  it("menyusun body yang sah untuk model standar vs reasoning", () => {
    const std = buildOpenAIChatBody({
      model: "gpt-4o-mini",
      system: "sys",
      messages: [{ role: "user", content: "halo" }],
      maxTokens: 500,
      stream: true,
    });
    expect(std.max_completion_tokens).toBe(500);
    expect(std.temperature).toBe(0.7);
    expect(std.reasoning_effort).toBeUndefined();
    expect(std.stream).toBe(true);

    const rsn = buildOpenAIChatBody({
      model: "gpt-5-mini",
      system: "sys",
      messages: [{ role: "user", content: "halo" }],
      effort: "medium",
      maxTokens: 1000,
    });
    expect(rsn.reasoning_effort).toBe("medium");
    expect(rsn.temperature).toBeUndefined();
  });
});

describe("toOpenAIStrictSchema & stripNulls", () => {
  const Whisper = z.object({
    peringatan: z.enum(["toxic_positivity", "menghakimi", "terlalu_cepat_solusi", "batas_diri"]).optional(),
    saran: z.string().min(2).max(200),
    contohKalimat: z.string().max(240).optional(),
  });

  it("memenuhi semua aturan strict OpenAI untuk field opsional dan objek bersarang", () => {
    const schema = toOpenAIStrictSchema(Whisper);
    expect(schema.$schema).toBeUndefined();
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required).toEqual(["peringatan", "saran", "contohKalimat"]);

    const props = schema.properties as Record<string, Record<string, unknown>>;
    expect(props.saran.minLength).toBeUndefined();
    expect(props.saran.maxLength).toBeUndefined();
    expect(props.peringatan.anyOf).toEqual([
      { type: "string", enum: ["toxic_positivity", "menghakimi", "terlalu_cepat_solusi", "batas_diri"] },
      { type: "null" },
    ]);
    expect(props.contohKalimat.anyOf).toEqual([{ type: "string" }, { type: "null" }]);
  });

  it("menghapus null agar keluaran OpenAI strict lolos validasi Zod optional", () => {
    const cleaned = stripNulls({ peringatan: null, saran: "Sudah hangat dan mendengar.", contohKalimat: null });
    const parsed = Whisper.safeParse(cleaned);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({ saran: "Sudah hangat dan mendengar." });
    }
  });

  it("membersihkan pagar markdown JSON", () => {
    expect(extractJsonText("```json\n{\"risiko\":false}\n```")).toBe('{"risiko":false}');
  });
});

describe("parseOpenAISseBuffer", () => {
  it("mengurai chunk SSE terpotong antar baris dan mendeteksi [DONE]", () => {
    const chunk1 = 'data: {"choices":[{"delta":{"content":"Halo "}}]}\n\ndata: {"choices":[{"delta":{"con';
    const r1 = parseOpenAISseBuffer(chunk1);
    expect(r1.deltas).toEqual(["Halo "]);
    expect(r1.done).toBe(false);
    expect(r1.refused).toBe(false);

    const chunk2 = r1.rest + 'tent":"teman"}}]}\n\ndata: [DONE]\n\n';
    const r2 = parseOpenAISseBuffer(chunk2);
    expect(r2.deltas).toEqual(["teman"]);
    expect(r2.done).toBe(true);
    expect(r2.refused).toBe(false);
  });

  it("menandai refusal bila content_filter atau delta.refusal muncul", () => {
    const r = parseOpenAISseBuffer('data: {"choices":[{"delta":{"refusal":"tidak bisa"},"finish_reason":"content_filter"}]}\n\n');
    expect(r.refused).toBe(true);
  });
});
