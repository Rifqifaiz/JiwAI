/**
 * Ruang Reda 7 Menit — TANPA JEJAK.
 * - Tidak ada akun, cookie, atau penyimpanan. Isi pesan TIDAK pernah dicatat (tanpa console.log body).
 * - Radar Krisis memeriksa semua pesan pengguna sebelum diteruskan ke Claude.
 */
import { z } from "zod";
import { aiConfigured, aiJSON, aiStream, AiError } from "@/lib/server/claude";
import { guardText } from "@/lib/server/guard";
import { aiError, badRequest, crisis, limited, ok, readBody, streamResponse, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { MAX_REDA_TURNS, REDA_CLUSTERS, REDA_OPENERS, type RedaCluster } from "@/data/reda";
import { redaActionSystem, redaDialogSystem } from "@/lib/prompts/reda";

const Body = z.object({
  mode: z.enum(["dialog", "aksi"]),
  cluster: z.enum(Object.keys(REDA_CLUSTERS) as [RedaCluster, ...RedaCluster[]]),
  messages: z
    .array(z.object({ from: z.enum(["me", "them"]), text: z.string().min(1).max(1000) }))
    .min(1)
    .max(MAX_REDA_TURNS * 2 + 2),
  lang: z.enum(["id", "en"]).optional(),
});

const ActionCard = z.object({
  judul: z.string().min(3).max(90),
  detail: z.string().min(3).max(160),
});

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!rateLimit(req, "reda", 20)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  if (!aiConfigured()) return unavailable();

  const userTexts = body.messages.filter((m) => m.from === "me").map((m) => m.text);
  if (body.mode === "dialog" && userTexts.length > MAX_REDA_TURNS) return badRequest();

  const g = await guardText(userTexts);
  if (g === "crisis") return crisis();
  if (g === "unverified") return unverified();

  // Pesan pertama ke Claude harus dari "user": konteks klaster + pembuka statis
  const messages = [
    { role: "user" as const, content: `(Pengguna membuka Ruang Reda dan memilih beban: ${REDA_CLUSTERS[body.cluster]}.)` },
    { role: "assistant" as const, content: REDA_OPENERS[body.cluster] },
    ...body.messages
      .filter((m, i) => !(i === 0 && m.from === "them"))
      .map((m) => ({ role: m.from === "me" ? ("user" as const) : ("assistant" as const), content: m.text })),
  ];

  const lang = body.lang ?? "id";
  try {
    if (body.mode === "dialog") {
      if (messages[messages.length - 1].role !== "user") return badRequest();
      return streamResponse(
        aiStream({ system: redaDialogSystem(body.cluster, userTexts.length, lang), messages, effort: "low", maxTokens: 3000 })
      );
    }
    messages.push({
      role: "user",
      content: lang === "en" ? "(Formulate one 15-minute micro-action in English now.)" : "(Rumuskan satu aksi mikro 15 menit sekarang.)",
    });
    const card = await aiJSON(ActionCard, { system: redaActionSystem(body.cluster, lang), messages, effort: "low", maxTokens: 3000 });
    return ok(card);
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
    return aiError();
  }
}
