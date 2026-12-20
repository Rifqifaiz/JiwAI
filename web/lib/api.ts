"use client";
/**
 * Pemanggil API di klien. Tidak pernah menampilkan error teknis;
 * hasil gagal diterjemahkan ke status yang ditangani UI dengan lembut.
 */
export type FailStatus =
  | "crisis"
  | "unverified"
  | "limited"
  | "ai_error"
  | "unauthorized"
  | "forbidden"
  | "closed"
  | "not_certified"
  | "resting"
  | "unavailable"
  | "not_found"
  | "error";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: FailStatus };

const STREAM_ERROR = "\u0000__JIWAI_ERROR__";
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "").trim().replace(/\/+$/, "");
const STATIC_ONLY = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "true" && !API_BASE;

/** Ubah jalur relatif `/api/...` menjadi URL backend penuh bila `NEXT_PUBLIC_API_BASE` diatur. */
export const apiUrl = (url: string) => (API_BASE && url.startsWith("/") ? `${API_BASE}${url}` : url);

async function toFail(res: Response): Promise<FailStatus> {
  try {
    const body = (await res.json()) as { status?: FailStatus };
    return body.status ?? "error";
  } catch {
    return "error";
  }
}

function headers(token?: string): HeadersInit {
  return { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) };
}

export async function postApi<T>(url: string, body: unknown, token?: string): Promise<ApiResult<T>> {
  if (STATIC_ONLY) return { ok: false, status: "unavailable" };
  try {
    const res = await fetch(apiUrl(url), { method: "POST", headers: headers(token), body: JSON.stringify(body) });
    if (!res.ok) return { ok: false, status: await toFail(res) };
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, status: "error" };
  }
}

export async function getApi<T>(url: string, token?: string): Promise<ApiResult<T>> {
  if (STATIC_ONLY) return { ok: false, status: "unavailable" };
  try {
    const res = await fetch(apiUrl(url), { headers: headers(token), cache: "no-store" });
    if (!res.ok) return { ok: false, status: await toFail(res) };
    return { ok: true, data: (await res.json()) as T };
  } catch {
    return { ok: false, status: "error" };
  }
}

/**
 * POST yang dibalas stream teks. `onText` menerima teks kumulatif yang tampil
 * (bagian setelah karakter \u0000 adalah metadata server, mis. state Lab).
 * `data` = teks mentah lengkap.
 */
export async function streamApi(url: string, body: unknown, onText: (full: string) => void): Promise<ApiResult<string>> {
  if (STATIC_ONLY) return { ok: false, status: "unavailable" };
  try {
    const res = await fetch(apiUrl(url), { method: "POST", headers: headers(), body: JSON.stringify(body) });
    if (!res.ok || !res.body) return { ok: false, status: res.ok ? "error" : await toFail(res) };
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let full = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      full += dec.decode(value, { stream: true });
      if (full.includes(STREAM_ERROR)) return { ok: false, status: "ai_error" };
      onText(full.split("\u0000")[0]);
    }
    full += dec.decode();
    if (full.includes(STREAM_ERROR)) return { ok: false, status: "ai_error" };
    if (!full.split("\u0000")[0].trim()) return { ok: false, status: "ai_error" };
    return { ok: true, data: full };
  } catch {
    return { ok: false, status: "error" };
  }
}
