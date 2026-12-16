"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Klien Supabase di browser (anon key). Null bila env belum diisi. */
let client: SupabaseClient | null | undefined;

export function supabaseBrowser(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key ? createClient(url, key, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } }) : null;
  return client;
}

export async function accessToken(): Promise<string | undefined> {
  const sb = supabaseBrowser();
  if (!sb) return undefined;
  const { data } = await sb.auth.getSession();
  return data.session?.access_token;
}
