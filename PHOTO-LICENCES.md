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

## No longer shown

Two photographs from Wikimedia Commons were shown on the search card until 2026-12-11 and are no longer used: “Napali Coast” by Romain Guy (CC0 1.0) and “Amsterdam Canal Houses” by Kaci Baum (CC0 1.0). Neither was stored in this repository.
