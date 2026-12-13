#!/bin/sh
# Builds the app and copies the static files to the site's public folder, where the existing host serves them at /stays.
set -e
cd "$(dirname "$0")"
npm run build
# The bundler copies MapLibre development builds it never loads; the worker is served from one fixed file instead.
rm -f out/_next/static/media/maplibre-gl*.mjs
rm -rf ../public/stays ../public/shells/lab
mkdir -p ../public/stays ../public/shells/lab
cp -R out/. ../public/stays/
# The earlier address sends visitors to the one app.
cat > ../public/shells/lab/index.html <<'HTML'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Roam Stays</title><meta http-equiv="refresh" content="0; url=/stays/"><link rel="canonical" href="/stays/"></head><body><p><a href="/stays/">Roam Stays has moved here.</a></p></body></html>
HTML
echo "Copied to public/stays"
