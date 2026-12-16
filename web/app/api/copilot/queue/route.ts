/**
 * Antrean pencari cerita (anonim: tanpa akun, tanpa nama, tanpa IP tersimpan).
 * POST: masuk antrean.  GET ?t=<kunci>: posisi antrean / status pencocokan.
 */
import { z } from "zod";
import { CERITA_TOPICS } from "@/data/cerita";
import { isPiketOpen } from "@/lib/piket";
import { badRequest, forbidden, limited, notFound, ok, readBody, unavailable } from "@/lib/server/http";
import { newChannelKey, readKey, signKey } from "@/lib/server/copilot";
import { rateLimit } from "@/lib/server/rateLimit";
import { supabaseAdmin } from "@/lib/server/supabase";

const Body = z.object({ topic: z.enum(CERITA_TOPICS) });

export async function POST(req: Request) {
  if (!rateLimit(req, "queue", 5)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  if (!isPiketOpen()) return forbidden("closed");
  const sb = supabaseAdmin();
  if (!sb) return unavailable();
  const { data, error } = await sb
    .from("copilot_sessions")
    .insert({ topic: body.topic, status: "waiting", channel_key: newChannelKey() })
    .select("id")
    .single();
  if (error || !data) return unavailable();
  return ok({ key: signKey({ sid: data.id, role: "seeker" }) });
}

export async function GET(req: Request) {
  if (!rateLimit(req, "queue-poll", 40)) return limited();
  const key = readKey(new URL(req.url).searchParams.get("t"));
  if (!key || key.role !== "seeker") return badRequest();
  const sb = supabaseAdmin();
  if (!sb) return unavailable();
  const { data: s } = await sb.from("copilot_sessions").select("id, status, created_at, matched_at, channel_key, topic").eq("id", key.sid).maybeSingle();
  if (!s) return notFound();
  if (s.status === "waiting") {
    const { count } = await sb
      .from("copilot_sessions")
      .select("id", { count: "exact", head: true })
      .eq("status", "waiting")
      .lt("created_at", s.created_at);
    return ok({ status: "waiting", position: (count ?? 0) + 1, createdAt: s.created_at });
  }
  return ok({ status: s.status, channel: s.status === "active" ? s.channel_key : null, matchedAt: s.matched_at, topic: s.topic });
}
