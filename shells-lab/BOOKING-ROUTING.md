# Booking Routing (internal skill)

Internal definition. It is a file, not a page: nothing in the traveller's navigation links to it.
The registry it describes is `src/lib/routing.ts`. The live link hand-off is `/go` and `lib/links.js`, which this skill does not replace.

## Purpose

After Roam has picked a stay and a seller, decide how the traveller reaches that seller to book.

## Order of decisions

1. Ranking runs first: fit, then whole-stay total. Ranking never reads this skill or the registry.
2. Commission, points and card earnings never choose the pick.
3. Routing then reads one thing, the seller of the price already chosen, and returns one path.
4. A path that is not open is never drawn as a button. The traveller sees its name and the reason it is not open.

## Inputs and output

- Input: the site where the price was read, and the seller a comparison site passes the traveller to (if any).
- Output: `route(site, via)` gives the path, the seller that takes the booking, the button label, whether the link is tracked, and one plain line for the traveller.

## Seller registry

One rule per seller in `RULES`. Every field is written out; "not known" is a valid value and nothing is guessed.

| Field | Meaning |
| --- | --- |
| api | Booking API route and who may use it |
| partner | Affiliate or partner programme and Roam's status in it |
| hostedBrowser | Whether the seller's terms allow its site to be shown or operated inside another product |
| terms | The clause that decides the above |
| deepLink, subId, window | Tracking: link to a stay, Roam's reference on the link, cookie or session window |
| postback | How a booking is reported back (dashboard, report, server postback) |
| commission, clawback | Rate, and what happens on cancellation |
| signIn, otp, captcha, payment | Always the traveller's step |
| confidence | How sure Roam can be that a booking is credited to its click |
| path | The path used while that path is open |
| sources | Public pages read, with the date in the file header |

Rules never invented: an affiliate ID, a link format, a commission rate, or a permission.

## The six paths

| Path | Traveller sees | Open today | Is the booking known? | Does Roam earn? | Attribution confidence |
| --- | --- | --- | --- | --- | --- |
| Book inside Roam (API pilot, Nuitee Connect / LiteAPI) | "Book inside Roam" | No. Needs a sandbox key, the full terms read and the owner's approval | Yes, at once, from the supplier's answer | Yes: the margin Roam sets, paid weekly after check-out | High |
| Book Together (hosted browser, permitted seller) | "Book Together" | No. No seller has given written permission; no hosted browser service is contracted | Yes, when the traveller reaches the confirmation page and agrees to share it | Only where the seller's programme is live for Roam | Medium |
| Book with Muse (hosted browser, approved request) | "Book with Muse" | No. No published way to open Muse from another product was found; no seller permits an assistant to book | Only if Muse or the traveller brings the confirmation back | Not known | Low |
| Affiliate deep link (Expedia) | "Open Expedia", tracked link, new tab | Yes | Later, in the programme report after the stay; sooner if the traveller answers Did you book | Yes: hotels 4%, vacation rentals 2% | Medium |
| Blocked seller (Agoda, Chase and other card or bank travel sites) | "Open ..." or "Check ... price", labelled new tab | Yes | Only if the traveller answers Did you book and gives the price they saw | No | None |
| Plain link (Airbnb, a hotel's own site, any seller without a live programme) | "Open ...", new tab, no tracking | Yes | Only if the traveller answers Did you book | No | None |

## Rules on every path

- Roam never asks for, sees or stores a password, a one-time code, a CAPTCHA answer, a card number or a points balance.
- Consent comes first. Before any trip detail leaves Roam, the traveller is shown what will be passed (stay, dates, guests, room, total) and agrees or declines.
- Price checkpoint. The total and the time it was read are shown before the hand-off. If a new reading differs, Roam stops and shows both totals; the traveller returns to the results or continues at the new total.
- The traveller signs in and approves the payment, always.
- Return. "Did you book?" takes yes or not yet, the total the traveller saw, and a confirmation they paste. A different total is stated against Roam's reading.
- Attribution record: `roam_click` (live in `/go`), then `roam_return`, `roam_confirmation`, `network_postback` and `reconciliation` (designed, listed in `EVENTS`). Fields never recorded are listed in `NEVER`.

## What was read, and what was not

- Seller and network pages: read on 12 December 2026, listed per rule in `sources`.
- Nuitee Connect (LiteAPI): developer documents read (payment and margin, weekly payout, selling-price floor, sandbox key). The full terms page did not load and has not been read. It must be read before a pilot.
- Muse: the launch announcement was read. No embed, link format or terms for use from another product were found.

## Opening a path

A path opens by changing `open` in `PATHS` after its "needs" line is satisfied and the owner approves. No path opens from a registry edit alone.
