import "server-only";
import type { z } from "zod";

/**
 * Bentuk respons bersama route AI. Klien (lib/api.ts) menerjemahkan `status`:
 * - crisis     → buka Kartu Krisis & kunci sesi
 * - unverified → pemeriksaan keamanan gagal; pesan lembut + tautan Kartu Krisis
 * - limited    → terlalu sering
 * - ai_error   → AI gagal/timeout; pesan lembut + coba lagi
 * Tidak ada pesan error teknis yang dikirim ke pengguna.
 */
const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export const ok = (data: unknown) => json(data, 200);
export const crisis = () => json({ status: "crisis" }, 409);
export const unverified = () => json({ status: "unverified" }, 503);
export const limited = () => json({ status: "limited" }, 429);
export const aiError = () => json({ status: "ai_error" }, 502);
export const badRequest = () => json({ status: "bad_request" }, 400);
export const unauthorized = () => json({ status: "unauthorized" }, 401);
export const forbidden = (reason = "forbidden") => json({ status: reason }, 403);
export const notFound = () => json({ status: "not_found" }, 404);
export const unavailable = () => json({ status: "unavailable" }, 503);

/** Baca & validasi body JSON (maks ~64 KB). Tidak pernah mencatat isi body. */
export async function readBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S> | null> {
  try {
    const text = await req.text();
    if (text.length > 64_000) return null;
    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export const streamResponse = (stream: ReadableStream<Uint8Array>) =>
  new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
