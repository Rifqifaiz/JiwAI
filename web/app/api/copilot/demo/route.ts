/**
 * Simulasi obrolan Co-Pilot Empati (mode prototipe 24 jam tanpa Supabase).
 * - role "helper": pengguna mencoba jadi Penjaga Sebaya menjawab curhatan teman simulasi.
 * - role "seeker": pengguna mencoba curhat dan didengarkan Penjaga Sebaya simulasi.
 * Isi pesan tidak disimpan di mana pun.
 */
import { z } from "zod";
import { CERITA_HELPER_OPENERS, CERITA_SEEKER_OPENERS, CERITA_TOPICS } from "@/data/cerita";
import { copilotDemoSystem } from "@/lib/prompts/whisper";
import { AiError, aiConfigured, aiStream } from "@/lib/server/claude";
import { guardText } from "@/lib/server/guard";
import { aiError, badRequest, crisis, limited, readBody, streamResponse, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";

const Body = z.object({
  role: z.enum(["seeker", "helper"]),
  topic: z.enum(CERITA_TOPICS),
  messages: z
    .array(z.object({ from: z.enum(["me", "them"]), text: z.string().trim().min(1).max(1000) }))
    .min(1)
    .max(30),
  lang: z.enum(["id", "en"]).optional(),
});

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!rateLimit(req, "copilot-demo", 30)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  if (!aiConfigured()) return unavailable();

  const userTexts = body.messages.filter((m) => m.from === "me").map((m) => m.text);
  if (userTexts.length === 0) return badRequest();

  const g = await guardText(userTexts, body.role === "helper" ? { mode: "self" } : {});
  if (g === "crisis") return crisis();
  if (g === "unverified") return unverified();

  const opener = body.role === "helper" ? CERITA_HELPER_OPENERS[body.topic] : CERITA_SEEKER_OPENERS[body.topic];
  const messages = [
    {
      role: "user" as const,
      content:
        body.role === "helper"
          ? `(Sesi dimulai. Penjaga Sebaya baru masuk untuk mendengarkan topik: ${body.topic}.)`
          : `(Sesi dimulai. Pengguna memilih topik curhat: ${body.topic}.)`,
    },
    { role: "assistant" as const, content: opener },
    ...body.messages
      .filter((m, i) => !(i === 0 && m.from === "them"))
      .map((m) => ({
        role: m.from === "me" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      })),
  ];

  if (messages[messages.length - 1].role !== "user") return badRequest();

  try {
    return streamResponse(
      aiStream({
        system: copilotDemoSystem(body.role, body.topic, body.lang ?? "id"),
        messages,
        effort: "low",
        maxTokens: 2000,
      })
    );
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
    return aiError();
  }
}
