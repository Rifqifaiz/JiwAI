/**
 * Akhiri sesi. Isi chat tidak pernah tersimpan (hanya lewat Realtime broadcast).
 * Yang dicatat hanya metadata anonim: topik, durasi, Radar terpicu, perlu rujukan.
 */
import { z } from "zod";
import { badRequest, ok, readBody, unavailable } from "@/lib/server/http";
import { readKey } from "@/lib/server/copilot";
import { supabaseAdmin } from "@/lib/server/supabase";

const Body = z.object({
  key: z.string(),
  crisis: z.boolean().optional(),
  needsReferral: z.boolean().optional(),
});

export async function POST(req: Request) {
  const body = await readBody(req, Body);
  const key = body ? readKey(body.key) : null;
  if (!body || !key) return badRequest();
  const sb = supabaseAdmin();
  if (!sb) return unavailable();
  const { data: s } = await sb.from("copilot_sessions").select("id, matched_at, created_at, status, crisis_flag, needs_referral").eq("id", key.sid).maybeSingle();
  if (!s) return ok({});
  const now = Date.now();
  const update: Record<string, unknown> = {
    crisis_flag: s.crisis_flag || !!body.crisis,
    needs_referral: s.needs_referral || (key.role === "helper" && !!body.needsReferral),
  };
  if (s.status !== "ended") {
    update.status = "ended";
    update.ended_at = new Date(now).toISOString();
    update.duration_seconds = s.matched_at ? Math.round((now - new Date(s.matched_at).getTime()) / 1000) : 0;
    update.channel_key = null; // kanal tidak bisa dipakai lagi
  }
  await sb.from("copilot_sessions").update(update).eq("id", s.id);
  return ok({});
}
