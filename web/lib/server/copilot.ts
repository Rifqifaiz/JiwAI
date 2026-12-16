import "server-only";
import { randomBytes } from "node:crypto";
import { LAB_PASS_SCORE } from "@/data/scenarioMeta";
import { sign, verify } from "./sign";
import { supabaseAdmin } from "./supabase";

/** Kunci peran dalam satu sesi Co-Pilot (ditandatangani server). */
export interface SessionKey {
  sid: string;
  role: "seeker" | "helper";
  uid?: string;
}
export const signKey = (k: SessionKey) => sign(k, 60 * 60 * 2);
export const readKey = (t: string | null | undefined) => verify<SessionKey>(t);

/** Nama kanal Realtime acak (terpisah dari ID sesi). */
export const newChannelKey = () => randomBytes(18).toString("base64url");

/** Penolong sah = punya sertifikat ≥80 yang tertaut ke akunnya. */
export async function isCertifiedHelper(uid: string): Promise<boolean> {
  const sb = supabaseAdmin();
  if (!sb) return false;
  const { count } = await sb
    .from("certificates")
    .select("id", { count: "exact", head: true })
    .eq("user_id", uid)
    .gte("skor", LAB_PASS_SCORE);
  return (count ?? 0) > 0;
}

export const PRESENCE_WINDOW_MS = 60_000;
