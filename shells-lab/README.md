# Roam Stays library prototype

An isolated design prototype. It calls no Roam API and replaces no page.

- Stack: Next.js (static export), React, Tailwind, shadcn/ui on Radix, Lucide, MapLibre, Motion, assistant-ui.
- Served at `/stays/` from `../public/stays/`. One app, one address: search, results, stay, booking, cards and the return step are all inside it. `/shells/lab/` only forwards to it.
- Build and copy: `./sync.sh` (runs `npm run build`, then copies `out/` to `../public/stays/`).
- Booking Routing is an internal skill: `BOOKING-ROUTING.md` and `src/lib/routing.ts`. It has no page.
- The search pattern in `src/components/roam/criteria.tsx` is locked: change it only with the owner's approval.
- All fields start empty. Fixture data sits behind "Load example". Nothing is written to the browser.
- Photo and data record: `../PHOTO-LICENCES.md`.

## Glass Stays entry

`/stays/` is the entry page: a generated room behind a glass search card. `src/lib/place-images.ts` holds the fixed image library and the place and season lookup table; `src/components/roam/room-backdrop.tsx` shows the room. Identity 4 (`?v=4`, the default) is the modern product base with the warm travel layer; identities 1 to 3 stay reachable with `?v=1`, `?v=2`, `?v=3`. `?motion=reduce` turns the crossfade into an instant change for testing. Steps to add a place or season are in `PHOTO-LICENCES.md`.

## Main journey on live prices

Every search is live, read through the existing Roam API (`/api/search`, `/api/quote`, `/api/routes`, `/api/places`). The API, ranking rules, price rules and the link hand-off are unchanged. The Amsterdam sample data stays behind Load example.

- `src/lib/live.ts` calls the API and turns its answer into the prototype's stays, rooms and offers. It reads the passcode the Roam app already keeps in the browser and never writes it. A passcode typed on the page is held in memory for the visit only.
- `src/lib/engine.ts` ranks one set of stays, live or sample, with the same rules: party fit is a hard check, "not stated" never passes, fit first, then whole-stay total.
- `src/lib/store.ts` asks the sellers again only when the place, dates, party or walk-to place change. What matters, budget and the walking limit re-rank at once from the stays already read. Live answers are kept in memory for the visit.
- When a bed or a bathroom is asked for, the rooms of the lowest-priced candidates are read at Booking.com, four at a time, eight at most for a search. The stay page asks every seller again once.
- A price whose room the seller did not name is shown as "Room not named in this price". It can never count as a match for a bed or a bathroom.
- The search prices one room for the guests that room must hold. With more than one room, the total is that price times the rooms asked, and the page says so.
- Seller photos are linked from the seller, never copied, as in the current app. Whether each seller's terms allow that display is still unchecked.
- `src/components/roam/cards.tsx`: the card or member price check. The card site opens in a new tab; the traveller brings back the total they saw. Nothing typed there is stored.
- `src/app/book/page.tsx`: the hand-off through `/go`, the card check, and the "Did you book?" return step with a pasted confirmation. Nothing books or pays.
- `src/lib/routing.ts` and `/routing/`: the Booking Routing Agent design, the per-seller registry and the attribution contract. A design record only. It does not change `/go` or `lib/links.js`.
- "Start with your plans" still understands only the phrases of the Amsterdam example.
