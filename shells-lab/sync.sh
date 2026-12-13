#!/bin/sh
# Builds the prototype and copies the static files to the site's public folder, where the existing host serves them at /shells/lab.
set -e
cd "$(dirname "$0")"
npm run build
# The bundler copies MapLibre development builds it never loads; the worker is served from one fixed file instead.
rm -f out/_next/static/media/maplibre-gl*.mjs
rm -rf ../public/shells/lab
mkdir -p ../public/shells/lab
cp -R out/. ../public/shells/lab/
echo "Copied to public/shells/lab"
