import { isPiketOpen, piketLabel } from "@/lib/piket";
import { ok, unauthorized, unavailable } from "@/lib/server/http";
import { helperGate } from "@/lib/server/copilot";
import { supabaseAdmin, userFromRequest } from "@/lib/server/supabase";

/** Status penolong yang sedang masuk: tahap Tanaman Muda? istirahat? jam piket? */
export async function GET(req: Request) {
  if (!supabaseAdmin()) return unavailable();
  const user = await userFromRequest(req);
  if (!user) return unauthorized();
  const { gate, garden } = await helperGate(user.id);
  return ok({
    certified: gate !== "not_ready",
    resting: gate === "resting",
    stage: garden?.stage ?? 0,
    open: isPiketOpen(),
    label: piketLabel(),
    email: user.email,
  });
}
