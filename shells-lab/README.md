# Roam Stays library prototype

An isolated design prototype. It calls no Roam API and replaces no page.

- Stack: Next.js (static export), React, Tailwind, shadcn/ui on Radix, Lucide, MapLibre, Motion, assistant-ui.
- Served at `/shells/lab/` from `../public/shells/lab/`.
- Build and copy: `./sync.sh` (runs `npm run build`, then copies `out/` to `../public/shells/lab/`).
- All fields start empty. Fixture data sits behind "Load example". Nothing is written to the browser.
- Photo and data record: `../PHOTO-LICENCES.md`.
