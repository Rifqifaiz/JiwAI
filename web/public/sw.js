/* Service worker JiwAI.
 * - Aset statis (/_next/static, ikon, font): cache-first.
 * - Halaman /kuis dan /hasil/*: network-first, cadangan dari cache saat offline.
 * - TIDAK PERNAH menyimpan /api/* atau halaman lain (Reda, Cerita, Lab, dsb.).
 */
const VERSION = "jiwai-v1";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.addAll(["/kuis"]))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || /\.(woff2?|ttf|png|svg|ico)$/.test(url.pathname);
const isCachedPage = (url) => url.pathname === "/kuis" || url.pathname.startsWith("/hasil/");

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // jangan pernah disentuh

  if (isStatic(url)) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // hanya navigasi dokumen penuh (bukan permintaan RSC) untuk halaman kuis/hasil
  if (req.mode === "navigate" && isCachedPage(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGES);
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
        }
      })()
    );
  }
});
