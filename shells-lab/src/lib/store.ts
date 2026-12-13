"use client";
// Shared prototype state, held in memory and mirrored to the address bar. Nothing is written to browser storage.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Criteria, EMPTY, Result, Want, diffText, evaluate, missingOf } from "./engine";
import { EXAMPLE } from "./fixture";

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
  hover: string | null;
  note: string;                                  // last change, announced politely
  members: string[];
  membersUndecided: boolean;
  membersOpen: boolean;
};

let state: State = {
  ready: false, variant: "4", example: false, resume: null, circle: null, criteria: EMPTY, result: null,
  pending: false, first: false, history: [], failed: [], sel: null, hover: null, note: "", members: [], membersUndecided: false, membersOpen: false,
};
const subs = new Set<() => void>();
let committed: Snap = { criteria: EMPTY, result: null, circle: null };
let token = 0; let timer: ReturnType<typeof setTimeout> | null = null;
let silent = false;   // the Stays entry shows no result toasts: there is no result list on that page

function put(p: Partial<State>) { state = { ...state, ...p }; subs.forEach((f) => f()); syncUrl(); }
export function useRoam(): State { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state, () => state); }
export function getRoam() { return state; }

function run(c: Criteria, circle = state.circle, failed = state.failed) { return evaluate(c, { failed, circle: circle === "use" }); }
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
  q.set("v", state.variant);
  if (state.example) q.set("ex", "1");
  if (JSON.stringify(state.criteria) !== JSON.stringify(EMPTY)) q.set("c", JSON.stringify(state.criteria));
  if (state.circle === "use" || state.circle === "no") q.set("circ", state.circle);
  if (state.failed.length) q.set("fail", state.failed.join(","));
  if (state.sel) q.set("sel", state.sel);
  if (extra) (extra instanceof URLSearchParams ? extra : new URLSearchParams(extra)).forEach((v, k) => q.set(k, v));
  return "?" + q.toString();
}

export const roam = {
  // Read the address once on open. Without parameters every field is empty.
  init() {
    if (state.ready || typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const variant = (["1", "2", "3", "4"].includes(q.get("v") ?? "") ? q.get("v") : "4") as Variant;
    document.documentElement.dataset.variant = variant;
    const ex = q.get("ex");
    let criteria = EMPTY; let resume: State["resume"] = null; let circle: State["circle"] = null;
    if (q.get("c")) { try { criteria = { ...EMPTY, ...JSON.parse(q.get("c")!) }; resume = "used"; } catch { /* ignore a broken link */ } }
    else if (ex === "2") { criteria = { ...EMPTY, ...EXAMPLE, want: [...EXAMPLE.want] }; resume = "used"; }
    else if (ex) resume = "offer";
    if (ex && resume === "used") circle = q.get("circ") === "use" ? "use" : q.get("circ") === "no" ? "no" : "offer";
    const failed = (q.get("fail") ?? "").split(",").filter(Boolean);
    const result = missingOf(criteria).length ? null : evaluate(criteria, { failed, circle: circle === "use" });
    committed = { criteria, result, circle };
    state = { ...state, ready: true, variant, example: !!ex, resume, circle, criteria, result, failed, sel: q.get("sel") };
    subs.forEach((f) => f()); syncUrl();
  },
  loadExample() { put({ example: true, resume: "offer" }); },
  resume() {
    const criteria: Criteria = { ...EMPTY, ...EXAMPLE, want: [...EXAMPLE.want] };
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
  // Fields update at once; results follow after a short read. Old results stay on screen until the new ones are ready.
  search(criteria: Criteria, label: string, typing = false, quiet = false) {
    const my = ++token; if (timer) clearTimeout(timer);
    const need = missingOf(criteria).length > 0;
    if (need) { committed = { criteria, result: null, circle: state.circle }; put({ criteria, result: null, pending: false, first: false, sel: null }); return; }
    put({ criteria, pending: true, first: !isShown(state.result) });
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
    put({ criteria: prev.criteria, result: prev.result, circle: prev.circle, history: state.history.slice(0, -1), pending: false, first: false, note: "Restored the previous search." });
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
  retry(seller: string) {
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
  hover(id: string | null) { if (state.hover !== id) { state = { ...state, hover: id }; subs.forEach((f) => f()); } },
  members(p: Partial<Pick<State, "members" | "membersUndecided" | "membersOpen">>) { put(p); },
};
function label(w: Want) { return { queen: "Queen bed", bath: "Private bathroom", r8: "Rated 8+", r9: "Rated 9+", free: "Free cancellation" }[w]; }
