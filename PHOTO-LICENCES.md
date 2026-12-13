# Image licences

Every image Roam's own pages display is listed here with its licence. The same records sit in the code beside each image (`IMAGES` in `public/roam-journey.js`). Seller photographs shown in search results are not covered by this file.

| Used on | Image | Author | Licence | Source record | Read on | How it is used | Check-in months it is shown for |
|---|---|---|---|---|---|---|---|
| Landing page in every month not listed in “The landing page” below, and the search card on the app's first page whenever no season illustration applies | `public/img/roam-zero-state.webp`, 1920 by 1280. A generated mood illustration of a hotel room. It is not a photograph of a real room or place, it carries no caption, and it is never presented as one. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms have not been read for this record. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied. The search card also uses three reduced copies of the same file, 640, 960 and 1280 pixels wide. | Every case not listed below |
| Search card on the app's first page, when the place is Paris, France and the check-in month is in winter | `public/img/season/paris-winter-1920.webp`, 1920 by 1280. The same generated room, with the Eiffel Tower and rooftops in snow drawn in the window, and a red route on the wall map ending at the handwritten name of the place. It is an illustration, not a photograph of a real room, view or place, and it recommends no stay. Its caption names the place and the season and says “Illustration”. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms have not been read for this record. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied, with three reduced copies 640, 960 and 1280 pixels wide. | December, January, February |
| Search card on the app's first page, when the place is Amsterdam, Netherlands and the check-in month is in winter | `public/img/season/amsterdam-winter-1920.webp`, 1920 by 1280. The same generated room, with a canal with houseboats and bare trees at dusk drawn in the window, and a red route on the wall map ending at the handwritten name of the place. It is an illustration, not a photograph of a real room, view or place, and it recommends no stay. Its caption names the place and the season and says “Illustration”. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms have not been read for this record. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied, with three reduced copies 640, 960 and 1280 pixels wide. | December, January, February |
| Search card on the app's first page, when the place is Kauai and the check-in month is in summer | `public/img/season/kauai-summer-1920.webp`, 1920 by 1280. The same generated room, with a green sea cliff coast in sunlight drawn in the window, and a red route on the wall map ending at the handwritten name of the place. It is an illustration, not a photograph of a real room, view or place, and it recommends no stay. Its caption names the place and the season and says “Illustration”. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood illustration only. The tool's terms have not been read for this record. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied, with three reduced copies 640, 960 and 1280 pixels wide. | June, July, August |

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

## No longer shown

Two photographs from Wikimedia Commons were shown on the search card until 2026-12-11 and are no longer used: “Napali Coast” by Romain Guy (CC0 1.0) and “Amsterdam Canal Houses” by Kaci Baum (CC0 1.0). Neither was stored in this repository.
