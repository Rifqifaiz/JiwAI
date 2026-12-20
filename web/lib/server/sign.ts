import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Token bertanda tangan HMAC-SHA256 (state sesi Lab & token kelulusan sertifikat).
 * Klien hanya membawa token; isinya tidak bisa diubah tanpa ketahuan.
 */
let devSecret: string | undefined;
function secret(): string {
  const s = process.env.APP_SIGNING_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("APP_SIGNING_SECRET belum diisi (min. 32 karakter)");
  devSecret ??= randomBytes(32).toString("hex");
  return devSecret;
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const mac = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export const signingConfigured = () =>
  process.env.NODE_ENV !== "production" || Boolean(process.env.APP_SIGNING_SECRET && process.env.APP_SIGNING_SECRET.length >= 32);

export function sign<T extends object>(data: T, ttlSeconds: number): string {
  const payload = b64(JSON.stringify({ ...data, exp: Math.floor(Date.now() / 1000) + ttlSeconds }));
  return `${payload}.${mac(payload)}`;
}

export function verify<T>(token: string | undefined | null): T | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(mac(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as T & { exp: number };
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}
