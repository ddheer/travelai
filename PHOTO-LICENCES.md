# Image licences

Every image Roam's own pages display is listed here with its licence. The same records sit in the code beside each image (`IMAGES` in `public/roam-journey.js`). Seller photographs shown in search results are not covered by this file.

| Used on | Image | Author | Licence | Source record | Read on | How it is used | Month photographed |
|---|---|---|---|---|---|---|---|
| Landing page, and the search card on the app's first page until a place is typed | `public/img/roam-zero-state.webp`, 1920 by 1280. A generated mood image of a hotel room. It is not a photograph of a real room or place, it carries no caption, and it is never presented as one. | Generated with the Muse image tool, at the project owner's direction | Supplied by the owner of this project, who states the tool and that it is a mood image only. The tool's terms have not been read for this record. | Supplied directly on 2026-12-11 | 2026-12-11 | Stored in this repository, unchanged from the file supplied. The search card also uses three reduced copies of the same file, 640, 960 and 1280 pixels wide (`roam-zero-state-640.webp`, `-960.webp`, `-1280.webp`), and the browser takes the smallest that fills the space. | Not applicable: generated |
| Search card on the app's first page, when the place is Kauai | "Napali Coast", the Napali Coast of Kauai from the air | Romain Guy | CC0 1.0, public domain dedication | https://commons.wikimedia.org/wiki/File:Napali_Coast_-_Flickr_-_romainguy.jpg | 2026-12-11, from the Wikimedia Commons licence record of the file | Linked from Wikimedia Commons in four sizes (500, 960, 1280 and 1920 pixels wide), unchanged. Not stored in this repository. | July, as the source record states (3 July 2011) |
| Search card on the app's first page, when the place is Amsterdam, Netherlands | "Amsterdam Canal Houses" | Kaci Baum | CC0 1.0, public domain dedication | https://commons.wikimedia.org/wiki/File:Amsterdam_Canal_Houses_(Unsplash).jpg | 2026-12-11, from the Wikimedia Commons licence record of the file | Linked from Wikimedia Commons in four sizes (500, 960, 1280 and 1920 pixels wide), unchanged. Not stored in this repository. | May, as the source record states (24 May 2017) |

CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/

## How an image is chosen

- Until a place is typed, the search card shows the generated mood image.
- A place photograph is shown only when the typed place is the place on its record. Every other place keeps the mood image.
- Where a place has more than one photograph, the one taken in the month of the trip is shown first, then one from the same season, then the first on record. Today each place has one photograph, so the caption states the month it was taken.
- If a place photograph does not load, the mood image is shown in its place.
- No image is searched for or fetched from the open web when the page runs. Every image the page can show is listed above.
