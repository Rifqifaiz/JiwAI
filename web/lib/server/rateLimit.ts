import "server-only";

/**
 * Rate limit sederhana per IP (jendela geser, di memori proses).
 * Catatan: di hosting serverless tiap instance punya memori sendiri; untuk produksi
 * besar, ganti dengan penyimpanan bersama (mis. Upstash/Redis). Antarmuka tetap sama.
 */
const buckets = new Map<string, number[]>();

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

export function rateLimit(req: Request, route: string, limit = 20, windowMs = 60_000): boolean {
  const key = `${route}:${clientIp(req)}`;
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return true;
}
