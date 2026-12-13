# Roam Stays library prototype

An isolated design prototype. It calls no Roam API and replaces no page.

- Stack: Next.js (static export), React, Tailwind, shadcn/ui on Radix, Lucide, MapLibre, Motion, assistant-ui.
- Served at `/shells/lab/` from `../public/shells/lab/`.
- Build and copy: `./sync.sh` (runs `npm run build`, then copies `out/` to `../public/shells/lab/`).
- All fields start empty. Fixture data sits behind "Load example". Nothing is written to the browser.
- Photo and data record: `../PHOTO-LICENCES.md`.

## Glass Stays entry

`/stays/` is the entry page: a generated room behind a glass search card. `src/lib/place-images.ts` holds the fixed image library and the place and season lookup table; `src/components/roam/room-backdrop.tsx` shows the room. Identity 4 (`?v=4`, the default) is the modern product base with the warm travel layer; identities 1 to 3 stay reachable with `?v=1`, `?v=2`, `?v=3`. `?motion=reduce` turns the crossfade into an instant change for testing. Steps to add a place or season are in `PHOTO-LICENCES.md`.
