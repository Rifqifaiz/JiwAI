/**
 * Simpan Kartu Cerita sementara (berlaku 7 hari, lalu dihapus).
 * Hanya teks kartu yang disimpan — tanpa nama, tanpa ID pengguna.
 */
import { z } from "zod";
import { guardText } from "@/lib/server/guard";
import { badRequest, crisis, limited, ok, readBody, unavailable, unverified } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { supabaseAdmin } from "@/lib/server/supabase";

const Body = z.object({ pesan: z.string().trim().min(10).max(900) });

export async function POST(req: Request) {
  if (!rateLimit(req, "kartu", 6)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  const g = await guardText([body.pesan]);
  if (g === "crisis") return crisis();
  if (g === "unverified") return unverified();

  const sb = supabaseAdmin();
  if (!sb) return unavailable();
  // bersihkan kartu kedaluwarsa (cadangan selain pg_cron)
  await sb.from("story_cards").delete().lt("expires_at", new Date().toISOString());
  const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
  const { data, error } = await sb.from("story_cards").insert({ pesan: body.pesan, expires_at: expires }).select("id").single();
  if (error || !data) return unavailable();
  return ok({ id: data.id });
}
