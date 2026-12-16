/** localStorage yang aman (mode privat / kuota penuh tidak membuat aplikasi error). */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* abaikan */
  }
}

const SEEN_KEY = "jiwai:karakter-dilihat";

/** Kode karakter yang pernah dilihat pengguna (miliknya atau dari tautan teman). */
export function markSeen(code: string): string[] {
  const seen = new Set(readJSON<string[]>(SEEN_KEY, []));
  seen.add(code);
  const list = [...seen];
  writeJSON(SEEN_KEY, list);
  return list;
}
