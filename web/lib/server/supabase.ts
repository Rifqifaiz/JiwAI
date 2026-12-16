import "server-only";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

/**
 * Klien Supabase sisi server dengan service role (melewati RLS).
 * Hanya dipakai di Route Handler / Server Component. Null bila env belum diisi.
 */
let admin: SupabaseClient | null | undefined;

export function supabaseAdmin(): SupabaseClient | null {
  if (admin !== undefined) return admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  admin = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return admin;
}

/** Ambil pengguna dari header Authorization: Bearer <access_token>. */
export async function userFromRequest(req: Request): Promise<User | null> {
  const sb = supabaseAdmin();
  const auth = req.headers.get("authorization");
  if (!sb || !auth?.startsWith("Bearer ")) return null;
  const { data, error } = await sb.auth.getUser(auth.slice(7));
  return error ? null : data.user;
}
