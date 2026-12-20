#!/usr/bin/env bash
# Membangun versi statis (pratinjau) untuk GitHub Pages.
# Fitur yang butuh server (AI, Supabase: /api, /kartu, /verifikasi) dibuang dari salinan build.
set -euo pipefail
BASE="${PAGES_BASE_PATH:-/JiwAI}"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
if [ "${CI:-}" = "true" ]; then
  TMP="$SRC"   # di CI, checkout boleh diubah langsung
else
  TMP="$(mktemp -d)"
  rsync -a --exclude node_modules --exclude .next --exclude out "$SRC/" "$TMP/"
  cp -Rc "$SRC/node_modules" "$TMP/node_modules" 2>/dev/null || cp -R "$SRC/node_modules" "$TMP/node_modules"
fi
cd "$TMP"
rm -rf app/api app/kartu app/verifikasi "app/hasil/[kode]/opengraph-image.tsx" components/pwa/ServiceWorker.tsx proxy.ts
printf 'export function ServiceWorker() { return null; }\n' > components/pwa/ServiceWorker.tsx
sed -i.bak "s#\"/icons/#\"$BASE/icons/#g" app/manifest.ts app/layout.tsx && rm -f app/*.bak
# manifest sebagai file statis (rute manifest.ts tidak bisa diekspor bersama cacheComponents)
cat > public/manifest.webmanifest <<JSON
{"name":"JiwAI","short_name":"JiwAI","lang":"id","start_url":"$BASE/","scope":"$BASE/","display":"standalone","orientation":"portrait","background_color":"#F9F6F2","theme_color":"#283618",
 "icons":[{"src":"$BASE/icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"$BASE/icons/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"$BASE/icons/maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
JSON
rm app/manifest.ts
sed -i.bak "s#  applicationName: \"JiwAI\",#  applicationName: \"JiwAI\",\n  manifest: \"$BASE/manifest.webmanifest\",#" app/layout.tsx && rm -f app/*.bak
sed -i.bak "s#  cacheComponents: true,#  output: \"export\",\n  basePath: \"$BASE\",\n  trailingSlash: true,\n  images: { unoptimized: true },#; /partialPrefetching/d; /async headers()/,/^  },$/d" next.config.ts && rm -f next.config.ts.bak
NEXT_PUBLIC_STATIC_PREVIEW=true NEXT_PUBLIC_API_BASE="${NEXT_PUBLIC_API_BASE:-https://jiwai-gamma.vercel.app}" npx next build
if [ "$TMP" != "$SRC" ]; then rm -rf "$SRC/out" && cp -R out "$SRC/out"; fi
touch "$SRC/out/.nojekyll"
echo "Selesai: $SRC/out"
