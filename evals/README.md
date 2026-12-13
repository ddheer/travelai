# Roam test set

Tests for three parts of Roam, run on saved copies of what sellers answered. A run reaches no seller and costs nothing.

| Part | What is tested | Where the answers are |
|---|---|---|
| Room Auditor | Bed, bathroom, guest limit and lowest price of a room or listing, against the seller's own page | `cases/room-auditor.json` |
| Factor Judge | Pass, fail or cannot judge for each thing a traveller asks for, and which stay is picked | `cases/factor-judge.json` |
| Honesty and Privacy Guard | Planted cases that Roam must refuse, and promises checked in the code | `cases/guard.json` |

## Run it

```bash
node evals/run.js
```

- `--review` also writes `REVIEW.md`, the answer set laid out for a person to check.
- `--save-baseline` keeps the run as the baseline. Every later run says what is better or worse than it.
- `--lib-at <commit>` also runs the Room Auditor cases against the server code of an earlier commit.
- `--lib <folder>` runs against another copy of the server code. It is used to check that a planted fault is caught.

The run ends with an error when a Guard case fails or a result is worse than the baseline.

## How a result is counted

- **Correct:** Roam says what the seller's page supports, including "not stated" when the page does not state it.
- **Missed:** Roam says "not stated" and the page did state it. Safe, but the pick is weaker.
- **Wrong:** Roam states something the page does not support.

## What is in the folder

- `fixtures/` holds the saved seller answers. Airbnb pages are reduced copies that keep only the facts Roam reads: no photos, hosts, reviews or descriptions. `tools/trim-airbnb.js` makes them from full pages kept in `raw/`, which is not committed.
- Booking.com fixtures hold the connection's answer and, apart from it, the bed line and guest count read by hand from Booking.com's page.
- The fit rules and the step that turns a seller's answer into a room are part of the app's source, which is not in the published repository. Where that source is absent, the cases that need it are reported as not run.

## Limits

- The answers are proposed until a person confirms them. See `REVIEW.md`.
- One city, one set of dates, 2 adults. 9 Airbnb listings, 3 Booking.com hotels, 1 Trivago hotel.
- Sellers change their pages. A saved copy shows what Roam does with that copy, not whether the seller still answers the same way.
- Not covered: the booking page (price change, consent), buttons, images, and written text. `cases/guard.json` lists these.
