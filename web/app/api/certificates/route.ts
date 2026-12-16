/**
 * Terbitkan sertifikat mikro dari token kelulusan (skor ≥80, ditandatangani server).
 * Bila pengguna masuk (Supabase Auth), sertifikat ditautkan ke akunnya → membuka Mode Penolong.
 */
import { z } from "zod";
import { LAB_PASS_SCORE } from "@/data/scenarioMeta";
import { badRequest, forbidden, limited, ok, readBody, unavailable } from "@/lib/server/http";
import { readPass } from "@/lib/server/labState";
import { rateLimit } from "@/lib/server/rateLimit";
import { supabaseAdmin, userFromRequest } from "@/lib/server/supabase";

const Body = z.object({
  passToken: z.string(),
  nama: z.string().trim().min(2).max(60),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "cert", 5)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  const pass = readPass(body.passToken);
  if (!pass || pass.skor < LAB_PASS_SCORE) return forbidden();

  const sb = supabaseAdmin();
  if (!sb) return unavailable();
  const user = await userFromRequest(req);

  // jti unik → token hanya bisa dipakai sekali; bila sudah ada, kembalikan sertifikat yang sama
  const { data: existing } = await sb.from("certificates").select("id, user_id").eq("pass_jti", pass.jti).maybeSingle();
  if (existing) {
    if (!existing.user_id && user) await sb.from("certificates").update({ user_id: user.id }).eq("id", existing.id);
    return ok({ id: existing.id });
  }

  const { data, error } = await sb
    .from("certificates")
    .insert({ nama: body.nama, scenario_id: pass.scenarioId, skor: pass.skor, pass_jti: pass.jti, user_id: user?.id ?? null })
    .select("id")
    .single();
  if (error || !data) return unavailable();
  return ok({ id: data.id });
}
