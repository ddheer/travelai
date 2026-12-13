// Roam's room illustrations: the files held here. A place this library does not hold gets its image from src/lib/scene.ts, made on request
// with the same tool (the owner's direction, 12 December 2026). Nothing is searched for or fetched from the open web.
// Every image is the same generated room. A place image changes only the view in the window and the route on the wall map.
// None is a photograph of a real room or place, and none recommends a stay.

export const WIDTHS = [640, 960, 1280, 1920] as const;
export type Season = "winter" | "spring" | "summer" | "autumn";
export const SEASON_LABEL: Record<Season, string> = { winter: "Winter", spring: "Spring", summer: "Summer", autumn: "Autumn" };

export type ImageRec = {
  id: string;
  files: Record<(typeof WIDTHS)[number], string>;
  alt: string;
  what: string;          // what the image shows, for the licence record
  source: string;        // who made it and how
  licence: string;
  supplied: string;      // the day the file was supplied
  generated: true;
  terms: string;         // the image tool's terms, as read
  commercial: string;    // whether commercial use is settled
  custom: string;        // what changes from one image to the next, and what never does
};
const TOOL = "Generated with the Muse image tool, at the project owner's direction.";
const LICENCE = "Supplied by the owner of this project as a mood illustration only.";
// Read on 12 December 2026, on the understanding that the tool is Meta's Muse Image inside Meta AI. The owner confirmed the tool is Muse on 12 December 2026.
const TERMS = "Meta AIs Terms of Service (effective 13 May 2026) and Meta Terms of Service (effective 1 January 2025), read 12 December 2026. They do not say who owns an output, neither grant nor forbid commercial use, give no warranty on third-party rights, and forbid use that deceives or misleads.";
const COMMERCIAL = "Not settled. The consumer terms do not forbid commercial display and do not grant it. The Meta Model API terms do grant commercial use and output ownership, so making the same images through that route would settle it.";
const CUSTOM = "Customised by location and season only: the view in the window and the route and place name on the wall map. With dates, the season is the one of the check-in month. The room never changes, and no image is made when a traveller searches.";
const season = (file: string) => Object.fromEntries(WIDTHS.map((w) => [w, `/img/season/${file}-${w}.webp`])) as ImageRec["files"];

export const NEUTRAL: ImageRec = {
  id: "room",
  files: { 640: "/img/roam-zero-state-640.webp", 960: "/img/roam-zero-state-960.webp", 1280: "/img/roam-zero-state-1280.webp", 1920: "/img/roam-zero-state.webp" },
  alt: "",
  what: "A generated hotel room at dusk: a bed, a lamp, a wall map and a window with a soft city view. No place is named.",
  source: TOOL, licence: LICENCE, supplied: "2026-12-11", generated: true, terms: TERMS, commercial: COMMERCIAL, custom: "The room as it is. No place, no season.",
};

export type PlaceRec = {
  id: string;
  name: string;            // shown in the caption
  label: string;           // shown in the suggestion list
  names: string[];         // what a traveller may type for this place, already normalised
  qualifiers: string[];    // words that may follow the name and still mean this place
  bare: boolean;           // true when the name alone means this place; false when another well-known place shares the name
  seasons: Partial<Record<Season, { months: number[]; image: ImageRec }>>;
};

function img(id: string, place: string, s: Season, view: string): ImageRec {
  return {
    id, files: season(id), alt: `Illustration: the room with ${view} in the window.`,
    what: `The same generated room, with ${view} drawn in the window, and a red route on the wall map ending at the handwritten name ${place}. ${SEASON_LABEL[s]}.`,
    source: TOOL, licence: LICENCE, supplied: "2026-12-11", generated: true, terms: TERMS, commercial: COMMERCIAL, custom: CUSTOM,
  };
}

// The lookup table. To add a place or a season: add the four files, then one entry here. See PHOTO-LICENCES.md for the steps.
export const PLACES: PlaceRec[] = [
  {
    id: "amsterdam", name: "Amsterdam", label: "Amsterdam, Netherlands", names: ["amsterdam"],
    qualifiers: ["netherlands", "the", "nl", "holland", "north", "noord"], bare: true,
    seasons: { winter: { months: [12, 1, 2], image: img("amsterdam-winter", "Amsterdam", "winter", "a canal with houseboats and bare trees at dusk") } },
  },
  {
    id: "paris", name: "Paris", label: "Paris, France", names: ["paris"],
    qualifiers: ["france", "fr", "ile", "de"], bare: false,
    seasons: { winter: { months: [12, 1, 2], image: img("paris-winter", "Paris", "winter", "the Eiffel Tower and rooftops in snow") } },
  },
  {
    id: "kauai", name: "Kauai", label: "Kauai, Hawaii, United States", names: ["kauai"],
    qualifiers: ["hawaii", "hi", "island", "usa", "us", "united", "states"], bare: true,
    seasons: { summer: { months: [6, 7, 8], image: img("kauai-summer", "Kauai", "summer", "a green sea-cliff coast in sunlight") } },
  },
];
// Proposed, not active: no file exists for these yet, so the page keeps the neutral room for them.
// An entry moves into PLACES only after its four files are added, viewed and recorded.
export const PROPOSED: { place: string; season: Season; months: number[]; file: string; view: string; prompt: string }[] = [
  {
    place: "amsterdam", season: "summer", months: [6, 7, 8], file: "amsterdam-summer",
    view: "the same canal with houseboats, trees in full leaf and warm evening light",
    prompt: "Use the attached room image as the reference and keep it exactly: the same room, bed, lamp, wall map, window frame, camera position and framing, 3:2. Change only two things. One: the view in the window becomes the same Amsterdam canal in summer, with houseboats, canal houses, trees in full green leaf, bicycles on the bridge and warm evening sunlight. Two: the wall map keeps the same red route ending at the handwritten name Amsterdam. No people, no hotel sign, no business name, no logo, no text other than the word Amsterdam on the map.",
  },
];

// Places that share a name with a library place. They are offered in the list and never given an image.
export const SAME_NAME: { label: string; name: string }[] = [{ label: "Paris, Texas, United States", name: "paris" }];

export const IMAGES: ImageRec[] = [NEUTRAL, ...PLACES.flatMap((p) => Object.values(p.seasons).map((s) => s!.image))];

export function norm(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯʻ‘’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

// The library place a typed place means, or null. Anything not understood is null: the neutral room stays.
export function recognise(text: string): PlaceRec | null {
  const t = norm(text); if (!t) return null;
  for (const p of PLACES) for (const n of p.names) {
    if (t === n) return p.bare ? p : null;
    if (t.startsWith(n + " ")) {
      const rest = t.slice(n.length + 1).split(" ");
      if (rest.every((w) => p.qualifiers.includes(w))) return p;
    }
  }
  return null;
}

// Suggestions under the place field, so a shared name is the traveller's choice, not Roam's guess.
export function suggest(text: string): string[] {
  const t = norm(text); if (t.length < 2) return [];
  const all = [...PLACES.map((p) => ({ label: p.label, name: p.names[0] })), ...SAME_NAME];
  const out = all.filter((x) => norm(x.label) !== t && (norm(x.label).startsWith(t) || x.name.startsWith(t)));
  return out.map((x) => x.label).slice(0, 5);
}

export type Pick = { place: PlaceRec; season: Season; image: ImageRec; caption: string };

// Which illustration to show. With dates: the season of the check-in month, where the library holds it; otherwise none.
// Without dates: the season of today's month where the library holds it, otherwise the first season the library holds for the place.
export function pickImage(place: string, checkIn: string | null, today = new Date()): Pick | null {
  const p = recognise(place); if (!p) return null;
  const entries = Object.entries(p.seasons) as [Season, { months: number[]; image: ImageRec }][];
  if (!entries.length) return null;
  const month = checkIn ? Number(checkIn.slice(5, 7)) : today.getMonth() + 1;
  let hit = entries.find(([, s]) => s.months.includes(month));
  if (!hit && !checkIn) hit = entries[0];
  if (!hit) return null;
  return { place: p, season: hit[0], image: hit[1].image, caption: `${p.name} · ${SEASON_LABEL[hit[0]]} · Illustration` };
}

export function srcSet(i: ImageRec) { return WIDTHS.map((w) => `${i.files[w]} ${w}w`).join(", "); }
