/**
 * Piket penolong: perbarui kehadiran, lalu coba ambil pencari cerita terlama di antrean.
 * Hanya penolong tahap Tanaman Muda ke atas yang tanamannya tidak sedang istirahat, pada jam piket.
 */
import { isPiketOpen } from "@/lib/piket";
import { forbidden, limited, ok, unauthorized, unavailable } from "@/lib/server/http";
import { helperGate, signKey } from "@/lib/server/copilot";
import { rateLimit } from "@/lib/server/rateLimit";
import { supabaseAdmin, userFromRequest } from "@/lib/server/supabase";

export async function POST(req: Request) {
  if (!rateLimit(req, "duty", 40)) return limited();
  const sb = supabaseAdmin();
  if (!sb) return unavailable();
  const user = await userFromRequest(req);
  if (!user) return unauthorized();
  const { gate } = await helperGate(user.id);
  if (gate === "not_ready") return forbidden("not_certified");
  if (gate === "resting") return forbidden("resting");
  if (!isPiketOpen()) return forbidden("closed");

  await sb.from("helper_presence").upsert({ helper_id: user.id, last_seen: new Date().toISOString() });

  // sesi aktif yang masih dipegang penolong ini?
  const { data: mine } = await sb
    .from("copilot_sessions")
    .select("id, topic, channel_key, matched_at")
    .eq("helper_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  if (mine) return ok({ session: { ...pick(mine), key: signKey({ sid: mine.id, role: "helper", uid: user.id }) } });

  // ambil antrean terlama secara atomik (hanya berhasil bila status masih "waiting")
  const { data: waiting } = await sb.from("copilot_sessions").select("id").eq("status", "waiting").order("created_at").limit(3);
  for (const w of waiting ?? []) {
    const { data: claimed } = await sb
      .from("copilot_sessions")
      .update({ status: "active", helper_id: user.id, matched_at: new Date().toISOString() })
      .eq("id", w.id)
      .eq("status", "waiting")
      .select("id, topic, channel_key, matched_at")
      .maybeSingle();
    if (claimed) return ok({ session: { ...pick(claimed), key: signKey({ sid: claimed.id, role: "helper", uid: user.id }) } });
  }
  return ok({ session: null });
}

/** Keluar piket. */
export async function DELETE(req: Request) {
  const sb = supabaseAdmin();
  const user = await userFromRequest(req);
  if (sb && user) await sb.from("helper_presence").delete().eq("helper_id", user.id);
  return new Response(null, { status: 204 });
}

function pick(s: { id: string; topic: string; channel_key: string; matched_at: string }) {
  return { id: s.id, topic: s.topic, channel: s.channel_key, matchedAt: s.matched_at };
}
