// The criteria engine for the prototype: pure functions, fixture data in, sections out.
// Order rule: fit first, then whole-stay cash total. Commission, points and cards never enter this file.
import { ANCHORS, AnchorId, Offer, READ_TIME, ROUTES, Room, STAYS, Stay } from "./fixture";

export type Who = "solo" | "couple" | "family" | "friends" | "undecided";
export type Want = "queen" | "bath" | "r8" | "r9" | "free";
export type Criteria = {
  place: string;
  checkIn: string | null;
  checkOut: string | null;
  datesOpen: boolean;          // "Not decided yet": prices are shown per night
  adults: number;
  children: number;
  rooms: number;
  who: Who | null;
  want: Want[];
  budget: number | null;       // whole-stay total
  anchor: AnchorId | null;
  walk: number | null;         // minutes
};
export const EMPTY: Criteria = {
  place: "", checkIn: null, checkOut: null, datesOpen: false, adults: 0, children: 0, rooms: 0,
  who: null, want: [], budget: null, anchor: null, walk: null,
};
export const WANT_LABEL: Record<Want, string> = {
  queen: "Queen bed", bath: "Private bathroom", r8: "Rated 8+", r9: "Rated 9+", free: "Free cancellation",
};
export const WHO_LABEL: Record<Who, string> = {
  solo: "Solo", couple: "Couple", family: "Family", friends: "Friends", undecided: "Not decided yet",
};

export type Check = { key: string; label: string; ok: boolean; unknown?: boolean };
export type Fail = { key: string; factor: string; actual: string; asked: string; accept: string; subject: "stay" | "room"; bend: Bend };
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
};
export type Result = {
  state: "need" | "invalid" | "none" | "ok";
  missing: string[];
  reason?: string;
  bends: Bend[];
  pick: Row | null; others: Row[]; tradeoffs: Row[]; aside: Row[];
  asked: string[]; failed: string[];
  readTime: string;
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
export function roomFacts(r: Room) {
  return [r.bed, r.bath === "private" ? "private bathroom" : r.bath === "shared" ? "shared bathroom" : "bathroom not stated", `sleeps ${r.sleeps}`, r.m2 ? `${r.m2} m²` : null].filter(Boolean).join(" · ");
}
export function sellerName(o: Offer) { return o.via ? `${o.seller}, sold by ${o.via}` : o.seller; }
export function taxLabel(o: Offer) { return o.taxIn ? "taxes in" : "tax not stated"; }

export function priceOf(o: Offer, c: Criteria) {
  const perRoom = c.datesOpen ? (o.base3 ?? 0) / 3 : ((o.base3 ?? 0) / 3) * weight(c);
  return Math.round(perRoom * Math.max(1, c.rooms));
}
export function perRoomNeed(c: Criteria) { return Math.ceil((c.adults + c.children) / Math.max(1, c.rooms)); }
export function roomsNeeded(c: Criteria, sleeps: number) { return Math.ceil((c.adults + c.children) / sleeps); }
export function partyReason(c: Criteria, sleeps: number) {
  const need = roomsNeeded(c, sleeps);
  return `Sleeps ${sleeps}. You are ${partyLabel(c)} in ${c.rooms} room${c.rooms === 1 ? "" : "s"}. ${need} rooms needed.`;
}

// Every criterion a traveller asked for, judged against one room at one seller.
export function judge(stay: Stay, room: Room, offer: Offer, c: Criteria): { checks: Check[]; fails: Fail[] } {
  const checks: Check[] = []; const fails: Fail[] = [];
  const drop = (w: Want): Bend => ({ label: `Remove ${WANT_LABEL[w]}`, patch: { want: c.want.filter((x) => x !== w) } });
  if (c.want.includes("queen")) {
    const ok = room.queen === true;
    checks.push({ key: "queen", label: ok ? room.bed : room.queen === null ? "Bed size not stated" : room.bed, ok, unknown: room.queen === null });
    if (!ok) fails.push({ key: "queen", factor: "bed", subject: "room", asked: "a queen bed",
      actual: room.queen === null ? "does not state the bed size" : `has ${room.bed.toLowerCase()}`,
      accept: room.queen === null ? "a bed size the seller does not state" : room.bed.toLowerCase(), bend: drop("queen") });
  }
  if (c.want.includes("bath")) {
    const ok = room.bath === "private";
    checks.push({ key: "bath", label: ok ? "Private bathroom" : room.bath === null ? "Bathroom not stated" : "Shared bathroom", ok, unknown: room.bath === null });
    if (!ok) fails.push({ key: "bath", factor: "bathroom", subject: "room", asked: "a private bathroom",
      actual: room.bath === null ? "does not state the bathroom" : "has a shared bathroom",
      accept: room.bath === null ? "a bathroom the seller does not state" : "a shared bathroom", bend: drop("bath") });
  }
  for (const [w, floor] of [["r8", 8], ["r9", 9]] as const) {
    if (!c.want.includes(w)) continue;
    const ok = stay.rating >= floor;
    checks.push({ key: w, label: `Rated ${stay.rating.toFixed(1)}`, ok });
    if (!ok) fails.push({ key: w, factor: "rating", subject: "stay", asked: `${floor}+`, actual: `is ${stay.rating.toFixed(1)}`,
      accept: `${/^8/.test(stay.rating.toFixed(1)) ? "an" : "a"} ${stay.rating.toFixed(1)} rating`, bend: drop(w) });
  }
  if (c.want.includes("free")) {
    const ok = !!offer.free;
    checks.push({ key: "free", label: ok ? "Free cancellation" : "Non-refundable", ok });
    if (!ok) fails.push({ key: "free", factor: "cancellation", subject: "room", asked: "free cancellation", actual: "is non-refundable", accept: "a non-refundable room", bend: drop("free") });
  }
  if (c.anchor && c.walk) {
    const r = ROUTES[`${c.anchor}:${stay.id}`]; const a = ANCHORS[c.anchor].name;
    const ok = r.min <= c.walk;
    checks.push({ key: "walk", label: `${r.min} min walk`, ok });
    if (!ok) fails.push({ key: "walk", factor: "walk", subject: "stay", asked: `within ${c.walk} minutes of ${a}`, actual: `is ${r.min} minutes away`,
      accept: `a ${r.min} minute walk`, bend: { label: `Allow a ${r.min} minute walk`, patch: { walk: Math.ceil(r.min / 5) * 5 } } });
  }
  return { checks, fails };
}

export function missingOf(c: Criteria) {
  const m: string[] = [];
  if (!c.place.trim()) m.push("a place");
  if (!c.datesOpen && !(c.checkIn && c.checkOut)) m.push("dates");
  if (!c.adults) m.push("guests");
  if (c.adults && !c.rooms) m.push("rooms");
  return m;
}

export function evaluate(c: Criteria, opt: { failed?: string[]; circle?: boolean } = {}): Result {
  const failed = opt.failed ?? [];
  const base: Result = { state: "need", missing: [], bends: [], pick: null, others: [], tradeoffs: [], aside: [], asked: ["Booking.com", "Expedia", "Hotels.com", "Agoda", "Trivago", "Airbnb"], failed, readTime: READ_TIME };
  const missing = missingOf(c);
  if (missing.length) return { ...base, missing };
  if (!c.datesOpen && nightsOf(c) < 1) return { ...base, state: "invalid", reason: "Check-out is not after check-in." };
  if (!/^amsterdam\b/i.test(c.place.trim()))
    return { ...base, state: "invalid", reason: `This prototype holds Amsterdam only. The live search reads any place.`, bends: [{ label: "Use Amsterdam", patch: { place: "Amsterdam" } }] };

  const need = perRoomNeed(c);
  const fits: Row[] = []; const maybe: Row[] = []; const aside: Row[] = [];
  for (const stay of STAYS) {
    const live = stay.offers.filter((o) => o.status === "ok" && !failed.includes(o.seller));
    const walk = c.anchor ? { ...ROUTES[`${c.anchor}:${stay.id}`], anchor: ANCHORS[c.anchor].name } : null;
    const badge = opt.circle && stay.circle ? { name: stay.circle.name, how: stay.circle.how, same: c.who === stay.circle.who } : null;
    const room = (o: Offer) => stay.rooms.find((r) => r.id === o.room)!;
    const mk = (o: Offer, extra: Partial<Row>): Row => {
      const j = judge(stay, room(o), o, c);
      return { stay, offer: o, room: room(o), total: priceOf(o, c), perNight: c.datesOpen, rooms: c.rooms, checks: j.checks, fails: j.fails, walk, badge,
        others: new Set(live.filter((x) => x.room === o.room && x !== o).map((x) => x.seller)).size, ...extra };
    };
    if (!live.length) { continue; }
    const sized = live.filter((o) => room(o).sleeps >= need);
    if (!sized.length) {
      // Party fit is a hard check: a room that sleeps too few is never offered.
      const big = [...live].sort((a, b) => room(b).sleeps - room(a).sleeps || (a.base3 ?? 0) - (b.base3 ?? 0))[0];
      const n = roomsNeeded(c, room(big).sleeps);
      aside.push(mk(big, { reasons: [partyReason(c, room(big).sleeps)], bend: { label: `Search ${n} rooms`, patch: { rooms: n } } }));
      continue;
    }
    const best = sized.map((o) => mk(o, {})).sort((a, b) => a.fails.length - b.fails.length || a.total - b.total)[0];
    if (c.budget && best.total > c.budget) {
      const over = best.total - c.budget;
      aside.push({ ...best, reasons: [`Over your budget by ${money(over)}.`, ...best.fails.map((f) => sentence(f))], bend: { label: `Raise budget to ${money(best.total)}`, patch: { budget: best.total } } });
    } else if (!best.fails.length) fits.push(best);
    else if (best.fails.length === 1) maybe.push(best);
    else aside.push({ ...best, reasons: best.fails.map((f) => sentence(f)) });
  }
  fits.sort((a, b) => a.total - b.total);
  const pick = fits[0] ?? null;
  const tradeoffs: Row[] = [];
  for (const r of maybe) {
    const f = r.fails[0];
    if (pick && r.total < pick.total) {
      const saving = pick.total - r.total;
      tradeoffs.push({ ...r, saving, head: `Cheaper if you accept ${f.accept}`,
        body: `You asked ${f.asked}. This ${f.subject} ${f.actual} and saves ${r.offer.checked ? "" : "up to "}${money(saving)}${r.perNight ? " a night" : ""}. ${r.offer.checked ? "Room checked." : "Room not yet checked."}` });
    } else aside.push({ ...r, reasons: [sentence(f)], bend: f.bend });
  }
  tradeoffs.sort((a, b) => a.total - b.total);
  if (!pick) {
    const bends: Bend[] = []; const seen = new Set<string>();
    for (const r of [...aside].sort((a, b) => a.total - b.total)) {
      const b = r.bend; if (b && !seen.has(b.label) && bends.length < 3) { seen.add(b.label); bends.push(b); }
    }
    const near = aside.filter((r) => !r.fails.length && c.budget && r.total > c.budget).sort((a, b) => a.total - b.total)[0];
    const reason = near ? `The lowest total that fits everything is ${money(near.total)}, ${money(near.total - c.budget!)} over your budget.` : "No stay fits everything you asked. Each one is listed below with its reason.";
    return { ...base, state: "none", reason, bends, aside };
  }
  return { ...base, state: "ok", pick, others: fits.slice(1), tradeoffs, aside };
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

// Every site selling one stay, for the same dates, guests and rooms. The cheapest room that fits is marked, not the cheapest headline.
export type SellerLine = {
  offer: Offer; room: Room | null; total: number | null;
  verdict: "fits" | "cannot" | "fails" | "small" | "noreply" | "notsold";
  note: string; best: boolean;
};
export function sellerLines(stay: Stay, c: Criteria, failed: string[] = []): SellerLine[] {
  const need = perRoomNeed(c);
  const out: SellerLine[] = [];
  const sites = Array.from(new Set(stay.offers.map((o) => o.seller + "|" + (o.via ?? ""))));
  for (const site of sites) {
    const mine = stay.offers.filter((o) => o.seller + "|" + (o.via ?? "") === site);
    const first = mine[0];
    if (first.status === "notsold") { out.push({ offer: first, room: null, total: null, verdict: "notsold", note: "Not sold here", best: false }); continue; }
    if (first.status === "noreply" || failed.includes(first.seller)) { out.push({ offer: first, room: null, total: null, verdict: "noreply", note: "Did not reply", best: false }); continue; }
    const judged = mine.map((o) => {
      const room = stay.rooms.find((r) => r.id === o.room)!;
      const j = judge(stay, room, o, c);
      const roomFails = j.fails.filter((f) => f.subject === "room");
      const small = room.sleeps < need;
      const unknown = j.checks.some((k) => !k.ok && k.unknown);
      return { o, room, small, roomFails, unknown, total: priceOf(o, c) };
    }).sort((a, b) => Number(a.small) - Number(b.small) || a.roomFails.length - b.roomFails.length || a.total - b.total)[0];
    const verdict = judged.small ? "small" : !judged.roomFails.length ? "fits" : judged.unknown ? "cannot" : "fails";
    const note = verdict === "small" ? `Sleeps ${judged.room.sleeps}, too small for ${partyLabel(c)}`
      : verdict === "fits" ? "Fits what you asked"
      : verdict === "cannot" ? `Cannot judge: ${judged.roomFails.map((f) => (f.key === "queen" ? "bed size" : "bathroom") + " not stated").join(", ")}`
      : `Does not fit: ${judged.roomFails.map((f) => f.actual.replace(/^has |^is /, "")).join(", ")}`;
    out.push({ offer: judged.o, room: judged.room, total: judged.total, verdict, note, best: false });
  }
  const fitting = out.filter((l) => l.verdict === "fits").sort((a, b) => a.total! - b.total!);
  if (fitting[0]) fitting[0].best = true;
  const rank = { fits: 0, cannot: 1, fails: 2, small: 3, noreply: 4, notsold: 5 };
  return out.sort((a, b) => rank[a.verdict] - rank[b.verdict] || (a.total ?? 0) - (b.total ?? 0));
}
