# Roam Stays API (test mode)

One search across travel sites, returned as one list of stays with a live price from each source.
This version searches only. It does not hold, book or take payment.

## Access

- Every request needs the header `x-roam-pass` with the shared passcode. Without it the answer is `401` with code `passcode`.
- Requests and answers are JSON. Send `Content-Type: application/json`.
- An error has this shape: `{"error": {"code": "...", "message": "..."}}`.

## Search

`POST /api/search`

| Field | Needed | Meaning |
|---|---|---|
| `city` | Yes | City and country, for example "Lisbon, Portugal". |
| `check_in`, `check_out` | Yes | Dates as `YYYY-MM-DD`, 1 to 30 nights apart. |
| `guests` | No | Adults, 1 to 16. Default 2. |
| `near` | No | A landmark, area or address to stay near. Distances are measured from it. Without it, distances are measured from the city centre. |
| `within_miles` | No | Leave out stays farther than this from the anchor. |
| `sources` | No | Limit the search to some of: `Expedia`, `Booking.com`, `Trivago`, `Tripadvisor`, `Airbnb`. Default: every connected source. |
| `limit` | No | Return only the lowest-priced stays, up to this number. |

The answer:

| Field | Meaning |
|---|---|
| `mode` | `test` in this version. |
| `query` | The search as understood, with `nights`. |
| `place` | The destination, the anchor and its coordinates. `located` is false when the place was not found on the map; Trivago and Airbnb are then skipped. |
| `searched_at` | When the prices were fetched. Prices are live at that moment and are not stored. |
| `sources` | One entry per source: `name`, `ok`, `count` of stays it returned, and `error` when it failed or is not connected. |
| `stays_found` | Number of stays before `limit`. |
| `stays` | The stays, lowest price first. |

Each stay:

| Field | Meaning |
|---|---|
| `id` | Position in this answer, for example `s1`. It is not stable between searches. |
| `name`, `type`, `rental`, `district` | What the sources say about the stay. `rental` is true for a private rental. |
| `guest_rating`, `rating_scale`, `reviews` | Rating on a scale of 10 for hotels and 5 for Airbnb rentals. |
| `latitude`, `longitude`, `miles_to_anchor` | Position and distance from the anchor. `within_miles_of_anchor` is given instead when only the search area is known. |
| `facilities` | Short facility lines from the sources. |
| `prices` | Every live price found for the stay: `source`, `total_usd` for the whole stay, `tax_included`, `url` to that offer, and `notes` such as "Free cancellation". |
| `lowest` | The price the stay is ranked on. A tax-included price is preferred, unless a before-tax price is lower by more than 20 percent. |

Rows for the same stay from different sources are joined by name and position.
Expedia totals include tax and fees. Booking.com, Trivago, Tripadvisor, hotel-site and Airbnb totals are before tax.

## Other requests

| Request | Purpose |
|---|---|
| `GET /api/status` | Which sources are connected, and whether Claude is set up. No passcode needed. |
| `POST /api/locate` with `city`, `near` | Coordinates for the place to stay near. |
| `POST /api/sample` with `prompt` | One Claude request that answers with a JSON object. Used for the city guide and the analysis. |
| `POST /api/mcp` with `server`, `tool`, `input` | One search on one source, returned unchanged. Used by the page. |

## Not built yet

The booking steps are planned in this order, all in test mode first: quote (recheck one price with tax, cancellation deadline and amount due today), hold, approve, book, confirm.
Hotels will be booked through a hotel booking supplier in its test mode. Airbnb, Vrbo and membership prices will join the search, and their booking will be a handoff to the seller's own checkout.

## Host settings

See `.env.example`. A source that needs a key is left out, and reported as not connected, until its key is set on the host.
