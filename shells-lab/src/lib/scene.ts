"use client";
// The room illustration for a place the fixed library does not hold. Roam's server asks Meta's Muse Image to redraw the window view and the
// wall map of the same room, once for a place and a span of the year. Only the place name and the month leave this page, and only to Roam's server.
// Until the image arrives, and whenever it cannot be made, the neutral room stays.
import { useEffect, useState } from "react";
import { passHeader } from "@/lib/live";
import { ImageRec, Pick, PlaceRec, SEASON_LABEL, Season, pickImage } from "@/lib/place-images";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// One request address for each span of the year, so the same image serves every date inside it.
const SPAN_MONTH = [1, 1, 4, 4, 4, 7, 7, 7, 10, 10, 10, 1];
const made = new Map<string, Promise<{ url: string; name: string; season: string } | null>>();

function ask(place: string, month: number) {
  const q = place.toLowerCase().replace(/\s+/g, " ").trim(); const m = SPAN_MONTH[month - 1];
  const key = q + "|" + m;
  let p = made.get(key);
  if (!p) {
    p = fetch(`/api/scene?place=${encodeURIComponent(q)}&m=${m}`, { headers: passHeader() })
      .then(async (r) => (r.ok && (r.headers.get("content-type") ?? "").startsWith("image/")
        ? { url: URL.createObjectURL(await r.blob()), name: decodeURIComponent(r.headers.get("x-roam-place") ?? ""), season: r.headers.get("x-roam-season") ?? "" } : null))
      .catch(() => null);
    made.set(key, p);
    // A request that brought no image is not remembered, so the next look at this place asks again.
    p.then((r) => { if (!r) made.delete(key); });
  }
  return p;
}

function record(id: string, url: string, name: string, month: string): { place: PlaceRec; image: ImageRec } {
  const image: ImageRec = {
    id, files: { 640: url, 960: url, 1280: url, 1920: url }, alt: `Illustration: the room with ${name} in the window.`,
    what: `The same generated room, with ${name} around ${month} drawn in the window and marked on the wall map.`,
    source: "Generated with Meta's Muse Image through the Meta Model API, on the project owner's account, when a traveller first chose this place.",
    licence: "Output owned by the account holder under the Meta Model API terms.", supplied: new Date().toISOString().slice(0, 10), generated: true,
    terms: "Meta Model API terms of service and acceptable use policy, read 12 December 2026: outputs belong to the account holder, commercial use is intended, and provenance marks must be kept.",
    commercial: "Granted by the Meta Model API terms.",
    custom: "Customised by location and time of year only: the view in the window and the route and place name on the wall map. The room never changes.",
  };
  return { place: { id, name, label: name, names: [], qualifiers: [], bare: false, seasons: {} }, image };
}

// The image to show for a place and a check-in date: the fixed library first, then a generated one.
// `settled` is false while the place is still being typed, so a half-typed name that happens to be a town is not drawn.
// `drawing` names the place while its image is being made, which takes about half a minute the first time.
export function usePlaceScene(place: string, checkIn: string | null, on = true, settled = true): { pick: Pick | null; drawing: string | null } {
  const held = on ? pickImage(place, checkIn) : null;
  const [gen, setGen] = useState<Pick | null>(null);
  const [drawing, setDrawing] = useState<string | null>(null);
  const text = place.trim();
  useEffect(() => {
    setGen(null); setDrawing(null);
    if (!on || !settled || held || text.length < 3) return;
    let live = true;
    const month = checkIn ? Number(checkIn.slice(5, 7)) : new Date().getMonth() + 1;
    const typed = text.split(",")[0].trim();
    // The note appears only if the image is not already at hand.
    const note = setTimeout(() => { if (live) setDrawing(typed); }, 700);
    const t = setTimeout(() => {
      ask(text, month).then((r) => {
        clearTimeout(note);
        if (!live) return;
        setDrawing(null);
        if (!r) return;
        const name = r.name || typed;
        const id = "made-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + SPAN_MONTH[month - 1];
        // The caption names the season where the place has one, and the month where it does not.
        const season = (["winter", "spring", "summer", "autumn"] as Season[]).find((x) => x === r.season);
        setGen({ ...record(id, r.url, name, MONTHS[month - 1]), season: season ?? "winter", caption: `${name} · ${season ? SEASON_LABEL[season] : MONTHS[month - 1]} · Illustration` });
      });
    }, 300);
    return () => { live = false; clearTimeout(t); clearTimeout(note); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, checkIn, on, settled, held?.image.id]);
  return { pick: held ?? gen, drawing: held ? null : drawing };
}
