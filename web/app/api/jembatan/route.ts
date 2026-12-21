import { z } from "zod";
import { jembatanSystem } from "@/lib/prompts/jembatan";
import { AiError, aiConfigured, aiJSON } from "@/lib/server/claude";
import { guardText } from "@/lib/server/guard";
import { aiError, badRequest, crisis, limited, ok, readBody, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";

const Body = z.object({ teks: z.string().trim().min(3).max(1500), lang: z.enum(["id", "en"]).optional() });
const Out = z.object({ pesan: z.string().min(10).max(900) });

export const maxDuration = 30;

export async function POST(req: Request) {
  if (!rateLimit(req, "jembatan", 10)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  if (!aiConfigured()) return unavailable();

  // Radar Krisis memeriksa unek-unek sebelum diproses
  const g = await guardText([body.teks]);
  if (g === "crisis") return crisis();
  if (g === "unverified") return unverified();

  try {
    const out = await aiJSON(Out, {
      system: jembatanSystem(body.lang ?? "id"),
      messages: [{ role: "user", content: `Tulisan mentah pengguna:\n"""${body.teks}"""` }],
      effort: "low",
      maxTokens: 4000,
    });
    if (out.pesan.split(/\s+/).length > 140) return aiError();
    return ok({ pesan: out.pesan.trim() });
  } catch (err) {
    if (err instanceof AiError && err.kind === "unconfigured") return unavailable();
    return aiError();
  }
}
