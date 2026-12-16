import { isPiketOpen, piketLabel } from "@/lib/piket";
import { ok, unauthorized, unavailable } from "@/lib/server/http";
import { isCertifiedHelper } from "@/lib/server/copilot";
import { supabaseAdmin, userFromRequest } from "@/lib/server/supabase";

/** Status penolong yang sedang masuk: bersertifikat? jam piket? */
export async function GET(req: Request) {
  if (!supabaseAdmin()) return unavailable();
  const user = await userFromRequest(req);
  if (!user) return unauthorized();
  return ok({ certified: await isCertifiedHelper(user.id), open: isPiketOpen(), label: piketLabel(), email: user.email });
}
