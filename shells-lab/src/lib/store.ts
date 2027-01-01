"use client";
// Shared prototype state, held in memory and mirrored to the address bar. Nothing is written to browser storage.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Criteria, Dataset, EMPTY, Result, Row, Show, Want, budgetTotal, diffText, evaluate, fixtureData, missingOf, precheck, tidy } from "./engine";
import { EXAMPLE, Stay } from "./fixture";
import { LiveError, fetchKey, liveQuote, liveSearch, setPass } from "./live";

export type Variant = "1" | "2" | "3" | "4";   // 4: modern product base with the warm travel layer
type Snap = { criteria: Criteria; result: Result | null; circle: State["circle"] };
export type State = {
  ready: boolean;
  variant: Variant;
  example: boolean;                              // fixture loaded with Load example
  resume: "offer" | "used" | "dismissed" | null; // the saved-trip card
  circle: "offer" | "use" | "no" | null;         // the circle suggestion card
  criteria: Criteria;
  result: Result | null;                         // what is on screen; stays until the next result is ready
  pending: boolean;
  first: boolean;                                // nothing on screen yet: show skeletons
  history: Snap[];
  failed: string[];                              // sellers that did not reply
  sel: string | null;
  show: Show;                                    // all stays, hotels only, or vacation rentals only
  hover: string | null;
  note: string;                                  // last change, announced politely
  members: string[];
  membersUndecided: boolean;
  membersOpen: boolean;
  data: Dataset | null;                          // the live answer on screen; null with the example
  stage: string;                                 // what is being read right now, in plain words
  liveErr: { code: string; message: string } | null;
  quoting: string[];                             // stays whose rooms are being read
  card: string;                                  // the card or membership being checked
  seen: Record<string, Seen>;                    // totals the traveller brought back from a card or member site; memory only
  progress: Progress | null;                     // a live search in flight: when it started and what each seller has done
};
export type Progress = { since: number; sellers: { name: string; state: "reading" | "done" | "failed"; count: number; why?: string }[] };
export const SELLERS_ALL = ["Trivago", "Tripadvisor", "Expedia", "Booking.com", "Airbnb"];
const FAST = ["Trivago", "Tripadvisor"];       // these answer in a few seconds; their prices are shown first
const SLOW = SELLERS_ALL.filter((n) => !FAST.includes(n));
export type Seen = { cash: number | null; points: number | null; balance: number | null };

let state: State = {
  ready: false, variant: "4", example: false, resume: null, circle: null, criteria: EMPTY, result: null,
  pending: false, first: false, history: [], failed: [], sel: null, show: "all", hover: null, note: "", members: [], membersUndecided: false, membersOpen: false,
  data: null, stage: "", liveErr: null, quoting: [], card: "", seen: {}, progress: null,
};
const subs = new Set<() => void>();
let committed: Snap = { criteria: EMPTY, result: null, circle: null };
let token = 0; let timer: ReturnType<typeof setTimeout> | null = null;
let silent = false;   // the Stays entry shows no result toasts: there is no result list on that page

function put(p: Partial<State>) { state = { ...state, ...p }; subs.forEach((f) => f()); syncUrl(); }
export function useRoam(): State { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state, () => state); }
export function getRoam() { return state; }
// The set of stays behind what is on screen: the live answer, or the example.
export function dataOf(s: State): Dataset { return s.data ?? fixtureData(s.criteria); }

function run(c: Criteria, circle = state.circle, failed = state.failed) { return evaluate(c, { failed, circle: circle === "use" }); }
// The example is Amsterdam, loaded with Load example. Every other search is live.
export function isLive(c: Criteria = state.criteria) { return !(state.example && /^amsterdam\b/i.test(c.place.trim())); }
const cache = new Map<string, Dataset>();       // live answers of this visit, in memory only
const swept = new Map<string, number>();         // rooms read per live answer by the automatic check
const SWEEP_MAX = 8;
function keep(d: Dataset) { cache.delete(d.key); cache.set(d.key, d); if (cache.size > 6) cache.delete(cache.keys().next().value as string); }
function shownIds(r: Result) { return [r.pick, ...r.others, ...r.tradeoffs].filter(Boolean).map((x) => x!.stay.id); }
// Puts a live answer on screen: ranked at once from the stays already read.
function show(criteria: Criteria, d: Dataset, label: string, quiet: boolean, more: Partial<State> = {}) {
  const before = committed; const result = evaluate(criteria, {}, d);
  const text = [label, isShown(before.result) ? diffText(before.result, result) : ""].filter(Boolean).join(" ");
  committed = { criteria, result, circle: null };
  const ids = shownIds(result);
  put({ criteria, data: d, result, pending: false, first: false, liveErr: null, stage: "", note: text, sel: state.sel && ids.includes(state.sel) ? state.sel : null,
    history: label ? [...state.history, before].slice(-20) : state.history, ...more });
  if (text && label && isShown(before.result) && !quiet) toast(text, { action: { label: "Undo", onClick: () => roam.undo() } });
}
const STILL = `First prices are in. Still reading ${SLOW.length > 1 ? SLOW.slice(0, -1).join(", ") + " and " + SLOW[SLOW.length - 1] : SLOW[0]}`;
function fail(e: unknown) {
  const err = e instanceof LiveError ? { code: e.code, message: e.message } : { code: "failed", message: "The search could not be completed." };
  put({ pending: false, first: false, stage: "", liveErr: err, progress: null });
}
function marked(p: Progress | null, d: Dataset, rest: "reading" | "failed"): Progress | null {
  if (!p) return null;
  return { ...p, sellers: p.sellers.map((x) => d.asked.includes(x.name) ? { ...x, state: d.failed.includes(x.name) ? "failed" : "done", count: d.counts?.[x.name] ?? 0, why: d.why?.[x.name] } : x.state === "reading" ? { ...x, state: rest } : x) };
}
type Flight = { key: string; my: number; criteria: Criteria; first: Dataset | null; label: string; quiet: boolean; done: boolean };
let flight: Flight | null = null;
const list = (a: string[]) => (a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0] ?? "");
function live(my: number, criteria: Criteria, label: string, quiet: boolean, wait: number) {
  const pre = precheck(criteria, true);
  if (pre.state !== "go") { const result = evaluate(criteria, {}, { live: true, key: "", stays: [], at: null, anchor: null, walks: {}, asked: [], failed: [], readTime: "", notes: [] }); committed = { criteria, result, circle: null }; put({ criteria, result, data: null, pending: false, first: false, liveErr: null }); return; }
  const have = cache.get(fetchKey(criteria));
  if (have) { show(criteria, have, label, quiet); sweep(my); return; }
  // The same sellers are already being asked for this place, dates and party: a change to what matters re-orders the first prices and waits.
  const key = fetchKey(criteria);
  if (flight && !flight.done && flight.key === key) {
    flight.my = my; flight.criteria = criteria; flight.quiet = quiet;
    if (flight.first) show(criteria, flight.first, label, quiet, { pending: true, stage: STILL, progress: state.progress });
    else { flight.label = label || flight.label; put({ criteria, pending: true }); }
    return;
  }
  // A new place, dates or party: the sellers are asked again. What is on screen stays until the new answer is ready.
  put({ criteria, pending: true, first: !isShown(state.result), stage: "Reading prices", liveErr: null,
    progress: { since: Date.now(), sellers: SELLERS_ALL.map((name) => ({ name, state: "reading" as const, count: 0 })) } });
  timer = setTimeout(() => {
    // Two requests leave together. The quick sellers put first prices on screen; the full answer replaces them when every seller has replied.
    const f: Flight = { key, my, criteria, first: null, label, quiet, done: false }; flight = f;
    liveSearch(criteria, () => {}, FAST).then((d) => {
      if (f.done || !d.stays.length) return;
      f.first = { ...d, partial: true };
      if (f.my !== token) return;
      show(f.criteria, f.first, f.label, f.quiet, { pending: true, stage: STILL, progress: marked(state.progress, d, "reading") }); f.label = "";
    }, () => { /* the full answer still follows */ });
    liveSearch(criteria, (stage) => { if (f.my === token && !f.first) put({ stage }); }).then((d) => {
      f.done = true; if (flight === f) flight = null; keep(d); if (f.my !== token) return;
      show(f.criteria, d, f.label, f.quiet, { progress: null }); sweep(f.my);
    }, (e) => {
      f.done = true; if (flight === f) flight = null; if (f.my !== token) return;
      // The slower sellers did not answer. The first prices stay, marked as coming from fewer sellers, with a way to ask again.
      if (f.first) show(f.criteria, { ...f.first, partial: false, asked: SELLERS_ALL, failed: [...f.first.failed, ...SLOW] }, "", true, { progress: null });
      else fail(e);
    });
  }, wait);
}
function swap(d: Dataset, stay: Stay): Dataset { const nd = { ...d, stays: d.stays.map((s) => (s.id === stay.id ? stay : s)) }; keep(nd); return nd; }
function rooms(stay: Stay, full: boolean): Promise<void> {
  const d0 = state.data; if (!d0) return Promise.resolve();
  const c = state.criteria;
  put({ quoting: [...state.quoting, stay.id] });
  return liveQuote(d0, stay, c, full).catch(() => ({ ...stay, quoted: "failed" as const, quoteNote: "The rooms could not be read this time." })).then((next) => {
    const cur = cache.get(d0.key) ?? d0; const nd = swap(cur, next);
    const quoting = state.quoting.filter((x) => x !== stay.id);
    if (state.data && state.data.key === nd.key) show(state.criteria, nd, "", true, { quoting }); else put({ quoting });
  });
}
// When a bed, a bathroom or a kitchen is asked for, the rooms of the lowest-priced candidates are read, four at a time, twice at most.
function sweep(my: number, round = 0) {
  const d = state.data; const r = state.result; const c = state.criteria;
  if (!d || d.partial || !r || r.state === "need" || r.state === "invalid" || round > 1) return;
  if (!c.want.includes("queen") && !c.want.includes("bath") && !c.want.includes("kit")) return;
  const done = swept.get(d.key) ?? 0; if (done >= SWEEP_MAX) return;
  const roomOnly = (x: Row) => x.unread && x.fails.length > 0 && x.fails.every((f) => f.key === "queen" || f.key === "bath" || f.key === "kit") && (!budgetTotal(c) || x.total <= budgetTotal(c)!);
  const cand = [...r.tradeoffs, ...r.aside].filter(roomOnly).filter((x) => !r.pick || x.total < r.pick.total).sort((a, b) => a.total - b.total).slice(0, Math.min(4, SWEEP_MAX - done));
  if (!cand.length) return;
  swept.set(d.key, done + cand.length);
  put({ stage: "Checking the actual rooms" });
  Promise.all(cand.map((x) => rooms(x.stay, false))).then(() => { put({ stage: "" }); if (my === token) sweep(my, round + 1); });
}
function isShown(r: Result | null) { return !!r && r.state !== "need"; }

function syncUrl() {
  if (typeof window === "undefined" || !state.ready) return;
  const q = new URLSearchParams(window.location.search);
  const keep = new URLSearchParams();
  for (const k of ["id", "seller", "help", "motion"]) if (q.get(k)) keep.set(k, q.get(k)!);
  window.history.replaceState(null, "", window.location.pathname + query(keep));
}
// The query string that carries the current state to another page.
export function query(extra?: URLSearchParams | Record<string, string>) {
  const q = new URLSearchParams();
  if (state.example) q.set("ex", "1");
  if (JSON.stringify(state.criteria) !== JSON.stringify(EMPTY)) q.set("c", JSON.stringify(state.criteria));
  if (state.circle === "use" || state.circle === "no") q.set("circ", state.circle);
  if (state.failed.length) q.set("fail", state.failed.join(","));
  if (state.sel) q.set("sel", state.sel);
  if (state.show !== "all") q.set("t", state.show);
  if (extra) (extra instanceof URLSearchParams ? extra : new URLSearchParams(extra)).forEach((v, k) => q.set(k, v));
  return "?" + q.toString();
}

export const roam = {
  // Read the address once on open. Without parameters every field is empty.
  init() {
    if (state.ready || typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const variant = "4" as Variant;   // one identity: the modern product base with the warm layer
    document.documentElement.dataset.variant = variant;
    const ex = q.get("ex");
    let criteria = EMPTY; let resume: State["resume"] = null; let circle: State["circle"] = null;
    if (q.get("c")) { try { criteria = tidy(JSON.parse(q.get("c")!)); resume = "used"; } catch { /* ignore a broken link */ } }
    else if (ex === "2") { criteria = tidy({ ...EXAMPLE, want: [...EXAMPLE.want] }); resume = "used"; }
    else if (ex) resume = "offer";
    if (ex && resume === "used") circle = q.get("circ") === "use" ? "use" : q.get("circ") === "no" ? "no" : "offer";
    const failed = (q.get("fail") ?? "").split(",").filter(Boolean);
    const fixture = !!ex && /^amsterdam\b/i.test(criteria.place.trim());
    const result = missingOf(criteria).length || !fixture ? null : evaluate(criteria, { failed, circle: circle === "use" });
    committed = { criteria, result, circle };
    state = { ...state, ready: true, variant, example: !!ex, resume, circle, criteria, result, failed, sel: q.get("sel"), show: q.get("t") === "hotel" || q.get("t") === "rental" ? (q.get("t") as Show) : "all" };
    subs.forEach((f) => f()); syncUrl();
  },
  // The example fills the form at once: no saved-trip card to resume first.
  loadExample() { put({ example: true }); roam.resume(); },
  resume() {
    const criteria: Criteria = tidy({ ...EXAMPLE, want: [...EXAMPLE.want] });
    put({ resume: "used", circle: "offer" });
    roam.search(criteria, "Saved trip resumed.", false, silent);
  },
  dismissResume() { put({ resume: "dismissed" }); },
  silence(on: boolean) { silent = on; },
  set(patch: Partial<Criteria>, opt: { typing?: boolean; label?: string } = {}) {
    roam.search({ ...state.criteria, ...patch }, opt.label ?? "", opt.typing, silent);
  },
  toggleWant(w: Want) {
    const has = state.criteria.want.includes(w);
    let want = has ? state.criteria.want.filter((x) => x !== w) : [...state.criteria.want, w];
    if (!has && w === "r8") want = want.filter((x) => x !== "r9");
    if (!has && w === "r9") want = want.filter((x) => x !== "r8");
    roam.set({ want }, { label: `${label(w)} ${has ? "removed" : "added"}.` });
  },
  // What the traveller adds in their own words. A phrase Roam can check turns its chip on; anything else is kept as written.
  addMore(text: string): string {
    const t = text.replace(/\s+/g, " ").trim().slice(0, 80); if (!t) return "";
    const k: Want | null = /\b(queen|king)\b/i.test(t) ? "queen" : /private\s+bath/i.test(t) ? "bath" : /\bkitchen(ette)?\b/i.test(t) ? "kit" : /free\s+cancel|refundable/i.test(t) ? "free" : /\b9(\.0)?\s*(\+|or more|and up)|rated\s*9/i.test(t) ? "r9" : /\b8(\.0)?\s*(\+|or more|and up)|rated\s*8/i.test(t) ? "r8" : null;
    if (k) { if (!state.criteria.want.includes(k)) roam.toggleWant(k); return `Roam can check that: ${label(k)} is on.`; }
    if (state.criteria.more.some((x) => x.toLowerCase() === t.toLowerCase())) return "That is already added.";
    if (state.criteria.more.length >= 8) return "Eight is the most Roam keeps for one search.";
    roam.set({ more: [...state.criteria.more, t] }, { label: `Added: ${t}.` });
    return `Added. Sellers' data cannot confirm “${t}” yet, so it does not change the order. It stays on every stay for you to check.`;
  },
  removeMore(i: number) { roam.set({ more: state.criteria.more.filter((_, n) => n !== i) }, { label: "Removed." }); },
  // Fields update at once; results follow after a short read. Old results stay on screen until the new ones are ready.
  search(criteria: Criteria, label: string, typing = false, quiet = false) {
    const my = ++token; if (timer) clearTimeout(timer);
    const need = missingOf(criteria).length > 0;
    if (need) { committed = { criteria, result: null, circle: state.circle }; put({ criteria, result: null, pending: false, first: false, sel: null, liveErr: null, stage: "", progress: null }); return; }
    if (isLive(criteria)) {
      // The Stays entry only fills fields. The sellers are asked when the results page opens.
      if (silent) { committed = { criteria, result: null, circle: null }; put({ criteria, result: null, data: null, pending: false, first: false }); return; }
      live(my, criteria, label, quiet, typing ? 500 : 0); return;
    }
    put({ criteria, data: null, liveErr: null, pending: true, first: !isShown(state.result) });
    timer = setTimeout(() => {
      if (my !== token) return;
      const before = committed; const result = run(criteria);
      const text = [label, isShown(before.result) ? diffText(before.result, result) : ""].filter(Boolean).join(" ");
      committed = { criteria, result, circle: state.circle };
      const ids = [result.pick, ...result.others, ...result.tradeoffs].filter(Boolean).map((r) => r!.stay.id);
      put({ result, pending: false, first: false, history: [...state.history, before].slice(-20), note: text, sel: state.sel && ids.includes(state.sel) ? state.sel : null });
      if (text && isShown(before.result) && !quiet) toast(text, { action: { label: "Undo", onClick: () => roam.undo() } });
    }, (typing ? 450 : 0) + 700);
  },
  // Restores the previous criteria and the results that went with them, without a new read.
  undo() {
    const prev = state.history[state.history.length - 1]; if (!prev) return;
    token++; if (timer) clearTimeout(timer);
    committed = prev;
    const data = isLive(prev.criteria) ? cache.get(fetchKey(prev.criteria)) ?? null : null;
    put({ criteria: prev.criteria, result: prev.result, circle: prev.circle, data, history: state.history.slice(0, -1), pending: false, first: false, stage: "", liveErr: null, progress: null, note: "Restored the previous search." });
    toast("Restored the previous search.");
  },
  canUndo() { return state.history.length > 0; },
  circle(use: boolean) {
    const circle = use ? "use" : "no"; const before = committed;
    const result = isShown(state.result) ? run(state.criteria, circle) : state.result;
    committed = { criteria: state.criteria, result, circle };
    put({ circle, result, history: [...state.history, before].slice(-20), note: use ? "Circle recommendation in use." : "" });
    if (use) toast("Anika's stay is marked on the list.", { action: { label: "Undo", onClick: () => roam.undo() } });
  },
  // Opens a page that shows results: asks the sellers if this search has not been read yet.
  ensure() {
    const c = state.criteria;
    if (!state.ready || silent || !isLive(c) || missingOf(c).length) return;
    if (state.pending || (state.data && state.data.key === fetchKey(c) && state.result)) return;
    if (state.liveErr) return;
    live(++token, c, "", true, 0);
  },
  again() { const c = state.criteria; cache.delete(fetchKey(c)); put({ liveErr: null }); live(++token, c, "", true, 0); },
  pass(p: string) { setPass(p); roam.again(); },
  // Reads the rooms of one stay: at Booking.com only, or at every seller for the stay page.
  rooms(id: string, full = false) {
    const stay = state.data?.stays.find((s) => s.id === id);
    if (!stay || state.quoting.includes(id) || stay.quoted === "full" || (!full && stay.quoted)) return;
    rooms(stay, full);
  },
  // Reads the prices of one stay again at every seller. The search is not run again, so the stay stays on screen.
  reread(id: string) {
    const stay = state.data?.stays.find((s) => s.id === id);
    if (!stay || state.quoting.includes(id)) return;
    rooms(stay, true);
  },
  retry(seller: string) {
    if (state.data) { roam.again(); return; }
    const my = ++token; put({ pending: true });
    setTimeout(() => {
      if (my !== token) return;
      const before = committed; const failed = state.failed.filter((s) => s !== seller);
      const result = run(state.criteria, state.circle, failed);
      committed = { criteria: state.criteria, result, circle: state.circle };
      const text = `${seller} replied. ${diffText(before.result, result)}`;
      put({ failed, result, pending: false, note: text }); toast(text);
    }, 900);
  },
  select(id: string | null) { put({ sel: id }); },
  show(k: Show) { put({ show: k, sel: null }); },
  card(name: string) { put({ card: name }); },
  seen(name: string, p: Partial<Seen>) { const was: Seen = state.seen[name] ?? { cash: null, points: null, balance: null }; put({ seen: { ...state.seen, [name]: { ...was, ...p } } }); },
  hover(id: string | null) { if (state.hover !== id) { state = { ...state, hover: id }; subs.forEach((f) => f()); } },
  members(p: Partial<Pick<State, "members" | "membersUndecided" | "membersOpen">>) { put(p); },
};
function label(w: Want) { return { queen: "Queen bed", bath: "Private bathroom", kit: "Kitchen", r8: "Rated 8+", r9: "Rated 9+", free: "Free cancellation" }[w]; }
