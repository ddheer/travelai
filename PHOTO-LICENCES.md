# Image licences

Every image Roam's own pages display is listed here with its licence. The same records sit in the code beside each image (`IMAGES` in `public/roam-journey.js`). Seller photographs shown in search results are not covered by this file.

| Used on | Image | Author | Licence | Source record | Read on | How it is used | Check-in months it is shown for |
|---|---|---|---|---|---|---|---|
| Landing page in every month not listed in “The landing page” below, and the search card on the app's first page whenever no season illustration applies | `public/img/roam-zero-state.webp`, 1920 by 1280. A generated mood illustration of a hotel room. It is not a photograph of a real room or place, it carries no caption, and it is never presented as one. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms were read on 2026-12-12: see “Image tool terms and commercial use” below. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied. The search card also uses three reduced copies of the same file, 640, 960 and 1280 pixels wide. | Every case not listed below |
| Search card on the app's first page, when the place is Paris, France and the check-in month is in winter | `public/img/season/paris-winter-1920.webp`, 1920 by 1280. The same generated room, with the Eiffel Tower and rooftops in snow drawn in the window, and a red route on the wall map ending at the handwritten name of the place. It is an illustration, not a photograph of a real room, view or place, and it recommends no stay. Its caption names the place and the season and says “Illustration”. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms were read on 2026-12-12: see “Image tool terms and commercial use” below. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied, with three reduced copies 640, 960 and 1280 pixels wide. | December, January, February |
| Search card on the app's first page, when the place is Amsterdam, Netherlands and the check-in month is in winter | `public/img/season/amsterdam-winter-1920.webp`, 1920 by 1280. The same generated room, with a canal with houseboats and bare trees at dusk drawn in the window, and a red route on the wall map ending at the handwritten name of the place. It is an illustration, not a photograph of a real room, view or place, and it recommends no stay. Its caption names the place and the season and says “Illustration”. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms were read on 2026-12-12: see “Image tool terms and commercial use” below. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied, with three reduced copies 640, 960 and 1280 pixels wide. | December, January, February |
| Search card on the app's first page, when the place is Kauai and the check-in month is in summer | `public/img/season/kauai-summer-1920.webp`, 1920 by 1280. The same generated room, with a green sea cliff coast in sunlight drawn in the window, and a red route on the wall map ending at the handwritten name of the place. It is an illustration, not a photograph of a real room, view or place, and it recommends no stay. Its caption names the place and the season and says “Illustration”. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms were read on 2026-12-12: see “Image tool terms and commercial use” below. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied, with three reduced copies 640, 960 and 1280 pixels wide. | June, July, August |

## The landing page

- The landing page shows one image, full screen: the same room, in the season of today's date where the library holds one, otherwise the room as it is.
- December, January and February: `public/img/season/paris-winter` (record above). June, July and August: `public/img/season/kauai-summer` (record above). Every other month: `public/img/roam-zero-state` (record above).
- A season illustration carries its caption on the landing page too: the place, the season and the word “Illustration”.
- Each image is offered in four widths (640, 960, 1280 and 1920 pixels) and the browser loads only the smallest that fills the screen.

## How an image is chosen

- The search card always shows the same room. Until a place and a check-in date are set, it shows the room as it is.
- A season illustration is shown only when the typed place is the place on its record and the check-in month, or the month chosen, is one of its months.
- Every other place, month or missing date keeps the room as it is. So does an illustration that does not load.
- The library is fixed and stored in this repository. No image is generated, searched for or fetched from the open web when a traveller uses the page.
- Each illustration was viewed before it was added: none shows a hotel sign or a business name.

## Shell prototypes

The four shell prototypes under `public/shells/` are design prototypes. They do not replace any page.

- Image: they show only the Amsterdam winter illustration recorded above, with its caption. On the trip summary card the image is small, so the caption there is the word “Illustration” alone.
- Stay photographs: none. No licensed room photograph is stored for the sample stays, so each stay shows a plain frame marked “Seller photo”.
- Icons: Lucide, ISC licence, drawn inline from the icon data.
- Map: MapLibre GL JS 5.24.1 (BSD-3-Clause), loaded from unpkg.com with an integrity check. Map style and tiles: OpenFreeMap Positron, with OpenMapTiles and OpenStreetMap data, credited on the map. This is a prototype choice. The production map provider is not decided.
- Walking routes: read once on 2026-12-12 from the OSRM foot service at routing.openstreetmap.de for six sample points and Dam Square, and stored in `public/shells/shell.js`. No route is requested when a traveller opens a shell.
- Stays, prices, ratings, sellers, the booked stay and the two friends are sample data and are labelled as such on every shell.

## Identity variants (Shell B results and Shell D workspace, three identities)

Pages `public/shells/v1-results`, `v1-workspace`, `v2-results`, `v2-workspace`, `v3-results`, `v3-workspace` and `credits`. Design prototypes: they do not replace any page.

Every photograph below is from Wikimedia Commons under CC0, CC BY-SA 2.0 or CC BY-SA 4.0. Each was viewed before it was added and shows a guest room with a bed. The same record is carried in code (`PHOTOS` in `public/shells/ident.js`), shown on `/shells/credits`, and set as the title of each image.

| File | Hotel | What the photograph shows | Author, year | Licence | Source | Changes | Added |
|---|---|---|---|---|---|---|---|
| `public/shells/img/tire-station-room-1280.jpg`, `-640.jpg` | Conscious Hotel The Tire Station | Guest room: double bed, reading lamps, curtains. Photographed November 2024. | Andy Li, 2024 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | [File:Double room of Conscious Hotel The Tire Staion 2024-11-26.jpg](https://commons.wikimedia.org/wiki/File:Double_room_of_Conscious_Hotel_The_Tire_Staion_2024-11-26.jpg) | Resized and cropped, JPEG quality 72 | 2026-12-12 |
| `public/shells/img/pulitzer-room-1280.jpg`, `-640.jpg` | Pulitzer Amsterdam | Guest room: king bed, wardrobe, desk. Photographed May 2012, before the hotel's renovation. | William J Sisti, 2012 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [File:Bedroom -1 (7248059530).jpg](https://commons.wikimedia.org/wiki/File:Bedroom_-1_(7248059530).jpg) | Resized, JPEG quality 72 | 2026-12-12 |
| `public/shells/img/dylan-loft-suite-1280.jpg`, `-640.jpg` | The Dylan Amsterdam | Guest room: double bed, bedside lamps, luggage rack. Photographed March 2024. | The Dylan Nienke, 2024 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [File:Loft Suite at The Dylan Amsterdam.jpg](https://commons.wikimedia.org/wiki/File:Loft_Suite_at_The_Dylan_Amsterdam.jpg) | Resized, JPEG quality 72 | 2026-12-12 |
| `public/shells/img/generator-twin-room-1280.jpg`, `-640.jpg` | Generator Amsterdam | Guest room: two single beds, corner windows. Photographed March 2016. | GeneratorWiki, 2016 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [File:AMSTERDAM19.jpg](https://commons.wikimedia.org/wiki/File:AMSTERDAM19.jpg) | Resized, JPEG quality 72 | 2026-12-12 |

- Attribution placement: author and licence are in each image's title, and the full record with licence and source links is on `/shells/credits`, linked from every page footer.
- CC BY-SA photographs: the resized copies stay under the same licence as their source.
- Known limits: the Pulitzer photograph is from 2012, before the hotel's renovation, and does not show the room as it is today. The Dylan and Generator photographs were uploaded by accounts that appear to belong to the hotels; no permission ticket was checked beyond the licence stated on the file page.
- Only four Amsterdam hotels had a usable, licensed guest-room photograph in the search made on 2026-12-12, so the fixture has four stays. No placeholder image is used.
- Hotel names and positions are real. Prices, ratings, room details, sellers, the booked stay and the circle recommendation ("Anika", an invented name) are fixture data, and every page footer says so.
- Rule from 2026-12-12: every shell and variant opens with empty fields. The fixture loads only from "Load example". Remembered context is offered as a card with Use and Dismiss. In the empty state Shell A shows the plain room illustration recorded above, not a place illustration.
- Map: MapLibre GL JS 5.24.1 with the OpenFreeMap Positron style, recoloured in the page for each identity. Fonts: Inter, Bricolage Grotesque, Instrument Serif and Sora from Google Fonts (SIL Open Font Licence).
- Walking routes: read once on 2026-12-12 from the OSRM foot service at routing.openstreetmap.de for the four hotel positions and Dam Square, and stored in `public/shells/ident.js`. Only coordinates were sent.

## Library prototype (`shells-lab`, served at `/shells/lab/`)

Source in `shells-lab/` (Next.js, React, Tailwind, shadcn/ui on Radix, Lucide, MapLibre, Motion, assistant-ui). The static export is copied to `public/shells/lab/` by `shells-lab/sync.sh`. A design prototype: it does not replace any page and it calls no Roam API.

- Room photographs: the same eight Wikimedia Commons files recorded under "Identity variants" above, read from `public/shells/img/`.
- Place photographs: three, listed below. Each was viewed before it was added. Each is shown only after a traveller chooses that place as the walking anchor: in the "Walk to" list and beside the route on the stay page.
- The record for every photograph is carried in code (`shells-lab/src/lib/fixture-data.json`), shown on `/shells/lab/credits/`, and set as the title of each image.
- Real: hotel names, areas and coordinates; photographs; map; walking routes and minutes.
- Fixture: prices, ratings, rooms, bed and bathroom facts, sellers, cancellation terms, the read time, the saved trip, and the circle recommendation. "Anika" is an invented name. The footer of every page says so.
- Walking routes: read once on 2026-12-12 from the OSRM foot service at routing.openstreetmap.de for the four hotels and three anchors (Dam Square, Amsterdam Centraal, Rijksmuseum), and stored in `fixture-data.json`. No route is requested when a traveller opens a page.
- Map: MapLibre GL JS 6.22.0 (BSD-3-Clause), bundled. Style and tiles: OpenFreeMap Positron with OpenMapTiles and OpenStreetMap data, recoloured per identity and credited on the map. A prototype choice; the production map provider is not decided.
- Icons: Lucide (ISC). Fonts: Inter, Bricolage Grotesque, Instrument Serif and Sora (SIL Open Font Licence), self-hosted by the build.

| File | Place | What the photograph shows | Author, year | Licence | Source | Changes | Added |
|---|---|---|---|---|---|---|---|
| `place-dam-square-1280.jpg`, `-640.jpg` | Dam Square | Dam Square, Amsterdam: the Royal Palace and the Nieuwe Kerk. Photographed February 2017. | C messier, 2017 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [File:Dam Amsterdam 7308.jpg](https://commons.wikimedia.org/wiki/File:Dam_Amsterdam_7308.jpg) | Resized | 2026-12-12 |
| `place-centraal-1280.jpg`, `-640.jpg` | Amsterdam Centraal | Amsterdam Centraal: the station front seen from the water. Photographed September 2024. | Ibex73, 2024 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [File:Amsterdam Centraal 2024 02.jpg](https://commons.wikimedia.org/wiki/File:Amsterdam_Centraal_2024_02.jpg) | Resized | 2026-12-12 |
| `place-rijksmuseum-1280.jpg`, `-640.jpg` | Rijksmuseum | Rijksmuseum, Amsterdam: the south front seen from Museumplein. Photographed September 2016. | C messier, 2016 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [File:Rijksmuseum from Museumplein 2523.jpg](https://commons.wikimedia.org/wiki/File:Rijksmuseum_from_Museumplein_2523.jpg) | Resized | 2026-12-12 |

## Glass Stays entry (`/shells/lab/stays/`)

A design prototype on the preview branch. One generated room sits behind the search card. When a traveller enters a place the library holds, the room changes to the illustration for that place and season. Glass is used on this page and on the sheet opened from it only; results, the stay page, booking, prices and approvals stay on solid surfaces.

- Images: the four generated illustrations already recorded in the table at the top of this file. No new image was made for this prototype, and nothing is generated when a traveller searches. Files are fixed, in `public/img/` and `public/img/season/`.
- Count and size: 4 images in 16 files (640, 960, 1280 and 1920 pixels wide, WebP), 1.62 MB in total. Neutral room 304 kB, Amsterdam winter 456 kB, Kauai summer 447 kB, Paris winter 411 kB.
- Record in code: `shells-lab/src/lib/place-images.ts` holds every image with its source, licence note and date, and the place and season lookup table. `/shells/lab/credits/` lists them. The caption on the page reads place, season and "Illustration".
- Lookup rule: the place text is matched to a name in the table (case, accents and punctuation ignored). With dates, the illustration shows only when the library holds the season of the check-in month; otherwise the neutral room stays. Without dates, the season of the current month shows if held, otherwise the first season held, and the caption states which. A place the table does not hold keeps the neutral room. No stand-in image is ever shown.
- Shared names: "Paris" alone keeps the neutral room and offers "Paris, France" and "Paris, Texas, United States". Only "Paris, France" has an illustration. A name followed by a word outside the table's list for that place (for example "Amsterdam, New York") keeps the neutral room.
- Loading: the neutral room loads with the page. A place illustration is requested only after the place is recognised, at the width the screen needs, and is shown only once it has loaded. If it fails, the neutral room stays.

To add a place or a season:

1. Confirm the place is a popular search. The library grows by demand, not by list.
2. Generate the same room with the new view in the window and the route and place name on the wall map. View the result before it is used.
3. Export four WebP files, 640, 960, 1280 and 1920 pixels wide, named `<place>-<season>-<width>.webp`, into `public/img/season/`.
4. Add one image record and one season line to `shells-lab/src/lib/place-images.ts`: months, names the place is known by, the words allowed after the name, and whether the bare name is enough.
5. Add the image to the table under "The landing page" in this file, with its source and date.
6. Run `shells-lab/sync.sh` and check the page with and without dates.

## Image tool terms and commercial use

Read on 2026-12-12. The tool is recorded as "the Muse image tool". This section assumes that means Meta's Muse Image inside Meta AI. The owner has still to confirm the tool and the account used.

- Terms that apply to the consumer product: Meta AIs Terms of Service (effective 2026-05-13, facebook.com/legal/ai-terms) and Meta Terms of Service (effective 2025-01-01).
- Ownership of an output: not stated. The user keeps rights in the prompt only.
- Commercial use: neither granted nor forbidden. The words "commercial" and "licence" do not appear in the AI terms. No personal-use-only limit is stated.
- Warranties: none, including on third-party rights. The user is responsible for how an output is used.
- Not allowed: use that infringes another party's rights, and use that deceives or misleads.
- Marking: Meta states that Muse Image outputs carry an invisible watermark. The original file must be kept unedited.
- The route with explicit commercial terms: the Meta Model API (dev.meta.ai/legal/terms-of-service, updated 2026-12-02). It states the service is for commercial use and that the user owns outputs as against Meta. Muse Image is listed there at US$0.01 an image. Making the library through that route would settle commercial use. No account or key has been created for it.
- Rules Roam keeps for every image: no real person, no brand, no logo, no hotel sign; the caption says "Illustration"; the image is never presented as a real room, place or recommendation.
- Record to keep for each image: the day it was made, the exact prompt and any reference image, the account, the tool and model name, the original unedited file, and a saved copy of the terms as they stood that day. The prompt and the account are not yet on file for the four images held.
- What is customised: the location and the season only (the view in the window, and the route and name on the wall map). With dates, the season is the one of the check-in month. Check-out does not change the image. Nothing is generated during a search.

## Proposed, not yet made: Amsterdam in summer

No file exists, so Amsterdam with summer dates keeps the neutral room. The entry is prepared in `PROPOSED` in `shells-lab/src/lib/place-images.ts` and is not active.

- Months: June, July, August. File name: `amsterdam-summer-<width>.webp` in `public/img/season/`.
- Reference image: `public/img/roam-zero-state.webp`, so the room stays the same.
- Prompt: "Use the attached room image as the reference and keep it exactly: the same room, bed, lamp, wall map, window frame, camera position and framing, 3:2. Change only two things. One: the view in the window becomes the same Amsterdam canal in summer, with houseboats, canal houses, trees in full green leaf, bicycles on the bridge and warm evening sunlight. Two: the wall map keeps the same red route ending at the handwritten name Amsterdam. No people, no hotel sign, no business name, no logo, no text other than the word Amsterdam on the map."
- Before it is used: view it beside `amsterdam-winter` to confirm the room matches, export the four widths, add the record, and move the entry from `PROPOSED` to `PLACES`.

## Library maintenance

- Size today: 4 images, 16 files, 1.62 MB. Each new place and season adds 4 files and about 0.45 MB to the repository, and nothing to a page until that place is typed.
- Growth rule: a place is added when it is a popular search, one season at a time, starting with the season travellers search most.
- Each place needs up to four seasons. Where a season is missing, the neutral room shows. That is the correct behaviour, not an error.
- Review: when the image tool's terms change, re-read them and update the section above. When the room itself is redrawn, every place image must be redrawn from the new room.
- Cost: about 15 minutes of the owner's time an image in the consumer tool, or US$0.01 an image through the Meta Model API, plus the same viewing and export steps.

## No longer shown

Two photographs from Wikimedia Commons were shown on the search card until 2026-12-11 and are no longer used: “Napali Coast” by Romain Guy (CC0 1.0) and “Amsterdam Canal Houses” by Kaci Baum (CC0 1.0). Neither was stored in this repository.
