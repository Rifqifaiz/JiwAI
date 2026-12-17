import "server-only";
import { randomBytes } from "node:crypto";
import { sign, verify } from "./sign";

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

/** Gerbang Mode Penolong ada di lib/server/garden.ts (helperGate): tahap ≥4 dan tidak istirahat. */
export { helperGate } from "./garden";

export const PRESENCE_WINDOW_MS = 60_000;
