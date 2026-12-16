/**
 * Metrik dampak anonim Ruang Reda: hanya angka ketegangan sebelum/sesudah + klaster.
 * Tanpa ID pengguna, tanpa IP, tanpa isi pesan.
 */
import { z } from "zod";
import { badRequest, limited, readBody } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { supabaseAdmin } from "@/lib/server/supabase";

const Body = z.object({
  cluster: z.enum(["akademik", "malam", "sosial", "lelah"]),
  before: z.number().int().min(1).max(10),
  after: z.number().int().min(1).max(10),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "metrics", 10)) return limited();
  const body = await readBody(req, Body);
  if (!body) return badRequest();
  const sb = supabaseAdmin();
  if (sb) await sb.from("reda_metrics").insert({ cluster: body.cluster, tension_before: body.before, tension_after: body.after });
  return new Response(null, { status: 204 });
}
