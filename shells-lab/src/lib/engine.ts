// The criteria engine for the prototype: pure functions, a set of stays in, sections out.
// The set is either the live search answer or the labelled example. The rules are the same for both.
// Order rule: fit first, then the best balance of everything the traveller asked for: whole-stay total (tax compared
// like for like), walk to the place they want to stay near, cancellation terms and rating. The weights are in RANK below.
// Commission, points and cards never enter this file.
import { ANCHORS, AnchorId, Offer, READ_TIME, ROUTES, Room, SELLERS, STAYS, Stay } from "./fixture";

export type Want = "queen" | "bath" | "kit" | "r8" | "r9" | "free";
export type Criteria = {
  place: string;
  checkIn: string | null;
  checkOut: string | null;
  datesOpen: boolean;          // "Not decided yet": prices are shown per night
  adults: number;
  children: number;
  childAges: (number | null)[];   // one per child, empty until the traveller gives it: sellers price a child by age
  rooms: number;
  want: Want[];
  more: string[];              // what the traveller added in their own words; sellers' data cannot confirm these yet
  budget: number | null;       // US dollars: the whole stay, or one night when budgetPer is "night"
  budgetPer: "total" | "night";
  anchor: AnchorId | null;     // the example's three places
  near: string;                // live: a landmark, area or address, as typed
  walk: number | null;         // minutes
  rank?: string[];             // the traveller's own order of what matters: need keys, "near" and "price". Absent: Roam's order
  soft?: string[];             // needs the traveller marked nice to have. Every other need is a must-have
};
// What the traveller can order: each need, the place to stay near, and the total price.
export type FactorKey = Want | "near" | "price";
export function factorsOf(c: Criteria): FactorKey[] {
  const base: FactorKey[] = [...c.want, ...(hasAnchor(c) ? ["near" as const] : []), "price"];
  const ranked = (c.rank ?? []).filter((k): k is FactorKey => base.includes(k as FactorKey));
  return [...ranked, ...base.filter((k) => !ranked.includes(k))];
}
export const isSoft = (c: Criteria, k: string) => (c.soft ?? []).includes(k);
export const custom = (c: Criteria) => !!c.rank?.length || !!c.soft?.length;
export function factorLabel(c: Criteria, k: FactorKey, anchor = "") {
  return k === "price" ? "Total price" : k === "near" ? `Stay near ${anchor || c.near.trim() || (c.anchor ? ANCHORS[c.anchor].name : "")}${c.walk ? `, within ${c.walk} minutes` : ""}` : WANT_LABEL[k];
}
const factorOf = (failKey: string) => (failKey === "walk" ? "near" : failKey);
// One set of stays, read for one place, dates and party.
export type Dataset = {
  live: boolean; key: string; stays: Stay[];
  at: { lat: number; lng: number } | null;                       // where the search was made around
  anchor: { name: string; lat: number; lng: number } | null;     // what walking times are measured to
  walks: Record<string, { min: number; m: number; line?: [number, number][] }>;
  asked: string[]; failed: string[]; readTime: string; notes: string[];
  partial?: boolean;                                              // first prices only: the slower sellers are still being read
  counts?: Record<string, number>;                                // stays each seller returned
  why?: Record<string, string>;                                   // why a seller has no prices: the search's own reason code
};
export type Show = "all" | "hotel" | "rental";
export const kindOf = (s: Stay): "hotel" | "rental" => s.type === "rental" ? "rental" : "hotel";
export const SHOW_LABEL: Record<Show, string> = { all: "All", hotel: "Hotels", rental: "Vacation rentals" };
// Why a seller has no prices, in plain words. "not_located" means the seller was never asked: it is searched by map position.
export function whyShort(code?: string) {
  return code === "not_located" ? "not searched" : code === "timeout" ? "took too long" : code === "not_connected" ? "not connected" : "could not be reached";
}
const names = (l: string[]) => l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`;
export function whyText(failed: string[], why: Record<string, string> = {}, place = ""): { text: string; again: boolean } {
  const of = (codes: string[]) => failed.filter((f) => codes.includes(why[f] ?? "other"));
  const lost = of(["not_located"]), slow = of(["timeout"]), off = of(["not_connected"]);
  const rest = failed.filter((f) => !lost.includes(f) && !slow.includes(f) && !off.includes(f));
  const p: string[] = [];
  if (lost.length) p.push(`${names(lost)} ${lost.length === 1 ? "was" : "were"} not searched, because Roam could not find ${place ? `“${place}”` : "this place"} on the map and ${lost.length === 1 ? "it searches" : "they search"} by map position. Choose the place from the list under Edit search.`);
  if (slow.length) p.push(`${names(slow)} took too long to answer.`);
  if (rest.length) p.push(`${names(rest)} could not be reached.`);
  if (off.length) p.push(`${names(off)} ${off.length === 1 ? "is" : "are"} not connected in this preview.`);
  return { text: p.join(" "), again: slow.length + rest.length > 0 };
}
export function fixtureData(c: Criteria): Dataset {
  const a = c.anchor ? ANCHORS[c.anchor] : null;
  const walks: Dataset["walks"] = {};
  if (c.anchor) for (const s of STAYS) walks[s.id] = ROUTES[`${c.anchor}:${s.id}`];
  return { live: false, key: "example", stays: STAYS, at: null, anchor: a ? { name: a.name, lat: a.lat, lng: a.lng } : null, walks, asked: SELLERS, failed: [], readTime: READ_TIME, notes: [] };
}
export function hasAnchor(c: Criteria) { return !!c.anchor || !!c.near.trim(); }
export const EMPTY: Criteria = {
  place: "", checkIn: null, checkOut: null, datesOpen: false, adults: 0, children: 0, childAges: [], rooms: 1,
  want: [], more: [], budget: null, budgetPer: "total", anchor: null, near: "", walk: null,
};
// A search read from a link written before a field existed is completed with the empty values.
export function tidy(raw: Partial<Criteria> & { who?: unknown }): Criteria {
  const c = { ...EMPTY, ...raw } as Criteria;
  delete (c as { who?: unknown }).who;   // older links carried a "who is travelling" answer; the search no longer asks it
  c.more = Array.isArray(c.more) ? c.more.filter((x) => typeof x === "string" && x.trim()).slice(0, 8) : [];
  c.want = Array.isArray(c.want) ? c.want.filter((w) => w in WANT_LABEL) : [];
  c.budgetPer = c.budgetPer === "night" ? "night" : "total";
  const keys = (a: unknown) => (Array.isArray(a) ? a.filter((k) => typeof k === "string" && (k in WANT_LABEL || k === "near" || k === "price")) : []);
  c.rank = keys(c.rank); c.soft = keys(c.soft).filter((k) => k !== "price");
  if (!c.rank.length) delete c.rank; if (!c.soft.length) delete c.soft;
  c.rooms = Math.max(1, Number(c.rooms) || 1);
  c.children = Math.max(0, Math.min(8, Math.round(Number(c.children) || 0)));
  const ages = Array.isArray(c.childAges) ? c.childAges : [];
  c.childAges = Array.from({ length: c.children }, (_, i) => { const a = ages[i]; return typeof a === "number" && a >= 0 && a <= 17 ? Math.round(a) : null; });
  return c;
}
// The budget as a whole-stay total, whichever way it was typed.
export function budgetTotal(c: Criteria): number | null {
  if (!c.budget) return null;
  if (c.budgetPer !== "night") return c.budget;
  const n = nightsOf(c); return n > 0 ? c.budget * n : null;
}
export function budgetText(c: Criteria) { return c.budget ? money(c.budget) + (c.budgetPer === "night" ? " a night" : " total") : ""; }
function budgetPatch(c: Criteria, total: number): Partial<Criteria> { const n = nightsOf(c); return { budget: c.budgetPer === "night" && n > 0 ? Math.ceil(total / n) : Math.ceil(total) }; }
export const WANT_LABEL: Record<Want, string> = {
  queen: "Queen bed", bath: "Private bathroom", kit: "Kitchen", r8: "Rated 8+", r9: "Rated 9+", free: "Free cancellation",
};
// A Circle note is "the same kind of trip" only where the party itself shows it: a family note and a search with children.
export const sameTrip = (c: Criteria, who: string) => who === "family" && c.children > 0;

export type Check = { key: string; label: string; ok: boolean; unknown?: boolean };
export type Fail = { key: string; factor: string; actual: string; asked: string; accept: string; subject: "stay" | "room"; bend: Bend; unknown?: boolean };
export type Bend = { label: string; patch: Partial<Criteria> };
export type Row = {
  stay: Stay; offer: Offer; room: Room;
  total: number; perNight: boolean; rooms: number;
  checks: Check[]; fails: Fail[];
  walk: { min: number; m: number; anchor: string } | null;
  badge: { name: string; how: string; same: boolean } | null;
  saving?: number; head?: string; body?: string;   // trade-offs
  reasons?: string[]; bend?: Bend;                  // set aside
  others: number;                                   // other sellers with a price
  why?: string;                                     // the pick: the reason it is first, in plain words
  flex?: string;                                    // a nudge about cancellation at another seller of the same room
  unread?: boolean;                                 // live: the rooms of this stay have not been read yet
  gave?: Fail[];                                    // nice-to-have needs this stay does not meet; they never set a stay aside
  match?: MatchItem[];                              // every need, what the seller states for it, and who states it
  versus?: string;                                  // what this stay costs against the pick, or the pick against the next stay
};
// One need, checked against what a seller states. "yes": confirmed. "unknown": the seller does not state it. "no": not met.
export type MatchItem = { key: string; need: string; must: boolean; status: "yes" | "unknown" | "no"; stated: string; by: string };
export function matchCount(m: MatchItem[] = []) {
  return { n: m.length, yes: m.filter((x) => x.status === "yes").length, unknown: m.filter((x) => x.status === "unknown").length, no: m.filter((x) => x.status === "no").length };
}
export function matchText(m: MatchItem[] = []) {
  const k = matchCount(m);
  return `${k.yes} of ${k.n} need${k.n === 1 ? "" : "s"} confirmed${k.unknown ? ` · ${k.unknown} not stated` : ""}${k.no ? ` · ${k.no} not met` : ""}`;
}
export type Result = {
  state: "need" | "invalid" | "none" | "ok";
  missing: string[];
  reason?: string;
  bends: Bend[];
  pick: Row | null; others: Row[]; tradeoffs: Row[]; aside: Row[];
  asked: string[]; failed: string[]; why?: Record<string, string>;
  custom?: boolean;                                 // ordered by the traveller's own order of what matters
  readTime: string;
  live: boolean; notes: string[]; read: number;     // read: how many stays the search returned
};

const DAY = 86400000;
export function parseDay(s: string) { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); }
export function isoDay(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function nightsOf(c: Criteria) {
  if (!c.checkIn || !c.checkOut) return 0;
  return Math.round((parseDay(c.checkOut).getTime() - parseDay(c.checkIn).getTime()) / DAY);
}
// Friday and Saturday nights cost 12% more in the fixture.
function weight(c: Criteria) {
  if (c.datesOpen || !c.checkIn) return 1;
  let w = 0; const start = parseDay(c.checkIn).getTime();
  for (let i = 0; i < nightsOf(c); i++) { const dow = new Date(start + i * DAY).getUTCDay(); w += dow === 5 || dow === 6 ? 1.12 : 1; }
  return w;
}
export function money(n: number) { return "$" + Math.round(n).toLocaleString("en-US"); }
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function dateLabel(c: Criteria) {
  if (c.datesOpen) return "Dates not decided";
  if (!c.checkIn) return "";
  const a = parseDay(c.checkIn);
  if (!c.checkOut) return `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}`;
  const b = parseDay(c.checkOut);
  return a.getUTCMonth() === b.getUTCMonth()
    ? `${a.getUTCDate()} to ${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}`
    : `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]} to ${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}`;
}
export function guestLabel(c: Criteria) {
  if (!c.adults) return "";
  const g = `${c.adults} adult${c.adults === 1 ? "" : "s"}` + (c.children ? `, ${c.children} child${c.children === 1 ? "" : "ren"}` : "");
  return c.rooms ? `${g}, ${c.rooms} room${c.rooms === 1 ? "" : "s"}` : g;
}
export function partyLabel(c: Criteria) {
  const p = c.adults + c.children;
  return c.children ? `${p} guests` : `${c.adults} adult${c.adults === 1 ? "" : "s"}`;
}
// Room headings are facts. The seller's own room name is only ever a source line.
export function roomFacts(r: Room) {
  if (r.id === "_") return "Room not named in this price";
  return [r.bed || "Bed not stated", r.bath === "private" ? "private bathroom" : r.bath === "shared" ? "shared bathroom" : "bathroom not stated", r.sleeps != null ? `sleeps ${r.sleeps}` : "occupancy not stated", r.m2 ? `${r.m2} m²` : null].filter(Boolean).join(" · ");
}
export function sellerName(o: Offer) { return o.via ? `${o.seller}, sold by ${o.via}` : o.seller; }
export function taxLabel(o: Offer) { return o.taxIn === true ? "taxes in" : o.taxIn === false ? "taxes not included" : "tax not stated"; }
export function cancelLabel(o: Offer) { return o.free === true ? "Free cancellation" : o.free === false ? "Non-refundable" : "Cancellation not stated"; }
// Ratings are compared out of ten. A rating out of five is shown as the seller gives it.
export function ten(s: Stay) { return s.rating == null ? null : s.scale === 5 ? s.rating * 2 : s.rating; }
export function ratingText(s: Stay) { return s.rating == null ? "No rating" : s.scale === 5 ? `${s.rating.toFixed(1)} of 5` : s.rating.toFixed(1); }

// The ages of the children, once every one is given.
export function agesOf(c: Criteria): number[] { return (c.childAges ?? []).slice(0, c.children).filter((a): a is number => typeof a === "number"); }
// Live: sellers are asked for the whole party and every room, so their total is the price of the stay.
// A seller that prices one room at a time is marked, and only its total is multiplied by the rooms asked for.
export function priceOf(o: Offer, c: Criteria) {
  if (o.total != null) return Math.round(o.total * (o.perRoom ? Math.max(1, c.rooms) : 1));
  const perRoom = c.datesOpen ? (o.base3 ?? 0) / 3 : ((o.base3 ?? 0) / 3) * weight(c);
  return Math.round(perRoom * Math.max(1, c.rooms));
}
export function perRoomNeed(c: Criteria) { return Math.ceil((c.adults + c.children) / Math.max(1, c.rooms)); }
export function roomsNeeded(c: Criteria, sleeps: number) { return Math.ceil((c.adults + c.children) / sleeps); }
// Party fit is a hard check. A price whose room is not named was priced by the seller for the party that was searched.
// What one room must hold. An Airbnb listing is one place for everyone, so it must hold the whole party.
export function needFor(room: Room, c: Criteria) { return room.from === "Airbnb" ? c.adults + c.children : perRoomNeed(c); }
// A seller that prices one room at a time must also show enough of that room left, where it says how many.
export function enoughLeft(o: Offer, c: Criteria) { return !o.perRoom || o.left == null || o.left >= Math.max(1, c.rooms); }
export function fitsParty(room: Room, o: Offer, c: Criteria) { const need = needFor(room, c); return (room.sleeps == null || room.sleeps >= need) && (o.pricedFor == null || o.pricedFor >= need) && enoughLeft(o, c); }
export function holds(room: Room, o: Offer, c: Criteria) { const need = needFor(room, c); const n = Math.min(room.sleeps ?? Infinity, o.pricedFor ?? Infinity); return Number.isFinite(n) ? Math.max(1, n) : need; }
// The words beside a total. With more than one room it says whether the seller priced them together.
// A rental or an Airbnb listing is one place for everyone, so its total is never called a total for rooms.
export function totalWord(o: Offer, rooms: number, perNight: boolean, rental = false) {
  if (perNight) return "a night";
  if (!(rooms > 1) || o.total == null) return "total";
  if (o.perRoom) return `for ${rooms} rooms, priced one room at a time`;
  return rental || o.seller === "Airbnb" ? "total for the whole place" : `total for ${rooms} rooms`;
}
// What the seller's link tells the seller. It is shown before the traveller agrees to open it.
export function linkCarries(o: Offer, c: Criteria, whole = false) {
  const need = perRoomNeed(c); const many = c.rooms > 1 && !whole;
  const who = c.children > 0 ? "your guests with each child's age" : "your guests";
  if (o.perRoom && many && o.seller !== "Booking.com")
    return `${o.seller} prices one room at a time. This link tells it the stay, your dates and one room for ${need} guest${need === 1 ? "" : "s"}. Set ${c.rooms} rooms there before you book.`;
  if (o.perRoom && many)
    return `This link tells ${o.seller} the stay, your dates, ${who} and your ${c.rooms} rooms. Roam read its price one room at a time, so check the total for ${c.rooms} rooms there.`;
  return `This link tells ${o.seller} the stay, your dates${many && o.seller !== "Airbnb" ? `, ${who} and your ${c.rooms} rooms` : ` and ${who}`}.`;
}
export function partyReason(c: Criteria, sleeps: number) {
  const need = roomsNeeded(c, sleeps);
  return `Sleeps ${sleeps}. You are ${partyLabel(c)} in ${c.rooms} room${c.rooms === 1 ? "" : "s"}. ${need} rooms needed.`;
}

// Every criterion a traveller asked for, judged against one room at one seller.
export function judge(stay: Stay, room: Room, offer: Offer, c: Criteria, d: Dataset = fixtureData(c)): { checks: Check[]; fails: Fail[] } {
  const checks: Check[] = []; const fails: Fail[] = [];
  const drop = (w: Want): Bend => ({ label: `Remove ${WANT_LABEL[w]}`, patch: { want: c.want.filter((x) => x !== w) } });
  if (c.want.includes("queen")) {
    const ok = room.queen === true;
    checks.push({ key: "queen", label: ok ? room.bed : room.queen === null ? "Bed size not stated" : room.bed, ok, unknown: room.queen === null });
    if (!ok) fails.push({ key: "queen", factor: "bed", subject: "room", asked: "a queen bed", unknown: room.queen === null,
      actual: room.id === "_" ? "is not named by the seller, so its bed size is not known" : room.queen === null ? "does not state the bed size" : `has ${room.bed.toLowerCase()}`,
      accept: room.id === "_" ? "a room the seller does not name" : room.queen === null ? "a bed size the seller does not state" : room.bed.toLowerCase(), bend: drop("queen") });
  }
  if (c.want.includes("bath")) {
    const ok = room.bath === "private";
    checks.push({ key: "bath", label: ok ? "Private bathroom" : room.bath === null ? "Bathroom not stated" : "Shared bathroom", ok, unknown: room.bath === null });
    if (!ok) fails.push({ key: "bath", factor: "bathroom", subject: "room", asked: "a private bathroom", unknown: room.bath === null,
      actual: room.id === "_" ? "is not named by the seller, so its bathroom is not known" : room.bath === null ? "does not state the bathroom" : "has a shared bathroom",
      accept: room.id === "_" ? "a room the seller does not name" : room.bath === null ? "a bathroom the seller does not state" : "a shared bathroom", bend: drop("bath") });
  }
  if (c.want.includes("kit")) {
    // A kitchen counts only where a seller says so. A room's own facts come first. A seller that lists a kitchen at the
    // stay settles it for a whole place (a rental or an Airbnb listing), and leaves a hotel room unconfirmed.
    const by = stay.kitchenBy ?? []; const whole = stay.type === "rental" || room.from === "Airbnb";
    const k = room.kitchen ?? null; const who = by.join(" and ");
    const st = k === "own" ? "yes" : k === "shared" ? "shared" : k === "no" ? "no" : by.length && whole ? "yes" : by.length ? "stay" : "unknown";
    const ok = st === "yes"; const unknown = st === "stay" || st === "unknown";
    checks.push({ key: "kit", ok, unknown, label: st === "yes" ? (room.kitchenWords || (k ? "Kitchen" : `Kitchen, listed by ${who}`)) : st === "shared" ? (room.kitchenWords || "Shared kitchen") : st === "no" ? "No kitchen" : st === "stay" ? `${who} lists a kitchen at this stay; this room is not confirmed` : "Kitchen not stated" });
    if (!ok) fails.push({ key: "kit", factor: "kitchen", subject: "room", asked: "a kitchen", unknown,
      actual: st === "shared" ? "has a shared kitchen" : st === "no" ? "has no kitchen" : st === "stay" ? `is at a stay ${who} lists with a kitchen, but no seller says this room has one` : room.id === "_" ? "is not named by the seller, so its kitchen is not known" : "does not state a kitchen",
      accept: st === "shared" ? "a shared kitchen" : st === "no" ? "a room with no kitchen" : st === "stay" ? "a kitchen that is listed for the stay and not confirmed for the room" : "a kitchen the seller does not state", bend: drop("kit") });
  }
  for (const [w, floor] of [["r8", 8], ["r9", 9]] as const) {
    if (!c.want.includes(w)) continue;
    const t = ten(stay); const rt = ratingText(stay); const ok = t != null && t >= floor;
    checks.push({ key: w, label: t == null ? "No rating" : `Rated ${rt}`, ok, unknown: t == null });
    if (!ok) fails.push({ key: w, factor: "rating", subject: "stay", unknown: t == null, asked: `a rating of ${floor}+`, actual: t == null ? "has no rating yet" : `is rated ${rt}`,
      accept: t == null ? "a stay with no rating yet" : `${/^8/.test(rt) ? "an" : "a"} ${rt} rating`, bend: drop(w) });
  }
  if (c.want.includes("free")) {
    const ok = offer.free === true; const unknown = offer.free == null;
    checks.push({ key: "free", label: cancelLabel(offer), ok, unknown });
    if (!ok) fails.push({ key: "free", factor: "cancellation", subject: "room", asked: "free cancellation", unknown,
      actual: unknown ? "does not state the cancellation terms" : "is non-refundable", accept: unknown ? "cancellation terms the seller does not state" : "a non-refundable room", bend: drop("free") });
  }
  if (hasAnchor(c) && !c.walk) {
    // A place to stay near, with no limit typed: a walk past RANK.far minutes is not near, so it is shown as a trade-off.
    const r = d.walks[stay.id]; const a = d.anchor?.name ?? c.near.trim();
    if (r && r.min > RANK.far) {
      checks.push({ key: "walk", label: `${r.min} min walk`, ok: false });
      fails.push({ key: "walk", factor: "walk", subject: "stay", asked: `a stay near ${a}`, actual: `is a ${r.min} minute walk away`,
        accept: `a ${r.min} minute walk`, bend: { label: `Allow a ${Math.ceil(r.min / 5) * 5} minute walk`, patch: { walk: Math.ceil(r.min / 5) * 5 } } });
    }
  }
  if (hasAnchor(c) && c.walk) {
    const r = d.walks[stay.id]; const a = d.anchor?.name ?? c.near.trim();
    const ok = !!r && r.min <= c.walk;
    checks.push({ key: "walk", label: r ? `${r.min} min walk` : "Walk not measured", ok, unknown: !r });
    if (!r) fails.push({ key: "walk", factor: "walk", subject: "stay", unknown: true, asked: `within ${c.walk} minutes of ${a}`, actual: "has no measured walking time",
      accept: "a walk that could not be measured", bend: { label: "Remove the walking limit", patch: { walk: null } } });
    else if (!ok) fails.push({ key: "walk", factor: "walk", subject: "stay", asked: `within ${c.walk} minutes of ${a}`, actual: `is ${r.min} minutes away`,
      accept: `a ${r.min} minute walk`, bend: { label: `Allow a ${r.min} minute walk`, patch: { walk: Math.ceil(r.min / 5) * 5 } } });
  }
  return { checks, fails };
}

export function missingOf(c: Criteria) {
  const m: string[] = [];
  if (!c.place.trim()) m.push("a place");
  if (!c.datesOpen && !(c.checkIn && c.checkOut)) m.push("dates");
  if (!c.adults) m.push("adults");
  if (c.children > 0 && agesOf(c).length < c.children) m.push(c.children === 1 ? "your child's age" : "each child's age");
  return m;
}

// The checks a search must pass before any price is read.
export function precheck(c: Criteria, live: boolean): { state: "need" | "invalid" | "go"; missing: string[]; reason?: string } {
  const missing = missingOf(c);
  if (missing.length) return { state: "need", missing };
  if (!c.datesOpen && nightsOf(c) < 1) return { state: "invalid", missing, reason: "Check-out is not after check-in." };
  if (live && c.datesOpen) return { state: "invalid", missing, reason: "A live price needs dates. Add your dates to search this place." };
  if (live && nightsOf(c) > 30) return { state: "invalid", missing, reason: "A stay can be searched for up to 30 nights." };
  if (live && c.rooms > c.adults) return { state: "invalid", missing, reason: `Each room needs an adult. You asked for ${c.rooms} rooms and ${c.adults} adult${c.adults === 1 ? "" : "s"}.` };
  if (live && c.adults + c.children > 16) return { state: "invalid", missing, reason: "A search can hold up to 16 guests." };
  return { state: "go", missing };
}
// How the stays that fit are ordered. Every number here is a judgement, kept in one place so it can be tuned and explained.
export const RANK = {
  far: 40,          // minutes: with a place to stay near and no limit typed, a longer walk is not "near"
  easy: 10,         // minutes: walks up to this cost nothing in the order
  perMin: 0.01,     // each minute past "easy" counts as 1% more on the total
  taxGuess: 0.15,   // a total whose tax is not stated, or not included, is compared as if this much tax were still to come
  flexMin: 25,      // free cancellation is worth at least $25 ...
  flexPct: 0.05,    // ... or 5% of the total, whichever is more, when the traveller did not make it a must
  noFlex: 0.05,     // a non-refundable stay counts as 5% more in the order
  perPoint: 0.02,   // each rating point past 8 counts as 2% less
};
// The total as compared with others: a total without tax is raised by the guess. The price shown is never changed.
export function fairTotal(r: Pick<Row, "total" | "offer">) { return r.offer.taxIn === true ? r.total : r.total * (1 + RANK.taxGuess); }
const flexWorth = (total: number) => Math.max(RANK.flexMin, total * RANK.flexPct);
// Which seller's price stands for a stay: fewest misses, then the lowest total once free cancellation is valued.
function offerCost(r: Row) { return fairTotal(r) + (r.offer.free === true ? 0 : flexWorth(r.total)); }
// The order of the stays that fit. Lower is better.
export function score(r: Row) {
  const walk = r.walk ? Math.max(0, r.walk.min - RANK.easy) * RANK.perMin : 0;
  const flex = r.offer.free === true ? 0 : RANK.noFlex;
  const t = ten(r.stay); const rate = t == null ? 0 : Math.max(-0.1, Math.min(0.1, (t - 8) * RANK.perPoint));
  return fairTotal(r) * (1 + walk + flex - rate);
}
const both = (a: Row, b: Row) => a.offer.taxIn === true && b.offer.taxIn === true;
// The reason the pick is first, from the facts that put it there.
function pickWhy(pick: Row, fits: Row[], c: Criteria) {
  const low = [...fits].sort((a, b) => fairTotal(a) - fairTotal(b))[0];
  const facts: string[] = [];
  if (pick.walk) facts.push(`${pick.walk.min} min to ${pick.walk.anchor}`);
  if (pick.offer.free === true && !c.want.includes("free")) facts.push("free cancellation");
  const t = ten(pick.stay); if (t != null && t >= 9) facts.push(`rated ${ratingText(pick.stay)}`);
  const has = facts.length ? `: ${facts.join(", ")}` : "";
  if (fits.length === 1) return `The one stay that fits everything you asked${has}.`;
  if (low === pick) return `Lowest total that fits everything you asked${has}.`;
  const gap = both(pick, low) ? `${money(pick.total - low.total)} more than` : "Costs more than";
  const lack: string[] = [];
  if (low.walk && pick.walk && low.walk.min > pick.walk.min + 5) lack.push(`a ${low.walk.min} min walk`);
  if (low.offer.free !== true && pick.offer.free === true) lack.push("non-refundable");
  if (low.offer.taxIn !== true) lack.push("tax not stated");
  const why = lack.length ? `, which is ${lack.join(" and ")}` : "";
  return `Best balance of what you asked${has}. ${gap} ${low.stay.name}${why}.`;
}
// Every need beside what the seller states. The source is named only where the answer carries it.
function matchOf(stay: Stay, room: Room, o: Offer, c: Criteria, d: Dataset, checks: Check[]): MatchItem[] {
  const roomBy = `${room.from ?? (d.live ? "Booking.com" : o.seller)}${o.sellerRoom ? ` · “${o.sellerRoom}”` : ""}${room.id === "_" ? "" : o.checked ? " · room page read" : " · room page not read yet"}`;
  const out: MatchItem[] = [];
  for (const k of factorsOf(c)) {
    if (k === "price") continue;
    const ck = checks.find((x) => factorOf(x.key) === k);
    const w = d.walks[stay.id];
    const base = { key: k, need: factorLabel(c, k, d.anchor?.name), must: !isSoft(c, k) };
    if (k === "near") out.push({ ...base, status: ck ? (ck.ok ? "yes" : ck.unknown ? "unknown" : "no") : w ? "yes" : "unknown", stated: w ? `${w.min} minute walk` : "Walk not measured", by: "Walking route measured by Roam" });
    else if (ck) out.push({ ...base, status: ck.ok ? "yes" : ck.unknown ? "unknown" : "no", stated: ck.label,
      by: k === "r8" || k === "r9" ? (d.live ? "Guest rating from the seller's answer" : "Guest rating") : k === "free" ? sellerName(o) : roomBy });
  }
  return out;
}
// The traveller's own order. Stays are compared from the top of the list down. A nice-to-have a stay has comes before one
// it lacks; the total price is compared where the traveller placed it, so a need below it only decides between equal totals.
function byOrder(c: Criteria) {
  const order = factorsOf(c);
  const lacks = (r: Row, k: string) => (r.gave ?? []).some((f) => factorOf(f.key) === k) ? 1 : 0;
  return (a: Row, b: Row) => {
    for (const k of order) {
      const diff = k === "price" ? Math.round(fairTotal(a)) - Math.round(fairTotal(b)) : isSoft(c, k) ? lacks(a, k) - lacks(b, k) : 0;
      if (diff) return diff;
    }
    return score(a) - score(b);
  };
}
function decider(c: Criteria, a: Row, b: Row): FactorKey | null {
  const lacks = (r: Row, k: string) => (r.gave ?? []).some((f) => factorOf(f.key) === k) ? 1 : 0;
  for (const k of factorsOf(c)) {
    if (k === "price") { if (Math.round(fairTotal(a)) !== Math.round(fairTotal(b))) return k; }
    else if (isSoft(c, k) && lacks(a, k) !== lacks(b, k)) return k;
  }
  return null;
}
const gap = (a: Row, b: Row) => both(a, b) ? (a.total === b.total ? "the same total as" : `${money(Math.abs(a.total - b.total))} ${a.total > b.total ? "more" : "less"} than`) : a.total === b.total ? "the same price shown as" : `a ${a.total > b.total ? "higher" : "lower"} price shown than`;
const taxNote = (a: Row, b: Row) => both(a, b) ? "" : " Tax is not stated on both, so the gap is not known.";
function pickWhyOrder(pick: Row, fits: Row[], c: Criteria, d: Dataset) {
  const g = pick.gave ?? [];
  const gives = g.length ? ` ${g.map((f) => `This ${f.subject} ${f.actual}.`).join(" ")} You marked ${g.length > 1 ? "those" : "that"} nice to have.` : "";
  if (fits.length === 1) return `The one stay with every must-have.${gives}`;
  // The reason is told against the lowest total with every must-have: either the pick is that stay, or a need ranked above price put it first.
  const low = [...fits].sort((x, y) => fairTotal(x) - fairTotal(y))[0];
  if (low === pick || Math.round(fairTotal(low)) === Math.round(fairTotal(pick))) return `Lowest total of the ${fits.length} stays with every must-have.${gives}`;
  const k = decider(c, pick, low);
  if (k === "price" || k === null) return `First in your order of the ${fits.length} stays with every must-have.${gives}`;
  return `Has ${factorLabel(c, k, d.anchor?.name)}, which you ranked above Total price. It is ${gap(pick, low)} ${low.stay.name}, which does not.${taxNote(pick, low)}${gives}`;
}

export function evaluate(c: Criteria, opt: { failed?: string[]; circle?: boolean } = {}, d: Dataset = fixtureData(c)): Result {
  const failed = d.live ? d.failed : opt.failed ?? [];
  const base: Result = { state: "need", missing: [], bends: [], pick: null, others: [], tradeoffs: [], aside: [], asked: d.asked, failed, why: d.why, readTime: d.readTime, live: d.live, notes: d.notes, read: d.stays.length };
  const pre = precheck(c, d.live);
  if (pre.state === "need") return { ...base, missing: pre.missing };
  if (pre.state === "invalid") return { ...base, state: "invalid", reason: pre.reason };
  if (d.live && !d.stays.length) return { ...base, state: "none", reason: `No seller returned a stay in ${c.place.trim()} for these dates.` };

  const cap = budgetTotal(c);
  const fits: Row[] = []; const maybe: Row[] = []; const aside: Row[] = [];
  for (const stay of d.stays) {
    const live = stay.offers.filter((o) => o.status === "ok" && (d.live || !failed.includes(o.seller)));
    const w = d.walks[stay.id]; const walk = w && d.anchor ? { min: w.min, m: w.m, anchor: d.anchor.name } : null;
    const badge = opt.circle && stay.circle ? { name: stay.circle.name, how: stay.circle.how, same: sameTrip(c, stay.circle.who) } : null;
    const room = (o: Offer) => stay.rooms.find((r) => r.id === o.room)!;
    const site = (o: Offer) => o.seller + "|" + (o.via ?? "");
    const mk = (o: Offer, extra: Partial<Row>): Row => {
      const j = judge(stay, room(o), o, c, d);
      // A nice-to-have that is not met is kept apart: it is shown on the stay and never sets the stay aside.
      const hard = j.fails.filter((f) => !isSoft(c, factorOf(f.key))); const gave = j.fails.filter((f) => isSoft(c, factorOf(f.key)));
      return { stay, offer: o, room: room(o), total: priceOf(o, c), perNight: c.datesOpen, rooms: c.rooms, checks: j.checks, fails: hard, gave, match: matchOf(stay, room(o), o, c, d, j.checks), walk, badge, unread: d.live && !stay.quoted,
        others: d.live ? new Set(live.filter((x) => site(x) !== site(o)).map(site)).size : new Set(live.filter((x) => x.room === o.room && x !== o).map((x) => x.seller)).size, ...extra };
    };
    if (!live.length) { continue; }
    const sized = live.filter((o) => fitsParty(room(o), o, c));
    if (!sized.length) {
      // Party fit is a hard check: a room that sleeps too few is never offered.
      const big = [...live].sort((a, b) => holds(room(b), b, c) - holds(room(a), a, c) || priceOf(a, c) - priceOf(b, c))[0];
      const sleeps = holds(room(big), big, c); const n = roomsNeeded(c, sleeps);
      // The room is large enough, but the seller shows fewer of it left than the rooms asked for.
      if (sleeps >= needFor(room(big), c) && !enoughLeft(big, c)) {
        aside.push(mk(big, { reasons: [`${big.seller} shows ${big.left} of this room left. You asked for ${c.rooms} rooms.`] }));
        continue;
      }
      aside.push(mk(big, { reasons: [partyReason(c, sleeps)], bend: { label: `Search ${n} rooms`, patch: { rooms: n } } }));
      continue;
    }
    const mine = custom(c); const cmp = byOrder(c);
    const rows = sized.map((o) => mk(o, {})).sort((a, b) => a.fails.length - b.fails.length || (mine ? cmp(a, b) : 0) || offerCost(a) - offerCost(b));
    const best = rows[0];
    // Same misses, another seller: say what cancellation costs or saves, so the choice is the traveller's.
    const peers = rows.filter((x) => x.fails.length === best.fails.length && x !== best && both(x, best));
    if (best.offer.free !== true) {
      const f = peers.filter((x) => x.offer.free === true).sort((a, b) => a.total - b.total)[0];
      if (f) best.flex = `Free cancellation at ${sellerName(f.offer)} for ${money(f.total - best.total)} more.`;
    } else {
      const n = peers.filter((x) => x.offer.free !== true && x.total < best.total).sort((a, b) => a.total - b.total)[0];
      if (n) best.flex = `Free cancellation for ${money(best.total - n.total)} more than ${sellerName(n.offer)}'s non-refundable price.`;
    }
    if (cap && best.total > cap) {
      const over = best.total - cap;
      aside.push({ ...best, reasons: [`Over your budget of ${budgetText(c)} by ${money(over)}${c.budgetPer === "night" ? " for the stay" : ""}.`, ...best.fails.map((f) => sentence(f))], bend: { label: `Raise budget to ${money(budgetPatch(c, best.total).budget!)}${c.budgetPer === "night" ? " a night" : ""}`, patch: budgetPatch(c, best.total) } });
    } else if (!best.fails.length) fits.push(best);
    else if (best.fails.length === 1) maybe.push(best);
    else aside.push({ ...best, reasons: best.fails.map((f) => sentence(f)) });
  }
  const mine = custom(c);
  fits.sort(mine ? byOrder(c) : (a, b) => score(a) - score(b));
  const pick = fits[0] ?? null;
  if (pick) pick.why = mine ? pickWhyOrder(pick, fits, c, d) : pickWhy(pick, fits, c);
  // After the pick, the rest that fit are listed by total, as their heading says. With the traveller's own order, they stay in it.
  if (!mine) fits.splice(1, fits.length, ...fits.slice(1).sort((a, b) => a.total - b.total));
  const tradeoffs: Row[] = [];
  for (const r of maybe) {
    const f = r.fails[0];
    // A trade-off shows a lower total than the pick, and is still lower once tax is allowed for in the order.
    if (pick && r.total < pick.total && fairTotal(r) < fairTotal(pick)) {
      // The saving is the difference of the two totals as the sellers show them, and a figure only when both include tax.
      // Nothing is guessed: where a total does not include tax for certain, Roam says the saving is not known.
      const known = both(r, pick);
      const saving = known ? Math.round(pick.total - r.total) : undefined;
      const unsure = r.offer.taxIn === true ? "the pick's total is" : pick.offer.taxIn === true ? "this total is" : "neither total is";
      const gain = known ? `It saves ${r.offer.checked ? "" : "up to "}${money(saving!)}${r.perNight ? " a night" : ""}.`
        : `Its total is lower as shown. The saving is not known, because ${unsure} not confirmed to include tax.`;
      tradeoffs.push({ ...r, saving, head: `${known ? "Cheaper" : "Lower price shown"} if you accept ${f.accept}`,
        body: `You asked ${f.asked}. This ${f.subject} ${f.actual}. ${gain} ${r.offer.checked ? "Room checked."
          : r.stay.quoted === "failed" ? "Booking.com did not return the rooms of this stay."
          : r.stay.quoted ? "The rooms Booking.com names were read. None has everything you asked."
          : "Room not yet checked."}` });
    } else aside.push({ ...r, reasons: [sentence(f)], bend: f.bend });
  }
  tradeoffs.sort((a, b) => a.total - b.total);
  // A long live answer keeps the four lowest trade-offs in view. The rest stay listed, with their reason, under Set aside.
  if (d.live) for (const r of tradeoffs.splice(4)) aside.push({ ...r, head: undefined, body: undefined, reasons: [sentence(r.fails[0])], bend: r.fails[0].bend });
  aside.sort((a, b) => a.total - b.total);
  if (!pick) {
    const bends: Bend[] = []; const seen = new Set<string>();
    for (const r of aside) {
      const b = r.bend; if (b && !seen.has(b.label) && bends.length < 3) { seen.add(b.label); bends.push(b); }
    }
    const near = aside.filter((r) => !r.fails.length && cap && r.total > cap).sort((a, b) => a.total - b.total)[0];
    const unread = d.live && (c.want.includes("queen") || c.want.includes("bath")) && aside.some((r) => r.fails.some((f) => f.unknown && f.subject === "room"));
    const reason = near ? `The lowest total that fits everything is ${money(near.total)}, ${money(near.total - cap!)} over your budget.`
      : unread ? "No room that was read has everything you asked. A price whose room the seller did not name cannot be checked for a bed or a bathroom. Each stay is listed below with its reason."
      : "No stay fits everything you asked. Each one is listed below with its reason.";
    return { ...base, state: "none", reason, bends, aside };
  }
  // What each stay costs against the pick, and the pick against the next stay, from the totals as the sellers show them.
  const second = fits[1] ?? tradeoffs[0] ?? null;
  if (second) pick.versus = `Next: ${second.stay.name}. Roam's pick is ${gap(pick, second)} it.${taxNote(pick, second)}`;
  for (const r of [...fits.slice(1), ...tradeoffs]) r.versus = `${gap(r, pick).replace(/^./, (x) => x.toUpperCase())} Roam's pick, ${pick.stay.name}.${taxNote(r, pick)}`;
  return { ...base, state: "ok", pick, others: fits.slice(1), tradeoffs, aside, custom: mine };
}
function sentence(f: Fail) { return `You asked ${f.asked}. This ${f.subject} ${f.actual}.`; }

export function rowsOf(r: Result) { return [...(r.pick ? [r.pick] : []), ...r.others, ...r.tradeoffs]; }
// What changed between two results, counted by stay.
export function diff(a: Result | null, b: Result) {
  const key = (r: Result) => {
    const m = new Map<string, string>();
    if (r.pick) m.set(r.pick.stay.id, `pick:${r.pick.total}`);
    r.others.forEach((x) => m.set(x.stay.id, `other:${x.total}`));
    r.tradeoffs.forEach((x) => m.set(x.stay.id, `trade:${x.total}:${x.saving}`));
    return m;
  };
  const A = a ? key(a) : new Map<string, string>(); const B = key(b);
  let changed = 0, same = 0, removed = 0, added = 0;
  B.forEach((v, k) => { if (!A.has(k)) added++; else if (A.get(k) === v) same++; else changed++; });
  A.forEach((_, k) => { if (!B.has(k)) removed++; });
  return { changed, same, removed, added };
}
export function diffText(a: Result | null, b: Result) {
  const d = diff(a, b); const p: string[] = [];
  if (!a || rowsOf(a).length === 0) return b.state === "ok" ? `${rowsOf(b).length} stays shown.` : "";
  if (d.changed) p.push(`${d.changed} changed`);
  if (d.added) p.push(`${d.added} added`);
  if (d.removed) p.push(`${d.removed} set aside`);
  if (d.same) p.push(`${d.same} stayed`);
  if (!d.changed && !d.added && !d.removed) return "Same stays and prices.";
  return p.join(", ") + ".";
}

// How far one seller's room has been checked, and the reason where it has not. The reasons are limits of what each
// seller answers, so the traveller can tell "not checked yet" from "this seller never says".
export function roomCheck(stay: Stay, o: Offer, room: Room | null): { label: string; why: string } {
  if (!room) return { label: "—", why: "" };
  if (room.id !== "_") {
    if (room.from === "Airbnb") return o.checked ? { label: "Checked", why: "Read on the Airbnb listing page." } : { label: "Partly checked", why: "From Airbnb's search page. The listing page has not been read yet." };
    return { label: o.checked ? "Checked" : "Not yet checked", why: o.checked && stay.live ? `Read on ${o.seller}'s room page.` : "" };
  }
  if (!stay.live) return { label: "Room not named", why: "" };
  const s = o.seller;
  return { label: "Room not named", why: s === "Expedia" ? (o.perRoom ? "Expedia gives one total for one room and does not say which room." : "Expedia gives one total for the stay and does not say which room.")
    : s === "Trivago" ? "Trivago names the seller and its terms, not the room."
    : s === "Tripadvisor" ? "Tripadvisor gives one price and does not say which room."
    : s === "Booking.com" ? (stay.quoted ? "Booking.com named no room for this price." : "Booking.com's rooms have not been read yet.")
    : s === "Airbnb" ? "Airbnb gave no listing number with this price, so its page cannot be opened."
    : `${s} does not name the room.` };
}

// Every site selling one stay, for the same dates, guests and rooms. The cheapest room that fits is marked, not the cheapest headline.
export type SellerLine = {
  offer: Offer; room: Room | null; total: number | null;
  verdict: "fits" | "cannot" | "fails" | "small" | "noreply" | "notsold";
  note: string; best: boolean;
};
export function sellerLines(stay: Stay, c: Criteria, failed: string[] = [], d: Dataset = fixtureData(c)): SellerLine[] {
  const out: SellerLine[] = [];
  const sites = Array.from(new Set(stay.offers.map((o) => o.seller + "|" + (o.via ?? ""))));
  for (const site of sites) {
    const mine = stay.offers.filter((o) => o.seller + "|" + (o.via ?? "") === site);
    const first = mine[0];
    if (first.status === "notsold") { out.push({ offer: first, room: null, total: null, verdict: "notsold", note: "Not sold here", best: false }); continue; }
    if (first.status === "noreply" || failed.includes(first.seller)) { out.push({ offer: first, room: null, total: null, verdict: "noreply", note: "Did not reply", best: false }); continue; }
    const judged = mine.map((o) => {
      const room = stay.rooms.find((r) => r.id === o.room)!;
      const j = judge(stay, room, o, c, d);
      const roomFails = j.fails.filter((f) => f.subject === "room");
      const small = !fitsParty(room, o, c);
      const unknown = roomFails.length > 0 && roomFails.every((f) => f.unknown);
      return { o, room, small, roomFails, unknown, total: priceOf(o, c) };
    }).sort((a, b) => Number(a.small) - Number(b.small) || a.roomFails.length - b.roomFails.length || a.total - b.total)[0];
    const verdict = judged.small ? "small" : !judged.roomFails.length ? "fits" : judged.unknown ? "cannot" : "fails";
    const lack = (k: string) => (k === "queen" ? "bed size" : k === "bath" ? "bathroom" : "cancellation") + " not stated";
    const note = verdict === "small" ? (!enoughLeft(judged.o, c) ? `${judged.o.left} of this room left, you asked for ${c.rooms} rooms` : judged.room.sleeps != null && judged.room.sleeps < needFor(judged.room, c) ? `Sleeps ${judged.room.sleeps}, too small for ${partyLabel(c)}` : `Priced for ${judged.o.pricedFor} guest${judged.o.pricedFor === 1 ? "" : "s"}, not for ${partyLabel(c)}`)
      : verdict === "fits" ? (judged.room.id === "_" ? "Priced for your party. The room is not named." : "Fits what you asked")
      : verdict === "cannot" ? `Cannot judge: ${judged.roomFails.filter((f) => f.unknown).map((f) => lack(f.key)).join(", ")}`
      : `Does not fit: ${judged.roomFails.filter((f) => !f.unknown).map((f) => f.actual.replace(/^has |^is /, "")).join(", ")}`;
    out.push({ offer: judged.o, room: judged.room, total: judged.total, verdict, note, best: false });
  }
  const fitting = out.filter((l) => l.verdict === "fits").sort((a, b) => a.total! - b.total!);
  if (fitting[0]) fitting[0].best = true;
  const rank = { fits: 0, cannot: 1, fails: 2, small: 3, noreply: 4, notsold: 5 };
  return out.sort((a, b) => rank[a.verdict] - rank[b.verdict] || (a.total ?? 0) - (b.total ?? 0));
}
