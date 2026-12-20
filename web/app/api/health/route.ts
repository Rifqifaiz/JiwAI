import { connection } from "next/server";
import { aiConfigured, aiModelName, aiProvider } from "@/lib/server/claude";
import { ok } from "@/lib/server/http";
import { signingConfigured } from "@/lib/server/sign";
import { supabaseAdmin } from "@/lib/server/supabase";

/** Pemeriksaan kesiapan server secara dinamis (tanpa mengekspos rahasia atau isi env). */
export async function GET() {
  await connection();
  return ok({
    ok: true,
    ai: aiConfigured(),
    provider: aiProvider(),
    model: aiModelName(),
    signingReady: signingConfigured(),
    supabase: Boolean(supabaseAdmin()),
  });
}
