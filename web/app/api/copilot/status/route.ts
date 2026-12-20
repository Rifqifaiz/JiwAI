import { connection } from "next/server";
import { isPiketOpen, piketLabel } from "@/lib/piket";
import { ok } from "@/lib/server/http";
import { PRESENCE_WINDOW_MS } from "@/lib/server/copilot";
import { supabaseAdmin } from "@/lib/server/supabase";

/** Status ruang cerita: buka/tutup + jumlah penolong yang sedang piket. */
export async function GET() {
  await connection();
  const sb = supabaseAdmin();
  let helpersOnline = 0;
  if (sb) {
    const since = new Date(Date.now() - PRESENCE_WINDOW_MS).toISOString();
    const { count } = await sb.from("helper_presence").select("helper_id", { count: "exact", head: true }).gte("last_seen", since);
    helpersOnline = count ?? 0;
  }
  return ok({ open: isPiketOpen(), label: piketLabel(), helpersOnline, configured: !!sb });
}
