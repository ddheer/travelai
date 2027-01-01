# Roam Stays API (test mode)

One search across travel sites, returned as one list of stays with a live price from each source.
This version searches and quotes. It does not hold, book or take payment.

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
| `adults` | No | Adults in the whole party, 1 to 16. Default 2. |
| `children_ages` | No | The age of each child, 0 to 17, up to 8. Sellers price a child by age. |
| `rooms` | No | Rooms, 1 to 6, and no more than the adults. Default 1. |
| `guests` | No | Older field: adults in one room. Used when `adults` is not sent. |
| `near` | No | A landmark, area or address to stay near. Distances are measured to it. Without it, distances are measured to the city centre. A typed place that the map does not find is never replaced by the centre: see `place.anchor_state`. |
| `anchor_point` | No | `latitude`, `longitude` and an optional `label`: the point to measure to, when the visitor confirmed a match or gave coordinates for the place they typed. |
| `within_miles` | No | Leave out stays farther than this from the anchor. |
| `sources` | No | Limit the search to some of: `Expedia`, `Booking.com`, `Trivago`, `Tripadvisor`, `Airbnb`. Default: every connected source. |
| `limit` | No | Return only the lowest-priced stays, up to this number. |
| `centre` | No | `{latitude, longitude}` of the place, as returned by the places request. When given, the place is not looked up again. |

The answer:

| Field | Meaning |
|---|---|
| `mode` | `test` in this version. |
| `query` | The search as understood, with `nights`. |
| `place` | The destination, the anchor and its coordinates. `located` is false when the destination was not found on the map; Trivago and Airbnb are then skipped. `anchor_state` says what distances are measured to: `centre` (no place was typed), `exact` (the typed place was found as written), `chosen` (an `anchor_point` was given), `part` (only a part of the typed text was found, named in `anchor_label` with its `anchor_kind`, so the point is approximate) or `missing` (nothing typed was found: `latitude` and `longitude` are then the centre, for the search area only, and no distance to the place is given). `anchor_candidates` lists the parts the map did find. `centre` is the centre of the destination. |
| `searched_at` | When the prices were fetched. Prices are live at that moment and are not stored. |
| `sources` | One entry per source: `name`, `ok`, `count` of stays it returned, and `error` when it failed or is not connected. |
| `stays_found` | Number of stays before `limit`. |
| `recommendations` | Whether the host holds recommended stays: `seed` is `loaded`, `not set` or `unreadable`, `entries` is how many it lists, and `labelled` is how many stays in this answer carry a recommendation. |
| `stays` | The stays, lowest price first. |

Each stay:

| Field | Meaning |
|---|---|
| `id` | Position in this answer, for example `s1`. It is not stable between searches. |
| `name`, `type`, `rental`, `district` | What the sources say about the stay. `rental` is true for a private rental. |
| `guest_rating`, `rating_scale`, `reviews` | Rating on a scale of 10 for hotels and 5 for Airbnb rentals. |
| `latitude`, `longitude`, `miles_to_anchor` | Position and distance from the anchor. `miles_to_anchor` is null when `place.anchor_state` is `missing`. `within_miles_of_anchor` is given instead when only the search area is known. |
| `miles_to_centre` | Distance from the centre of the destination. |
| `booking_property_id` | Booking.com's own number for the property, or null. It is given only when Booking.com's position for that number is within 0.6 miles of the position this stay is measured from. |
| `booking_search_usd` | The price Booking.com's search gave for that property, these dates and guests, or null. It is the price Booking.com shows before the taxes it adds at payment. Pass it to the quote with `booking_property_id`. |
| `position_disputed`, `position_spread_miles` | The widest gap between the positions the sellers give for this stay. Above 0.3 miles the position is disputed, and a distance worked out from it should not be relied on. |
| `facilities` | Short facility lines from the sources. |
| `image` | One photo address for the stay, as the source gives it, or an empty string. The photo is linked, not copied. The right to display each source's photos in another product is not yet checked. |
| `prices` | Every live price found for the stay: `source`, `total_usd` for the whole stay, `tax_included`, `url` to that offer, and `notes` such as "Free cancellation". |
| `lowest` | The price the stay is ranked on. A tax-included price is preferred, unless a before-tax price is lower by more than 20 percent. |
| `recommendation` | Present only when a traveller in the visitor's circle recommends this stay: `by`, `times`, `latest` (month and year of the latest stay) and `lines`, one per stay, latest first, each with `by`, `when`, `nights`, `with` and `why`. It is added after the order is set, so it never changes the order or the price. A recommendation is matched by name and position together, never by name alone: the same name within 0.35 miles of the recommended stay's point, or a shorter form of the name within 0.1 miles. A recommended stay with no point of its own is matched only on its full name, within 15 miles of its town. |

Rows for the same stay from different sources are joined by name and position.
Expedia totals include tax and fees. Booking.com, Trivago, Tripadvisor, hotel-site and Airbnb totals are before tax.

## Quote

`POST /api/quote`

Rechecks one stay across its sellers before the traveller decides. The search returns each site's headline price, which is the cheapest room of any kind. A quote lists every seller's price for the stay side by side, and names the room wherever the seller states it.

| Field | Needed | Meaning |
|---|---|---|
| `name` | Yes | The stay's name, as returned by the search. |
| `city` | No | City and country. Expedia needs it, and it stops a stay of the same name in another city from being matched. |
| `check_in`, `check_out` | Yes | Dates as `YYYY-MM-DD`. |
| `adults` | No | Adults in the whole party, 1 to 16. Default 2. |
| `children_ages` | No | The age of each child, 0 to 17, up to 8. Sellers price a child by age. |
| `rooms` | No | Rooms, 1 to 6, and no more than the adults. Default 1. |
| `guests` | No | Older field: adults in one room. Used when `adults` is not sent. |
| `sellers` | No | Limit the checks, for example `["Booking.com","Trivago"]`. Default: all three. |
| `booking_property_id` | No | Booking.com's own number for the property, as the search returned it. The rooms are then opened by this number. |
| `airbnb_listing_id` | No | Airbnb's own number for the listing, as the search returned it. The listing page is then read for its beds, bathroom and guest limit. |
| `booking_search_usd` | No | Booking.com's search price for that property, as the search returned it. It is compared with the room totals to say whether they include tax. |
| `bed_details` | No | Send `true` when the traveller asked for a bed size. Booking.com's answer service is then asked which beds each room has. It costs one more call to Booking.com, so it is off unless sent. |
| `latitude`, `longitude` | No | Where the stay stands, as the search returned it. |
| `anchor_latitude`, `anchor_longitude` | No | The place the search was made around. |

A room check never matches a property by name alone. With `booking_property_id`, the rooms are opened by that number. Without it, the property is looked up by name and accepted only when Booking.com places it within 0.6 miles of the stay's own position, or, when the stay has no position, within 15 miles of the place searched. A property of the same name anywhere else is refused, and its rooms and prices are not returned.

The three checks run at the same time. One that fails is reported in `sources` and the others still answer.

| Check | What it returns | Tax |
|---|---|---|
| Booking.com | Every available room with its rates: room name, bathroom, cancellation term and deadline, meal plan. | Included where Booking.com's own two figures show it (see `tax`); otherwise not stated |
| Trivago | One price for each seller it lists for the stay, such as Hotels.com, Expedia or the stay's own site, with that seller's terms. The room is not named. | Not stated |
| Expedia | One total for the stay. The room is not named. | Included |

The answer:

| Field | Meaning |
|---|---|
| `sources` | Each check that ran: `name`, `ok`, `matched_name`, `name_matches`, `property_url`, the count of `offers`, and `error` when it failed. When `name_matches` is false, confirm it is the same stay. |
| `offers` | Every price found, lowest first. |
| `lowest` | The lowest offer by the search's rule: a tax-included price when there is one, unless a price without tax stated is lower by more than 20 percent. |
| `lowest_with_tax` | The lowest offer whose total includes tax, or null. |
| `rooms`, `rooms_source` | Booking.com's rooms with availability, lowest price first. Each rate carries `priced_for_guests`, the number of guests Booking.com priced it for, or null, and `full_room`, true when Booking.com codes the rate with 0 guests, which its page sells for as many guests as the room holds. Where a room has rates priced for everyone travelling, only those rates are returned; a `full_room` rate counts when the room holds everyone. A bed sold in a dormitory has `private_bathroom` false even where the facility list says private. |
| `identity` | How the Booking.com property was tied to this stay. `state` is `confirmed` (`by` is `seller_id` or `name_and_position`), `unconfirmed` (found by name, with no position to compare: label it "position not confirmed", never a fit and never the pick), `elsewhere` (a property of the same name somewhere else: no rooms are returned), `none_available` (Booking.com has no room under this name for the dates) or `not_found`. `miles_apart`, `basis` and `found_in` say what was compared. |
| `tax` | Present only when tax is shown by Booking.com's own figures and not by its statement: `basis` is `calculated`, `before_tax_usd` is the price its search shows, and `with_tax_usd` is its lowest room total for these guests. It is set when the room total stands above the search price by more than 0.5 percent and at least one dollar, and by no more than 60 percent. Nothing is estimated: without both figures, the room totals keep `tax_included` null. |
| `notes` | Limits of this quote in plain words, including a warning when sellers disagree widely on the price. |

Each offer: `seller`, `found_on` (the check that returned it), `level` (`room` when the room is named, `stay` when it is the seller's cheapest room of any kind), `room`, `bed_from_name`, `private_bathroom`, `total_usd` for the whole stay, `tax_included` (true, or null when the seller does not say), `cancellation` (the term in the seller's words, or null), `free_cancellation` (true, false, or null when not stated), `free_cancellation_until`, `meal_plan`, `terms` (the seller's own wording) and `url` to that offer.

`cancellation` is `Free cancellation`, `Non-refundable`, or `Non-refundable or partially refundable`. Booking.com returns one term, `special_conditions`, for rates its own page words as “Non-refundable” on some properties and “Partially refundable” on others, and nothing in its answer says which. Both are named, and the traveller is pointed to Booking.com's page.

Each room: `room` (the seller's room name), `bed_from_name` (king, queen, double, twin and so on, when the room name says it), `beds` (for example `["1 queen bed"]`, from Booking.com's answer service when `bed_details` was sent and its answer names this room plainly; otherwise null), `queen_or_larger` (true, false or null, from `beds`), `bed_source` (`booking_answers`, `room_name` or null), with `beds_answer` beside `rooms` saying what became of the question (`read`, `not_reached` or `not_stated`), `private_bathroom` (true, false, or null when the facilities do not say), `size_sqm`, `max_occupancy`, `facilities`, and `rates`.

Each rate: `total_usd` for the whole stay, `tax_included` (true when `tax` is present, otherwise null: the seller does not say in this answer), `cancellation`, `free_cancellation`, `free_cancellation_until`, `meal_plan`, `rooms_left`, and `url` to that room and rate at the seller.

Airbnb: when `airbnb_listing_id` is sent (Airbnb's own listing number, which the search returns as `prices[].airbnb.listing_id`), the listing page is read and `airbnb` in the answer gives what it states: `kind`, `space`, `max_guests`, `holds_party`, `bedrooms`, `bathrooms`, `private_bathroom` with `bathroom_basis` (`stated`, or `entire_place` when the guests have the whole place), `beds`, `bed_kinds`, `queen_or_larger` (null when no bed size is stated; a double is left unstated) and `sleeping`, the beds space by space. The listing is opened by number, never by name, and is not used when Airbnb places it somewhere else. Its price is not read again, and its cancellation terms are not on the page read. One listing page is read per quote.

`room_limits` gives, per seller, why a room cannot be checked there: Expedia, Trivago and Tripadvisor give a price for the stay and do not name the room.

Not rechecked: Tripadvisor, which returns one price without naming the seller. The stay's own website is listed only when Trivago carries it.

## Other requests

| Request | Purpose |
|---|---|
| `GET /api/status` | Which sources are connected, and whether Claude is set up. No passcode needed. |
| `POST /api/locate` with `city`, `near` | Coordinates for the place to stay near. |
| `POST /api/places` with `q` | Up to five places whose name starts with the typed text, for suggestions while typing. Each has `name`, `region`, `country`, `label`, `latitude`, `longitude` and `population`. Only the typed text is sent on. The names come from Open-Meteo's geocoding search (GeoNames data), a free service for test use: a licensed source is needed before public use. |
| `POST /api/sample` with `prompt` | One Claude request that answers with a JSON object. Used for the city guide and the analysis. |
| `POST /api/mcp` with `server`, `tool`, `input` | One search on one source, returned unchanged. Used by the earlier page (`classic.html`). |
| `POST /api/routes` with `to`, `from`, `date`, `transit` | Travel times from each stay to one place: on foot, by car and by public transport. See below. |

### Routes

`POST /api/routes`

```json
{ "to": { "latitude": 38.7139, "longitude": -9.1394 },
  "from": [{ "id": "stay-1", "latitude": 38.7223, "longitude": -9.1467 }],
  "date": "2027-01-15", "transit": true }
```

Up to 250 stays in one request, so every stay of a search is measured. The answer gives, for each `id`: `walk_min`, `walk_miles`, `drive_min`, `drive_miles`, and `transit` (`found`, `none`, `short_walk` or `not_checked`) with `transit_min` and `transit_lines`. Public transport is asked only for stays more than 12 minutes' walk and within 30 miles, for a departure at about 10 am local time on `date`. With `"transit": false` only walking and driving are returned, which is faster.

Only coordinates and a date are sent. Walking and driving come from the public OSRM demonstration servers, and public transport from Transitous. These are free community services for test use. A licensed routing source is needed before public use.

## Not built yet

The quote step rechecks Booking.com only; rechecking the other sellers of the same stay, and tax and amount due today, are not built. The remaining booking steps are planned in this order, all in test mode first: hold, approve, book, confirm.
Hotels will be booked through a hotel booking supplier in its test mode. Airbnb, Vrbo and membership prices will join the search, and their booking will be a handoff to the seller's own checkout.

## Host settings

See `.env.example`. A source that needs a key is left out, and reported as not connected, until its key is set on the host.

`ROAM_CIRCLE_SEED` holds the recommended stays as one line of JSON: `{"v":1,"by":"Name","stays":[[name, latitude, longitude, "YYYY-MM", nights, who with, "p" or "t"], ...]}`. `p` means the position is the stay's own point, `t` means it is the centre of its town. The value is set on the host only and is never stored in this repository. Without it, or when it cannot be read, no stay is labelled and the search is unchanged.

## Pages and outgoing links

| Address | What it is |
| --- | --- |
| `/` | The public page that explains Roam Stays. It can be indexed and needs no passcode. |
| `/app` | The stays app: the journey (itinerary or from scratch, the trip, how you always stay, each stop, the answer, the stay, the hand-off to the seller). Script `public/roam-journey.js`, styles `public/roam.css` and `public/journey.css`. It is marked `noindex`, and every request it makes needs the passcode. The trip is kept in the browser (`localStorage`, key `roam-journey-v1`); nothing about a trip is stored on the server. |
| `/four` | The earlier four-question version of the app, kept for comparison. Script `public/roam-app.js`. |
| `/go/{token}` | Roam's own link to a seller. It opens a click token this server issued, logs the click and sends the browser on to the seller in the same session. |

### `GET /go/{token}`

The token is the only input. It is issued by the server with a search or stay-read answer: every priced seller link in `POST /api/search` and `POST /api/quote` carries `go` (the token) and `go_until` (when it ends, in seconds since 1970). The page opens `/go/{go}` and never builds or sends an address itself.

A token is one seller link sealed with the key from the server setting `ROAM_CLICK_SECRET`: a random id, the end time (two hours after issue), the seller page exactly as the seller returned it, the seller, the stay, the room, the place, the dates, the guests, the rooms and the currency. It cannot be read or changed without the key, and it holds no affiliate id.

| Answer | When |
| --- | --- |
| `302` | The token is good. The browser goes to the seller: a tracked link where the server has that seller's format, a plain link otherwise. |
| `400` | The token is malformed, was changed, was made with another key, or its address is not a seller in the registry. An address sent by the page (`?u=`) is never read. |
| `403` | An automated reader, or a script fetching the link, and not a browser opening it. |
| `404` | This server has no `ROAM_CLICK_SECRET`. It issues no tokens, and the page opens the seller's own link as it is. |
| `410` | The token has ended. The traveller reads the price again, which gives a new one. |
| `429` | Too many links opened from one visitor in a minute, or one token opened more than five times in a minute. Held in the memory of one running copy of the server; the firm limit belongs in the host's firewall. |

The click log is one line of JSON on the server's own log: `event`, `at`, `result` (`opened`, `expired`, `malformed`, `refused_address`, `automated`, `rate_limited`, `reused`, `not_set_up`), `token` (its id), `seller`, `network`, `programme`, `affiliate`, `sub`, `stay`, `room`, `trip`, `rooms`, `currency`. It holds no personal detail: no address of the visitor and no browser details.

### The link registry

`lib/links.js` holds one row per seller: seller, addresses, network, programme status, commission and terms. It holds no id and no link format. A tracked link is built only inside `/go`, when a row's status is `active`, the server has that seller's format and a good token was opened. Every other row gives a plain link.

The search, the quote and the page's ranking never read the registry. `GET /api/status` gives the page the list of seller addresses (`link_hosts`), the names of the sellers with a tracked link (`tracked_sellers`) and whether this server issues click links (`click_links`). No answer to the page carries a tracked link.

## The party and the rooms

Every seller is asked for the whole party and every room, and a seller's total is shown as the seller gives it. Two sources price one room at a time: Expedia hotels, which have no rooms field, and Booking.com's room list. When more than one room is asked for, their prices carry `per_room: true`, and `stay_total_usd` gives that price times the rooms asked for, which is the figure used for ordering. A Booking.com room rate also carries `rooms_left`, the number of that room it shows as left, or null. With more than one room the Booking.com tax comparison is not made, because its search price covers all the rooms and each room total covers one. `query.party` in the answer states the party that was asked for. The links returned are the sellers' own, as they return them for that party; the app does not build or edit them.

## Kitchen

`POST /api/search` takes `kitchen: true` when the traveller wants a kitchen. Trivago and Expedia are then also asked through their own kitchen filters, and each stay carries `kitchen_listed_by`: the sellers that list a kitchen at that stay, by their filter or their own words. It says nothing about one room. In `POST /api/quote`, each Booking.com room carries `kitchen` (`own`, `shared` or null when its facilities name none) and `kitchen_words`, and `airbnb.kitchen` is true, false or null as the listing page states. Nothing is guessed from the kind of stay.

## Tracked links

No affiliate id or link format is in this repository. The server setting `ROAM_AFFILIATE_LINKS` holds one JSON object, seller name to link format, each copied from the programme's own link builder. `{url}` is the seller page exactly as the seller returned it; `{sub}` is Roam's click label. A seller with no format on the server gets a plain link. `GET /api/status` returns `tracked_sellers`, the names only. Tracked links are built in `/go/{token}` at the moment of the click, and only for a token this server issued; the search, the quote and the ranking never read this. With no `ROAM_CLICK_SECRET` on the server nothing is tracked.
