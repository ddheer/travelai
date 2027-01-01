"use client";
// The search pattern, used on the Stays entry and again, on a solid surface, when the search is edited on the results page.
// Place, Check-in and Check-out are separate fields. Adults, Children and Rooms are steppers. Stay near is an optional text field with a walking limit.
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown, Footprints, MapPin, Minus, Plus, RotateCcw, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Toggle, toggleVariants } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Criteria, WANT_LABEL, Want, budgetText, dateLabel, guestLabel, isoDay, money, parseDay } from "@/lib/engine";
import { ANCHORS, AnchorId } from "@/lib/fixture";
import { liveLocate, livePlaces } from "@/lib/live";
import { suggest } from "@/lib/place-images";
import { isLive, roam, useRoam } from "@/lib/store";
import { cn } from "@/lib/utils";

const WANTS: Want[] = ["queen", "bath", "kit", "r8", "r9", "free"];
const local = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dayText(s: string) { const d = parseDay(s); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; }
const box = "field h-12 w-full rounded-md border text-base shadow-none md:text-[15px]";

function Field({ label, htmlFor, className, children }: { label: string; htmlFor?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-foreground/70">{label}</label>
      {children}
    </div>
  );
}

// A text field with a list under it. The list never chooses for the traveller.
function Suggest({ id, list, hi, onPick, onHover, note }: { id: string; list: string[]; hi: number; onPick: (l: string) => void; onHover: (i: number) => void; note?: string }) {
  if (!list.length) return null;
  return (
    <ul id={id} role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-md border bg-popover p-1 shadow-pop">
      {list.map((l, i) => (
        <li key={l} id={`${id}-${i}`} role="option" aria-selected={i === hi} onMouseEnter={() => onHover(i)} onMouseDown={(e) => { e.preventDefault(); onPick(l); }}
          className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm", i === hi && "bg-muted")}>
          <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1">{l}</span>{note && <span className="shrink-0 text-[13px] text-foreground/70">{note}</span>}
        </li>
      ))}
    </ul>
  );
}
function keys(list: string[], hi: number, setHi: (n: number) => void, pick: (l: string) => void, close: () => void, enter: () => void) {
  return (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); if (list.length && hi >= 0) pick(list[hi]); else enter(); return; }
    if (!list.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((hi + 1) % list.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((hi - 1 + list.length) % list.length); }
    else if (e.key === "Escape") close();
  };
}

// Place. On the entry the room behind follows the typing; on the results page the sellers are asked when the traveller finishes the place.
function PlaceField({ c, entry }: { c: Criteria; entry?: boolean }) {
  const [text, setText] = useState(c.place); const [open, setOpen] = useState(false); const [hi, setHi] = useState(-1); const [more, setMore] = useState<string[]>([]);
  useEffect(() => { setText(c.place); }, [c.place]);
  useEffect(() => {
    const q = text.trim(); if (!open || q.length < 3) { setMore([]); return; }
    let dead = false; const t = setTimeout(() => { livePlaces(q).then((r) => { if (!dead) setMore(r.map((x) => x.label)); }); }, 350);
    return () => { dead = true; clearTimeout(t); };
  }, [text, open]);
  const known = suggest(text);
  const list = open ? [...known, ...more.filter((m) => m.toLowerCase() !== text.trim().toLowerCase() && !known.some((k) => k.toLowerCase() === m.toLowerCase()))].slice(0, 6) : [];
  const commit = (v: string) => { const t = v.trim(); if (t !== c.place.trim()) roam.set({ place: t, anchor: null, near: "", walk: null }, { label: t ? "Place changed." : "Place removed." }); };
  const pick = (l: string) => { setText(l); setOpen(false); setHi(-1); if (entry) roam.set({ place: l }, { label: "Place changed." }); else commit(l); };
  return (
    <div className="relative">
      <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input id="f-place" role="combobox" aria-autocomplete="list" aria-expanded={list.length > 0} aria-controls="place-list" aria-activedescendant={hi >= 0 ? `place-list-${hi}` : undefined}
        placeholder="City, area or region" value={text} autoComplete="off" enterKeyHint="search"
        onChange={(e) => { setText(e.target.value); setOpen(true); setHi(-1); if (entry) roam.set({ place: e.target.value }, { typing: true, label: "Place changed." }); }}
        onFocus={() => setOpen(true)} onBlur={() => { setTimeout(() => setOpen(false), 120); if (!entry) commit(text); }}
        onKeyDown={keys(list, hi, setHi, pick, () => setOpen(false), () => { setOpen(false); if (!entry) commit(text); })}
        className={cn(box, "pl-9 pr-11")} />
      {text && (
        <button type="button" aria-label="Clear the place" onClick={() => { setText(""); setOpen(false); roam.set({ place: "", anchor: null, near: "", walk: null }, { label: "Place removed." }); }}
          className="absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" aria-hidden /></button>
      )}
      <Suggest id="place-list" list={list} hi={hi} onPick={pick} onHover={setHi} />
    </div>
  );
}

// Check-in and Check-out: two fields, one calendar each. Either can be left as "Not decided yet".
function DateField({ c, side, open, setOpen }: { c: Criteria; side: "in" | "out"; open: boolean; setOpen: (s: "in" | "out" | null) => void }) {
  const value = side === "in" ? c.checkIn : c.checkOut;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const min = side === "out" && c.checkIn ? new Date(local(c.checkIn).getTime() + 86400000) : today;
  const text = c.datesOpen ? "Not decided yet" : value ? dayText(value) : "";
  return (
    <Popover open={open} onOpenChange={(o) => setOpen(o ? side : null)}>
      <PopoverTrigger asChild>
        <button id={side === "in" ? "f-in" : "f-out"} type="button" className={cn(box, "flex items-center gap-2 px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !text && "text-muted-foreground")}>{text || "Add date"}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <Calendar mode="single" numberOfMonths={1} defaultMonth={value ? local(value) : side === "out" && c.checkIn ? local(c.checkIn) : today} selected={value ? local(value) : undefined} disabled={{ before: min }}
          onSelect={(day) => {
            if (!day) return; const iso = isoDay(day);
            if (side === "in") {
              const keep = c.checkOut && c.checkOut > iso ? c.checkOut : null;
              roam.set({ checkIn: iso, checkOut: keep, datesOpen: false }, { label: "Check-in changed." }); setOpen(keep ? null : "out");
            } else { roam.set({ checkOut: iso, datesOpen: false }, { label: "Check-out changed." }); setOpen(null); }
          }} className="[--cell-size:--spacing(11)] bg-transparent" />
        <div className="flex items-center justify-between border-t px-1 pt-2">
          <Button variant="ghost" className="h-11 text-muted-foreground" onClick={() => { roam.set({ checkIn: null, checkOut: null, datesOpen: true }, { label: "Dates not decided." }); setOpen(null); }}>Not decided yet</Button>
          {(value || c.datesOpen) && <Button variant="ghost" className="h-11" onClick={() => { roam.set(c.datesOpen ? { datesOpen: false } : side === "in" ? { checkIn: null, checkOut: null } : { checkOut: null }, { label: "Date removed." }); }}>Clear</Button>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function StepField({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const one = label.toLowerCase();
  return (
    <div className="min-w-0">
      <span id={id + "-l"} className="mb-1 block text-xs font-medium text-foreground/70">{label}</span>
      <div role="group" aria-labelledby={id + "-l"} className={cn(box, "flex items-center justify-between px-0.5")}>
        <Button id={id + "-less"} type="button" variant="ghost" size="icon" className="size-11" aria-label={`Fewer ${one}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus /></Button>
        <span className="num text-base font-medium" aria-live="polite" aria-label={`${value} ${one}`}>{value}</span>
        <Button id={id + "-more"} type="button" variant="ghost" size="icon" className="size-11" aria-label={`More ${one}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus /></Button>
      </div>
    </div>
  );
}

const LIMITS = [10, 15, 20, 30, 45];
// Stay near: optional. Any landmark, area or address, typed. Suggestions come from the map inside the place searched. The limit is in walking minutes.
function WalkField({ c, onEnter }: { c: Criteria; onEnter?: () => void }) {
  const live = isLive(c);
  const shown = c.anchor ? ANCHORS[c.anchor].name : c.near;
  const [text, setText] = useState(shown); const [open, setOpen] = useState(false); const [hi, setHi] = useState(-1); const [found, setFound] = useState<string[]>([]);
  useEffect(() => { setText(shown); }, [shown]);
  useEffect(() => {
    const q = text.trim(); if (!open || !live || q.length < 3 || !c.place.trim() || q.toLowerCase() === shown.trim().toLowerCase()) { setFound([]); return; }
    let dead = false; const t = setTimeout(() => { liveLocate(c.place, q).then((r) => { if (!dead) setFound(r); }); }, 450);
    return () => { dead = true; clearTimeout(t); };
  }, [text, open, live, c.place, shown]);
  const sample = (Object.keys(ANCHORS) as AnchorId[]).map((a) => ANCHORS[a].name);
  const list = !open ? [] : live ? found : sample.filter((n) => n.toLowerCase() !== text.trim().toLowerCase() && n.toLowerCase().includes(text.trim().toLowerCase()));
  const commit = (v: string) => {
    const t = v.replace(/\s+/g, " ").trim(); if (t.toLowerCase() === shown.trim().toLowerCase()) return;
    const id = live ? null : (Object.keys(ANCHORS) as AnchorId[]).find((a) => ANCHORS[a].name.toLowerCase() === t.toLowerCase()) ?? null;
    roam.set({ anchor: id, near: id ? "" : t }, { label: t ? `Staying near ${t}.` : "Stay-near place removed." });
  };
  const pick = (l: string) => { setText(l); setOpen(false); setHi(-1); commit(l); };
  return (
    <div className="relative">
      <Footprints className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input id="f-walk" role="combobox" aria-autocomplete="list" aria-expanded={list.length > 0} aria-controls="walk-list" aria-activedescendant={hi >= 0 ? `walk-list-${hi}` : undefined}
        placeholder="Optional: a landmark, office or address" value={text} autoComplete="off"
        onChange={(e) => { setText(e.target.value); setOpen(true); setHi(-1); }} onFocus={() => setOpen(true)} onBlur={() => { setTimeout(() => setOpen(false), 120); commit(text); }}
        onKeyDown={keys(list, hi, setHi, pick, () => setOpen(false), () => { setOpen(false); commit(text); onEnter?.(); })}
        autoFocus className={cn(box, "pl-9")} />
      <Suggest id="walk-list" list={list} hi={hi} onPick={pick} onHover={setHi} note={live ? "found on the map" : undefined} />
    </div>
  );
}
function Select({ id, value, onChange, children }: { id: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(box, "num appearance-none bg-transparent pl-3 pr-8 outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </div>
  );
}

// Budget: optional, in US dollars because the sellers are read in US dollars. For the whole stay or for one night.
function BudgetField({ c }: { c: Criteria }) {
  const [text, setText] = useState(c.budget ? String(c.budget) : "");
  useEffect(() => { setText(c.budget ? String(c.budget) : ""); }, [c.budget]);
  const bad = text !== "" && !/^\d{2,6}$/.test(text);
  return (
    <div className="relative">
      <Wallet className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <span className="pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 text-sm text-muted-foreground" aria-hidden>US$</span>
      <Input id="f-budget" inputMode="numeric" placeholder="Optional" value={text} aria-invalid={bad || undefined} aria-describedby={bad ? "budget-err" : undefined} autoComplete="off"
        onChange={(e) => {
          const v = e.target.value.replace(/[$,\s]/g, ""); setText(v);
          if (v === "") roam.set({ budget: null }, { typing: true, label: "Budget removed." });
          else if (/^\d{2,6}$/.test(v)) roam.set({ budget: Number(v) }, { typing: true, label: `Budget ${money(Number(v))}.` });
        }}
        className={cn(box, "num pl-[4.5rem]")} />
      {bad && <p id="budget-err" role="alert" className="absolute left-0 top-full z-10 mt-1 whitespace-nowrap rounded bg-destructive px-2 py-1 text-xs text-white">Numbers only, for example 900</p>}
    </div>
  );
}

// Stay near: an optional chip. Chosen, it opens a small panel to type a landmark, office or address, and an optional
// walk limit. Without a limit, a walk over 40 minutes is shown as a trade-off rather than a pick.
function NearChip({ h }: { h: string }) {
  const { criteria: c } = useRoam();
  const [open, setOpen] = useState(false);
  const name = c.anchor ? ANCHORS[c.anchor].name : c.near.trim();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" data-slot="toggle" data-state={name ? "on" : "off"} aria-pressed={!!name}
          className={cn(toggleVariants({ variant: "outline" }), "shrink-0 px-3.5 active:scale-[0.98]", h)}>
          <MapPin aria-hidden />{name ? `Near ${name}${c.walk ? ` · ${c.walk} min` : ""}` : "Stay near…"}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-3">
        <div className="flex flex-col gap-3">
          <Field label="Stay near" htmlFor="f-walk"><WalkField c={c} onEnter={() => setOpen(false)} /></Field>
          <Field label="Max walk (optional)" htmlFor="f-limit">
            <Select id="f-limit" value={c.walk ? String(c.walk) : ""} onChange={(v) => roam.set({ walk: v ? Number(v) : null }, { label: v ? `Walking limit ${v} minutes.` : "Walking limit removed." })}>
              <option value="">Any walk</option>{LIMITS.map((m) => <option key={m} value={m}>{m} minutes</option>)}
            </Select>
          </Field>
          <div className="flex items-center justify-between">
            {name ? <Button type="button" variant="ghost" className="h-10 px-2" onClick={() => { roam.set({ anchor: null, near: "", walk: null }, { label: "Stay-near place removed." }); setOpen(false); }}>Remove</Button> : <span />}
            <Button type="button" className="h-10 px-4" onClick={() => setOpen(false)}>Done</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// What matters: the chips Roam can check, then anything the traveller adds in their own words.
export function WantChips({ className, tall }: { className?: string; tall?: boolean }) {
  const { criteria: c } = useRoam();
  const h = tall ? "h-11" : "h-10";
  return (
    <div role="group" aria-label="What matters" className={cn("flex items-center gap-2", className)}>
      {WANTS.map((w) => (
        <Toggle key={w} variant="outline" pressed={c.want.includes(w)} onPressedChange={() => roam.toggleWant(w)} className={cn("shrink-0 px-3.5 active:scale-[0.98]", h)}>{WANT_LABEL[w]}</Toggle>
      ))}
      <NearChip h={h} />
      {c.more.map((m, i) => (
        <span key={m} className={cn("inline-flex shrink-0 items-center rounded-md border border-dashed border-foreground/40 bg-card pl-3 text-sm", h)}>
          <Tooltip><TooltipTrigger asChild><span tabIndex={0} className="max-w-48 truncate outline-none focus-visible:underline">{m}</span></TooltipTrigger>
            <TooltipContent>Sellers&apos; data cannot confirm this yet. It does not change the order.</TooltipContent></Tooltip>
          <button type="button" aria-label={`Remove ${m}`} onClick={() => roam.removeMore(i)} className="grid h-full w-9 place-items-center text-muted-foreground hover:text-foreground"><X className="size-3.5" aria-hidden /></button>
        </span>
      ))}
    </div>
  );
}
function AddMore() {
  const { criteria: c } = useRoam();
  const [open, setOpen] = useState<boolean | null>(null); const [text, setText] = useState(""); const [say, setSay] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const shown = open ?? c.more.length === 0;
  const add = () => { const t = text.trim(); if (!t) { ref.current?.focus(); return; } setSay(roam.addMore(t)); setText(""); setOpen(false); };
  return (
    <div className="mt-2">
      {shown ? (
        <div className="flex gap-2">
          <Input ref={ref} id="f-more" aria-label="Add what matters, in your own words" placeholder="Add what matters to you" maxLength={80} autoComplete="off" value={text}
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} className={cn(box, "min-w-0 flex-1")} />
          <Button type="button" variant="outline" className="h-12 px-5" onClick={add}>Add</Button>
        </div>
      ) : (
        <Button type="button" variant="ghost" className="h-11 px-2 text-sm underline underline-offset-2" onClick={() => { setOpen(true); setSay(""); setTimeout(() => ref.current?.focus(), 30); }}><Plus aria-hidden />Add another</Button>
      )}
      {say && <p role="status" className="mt-1.5 text-xs text-foreground/70">{say}</p>}
    </div>
  );
}

// Every field of the search, in the one fixed order.
export function SearchFields({ entry }: { entry?: boolean }) {
  const { criteria: c } = useRoam();
  const [cal, setCal] = useState<"in" | "out" | null>(null);
  const nights = c.checkIn && c.checkOut ? Math.round((parseDay(c.checkOut).getTime() - parseDay(c.checkIn).getTime()) / 86400000) : 0;
  return (
    <div role="search" aria-label="Stay search" className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[2fr_1fr_1fr]">
        <Field label="Place" htmlFor="f-place" className="col-span-2 md:col-span-1"><PlaceField c={c} entry={entry} /></Field>
        <Field label="Check-in" htmlFor="f-in"><DateField c={c} side="in" open={cal === "in"} setOpen={setCal} /></Field>
        <Field label="Check-out" htmlFor="f-out"><DateField c={c} side="out" open={cal === "out"} setOpen={setCal} /></Field>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <StepField id="f-adults" label="Adults" value={c.adults} min={0} max={8} onChange={(n) => roam.set({ adults: n }, { typing: true, label: `${n} adult${n === 1 ? "" : "s"}.` })} />
        <StepField id="f-children" label="Children" value={c.children} min={0} max={6} onChange={(n) => roam.set({ children: n }, { typing: true, label: `${n} child${n === 1 ? "" : "ren"}.` })} />
        <StepField id="f-rooms" label="Rooms" value={c.rooms} min={1} max={4} onChange={(n) => roam.set({ rooms: n }, { typing: true, label: `${n} room${n === 1 ? "" : "s"}.` })} />
      </div>
      {c.children > 0 && (
        // Sellers price a child by age, so each age is asked. The fields start empty.
        <div role="group" aria-label="Age of each child" className="grid grid-cols-3 gap-2 md:grid-cols-6">
          {Array.from({ length: c.children }, (_, i) => (
            <Field key={i} label={c.children === 1 ? "Child's age" : `Child ${i + 1} age`} htmlFor={`f-age-${i}`}>
              <Select id={`f-age-${i}`} value={typeof c.childAges?.[i] === "number" ? String(c.childAges[i]) : ""} onChange={(v) => {
                const ages = Array.from({ length: c.children }, (_, k) => c.childAges?.[k] ?? null);
                ages[i] = v === "" ? null : Number(v);
                roam.set({ childAges: ages }, { typing: true, label: v === "" ? "" : `Child ${i + 1}: ${v === "0" ? "under 1" : v}.` });
              }}>
                <option value="">Age</option>
                {Array.from({ length: 18 }, (_, a) => <option key={a} value={a}>{a === 0 ? "Under 1" : a}</option>)}
              </Select>
            </Field>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Field label="Budget" htmlFor="f-budget"><BudgetField c={c} /></Field>
        <Field label="Budget is for" htmlFor="f-per">
          <Select id="f-per" value={c.budgetPer} onChange={(v) => roam.set({ budgetPer: v === "night" ? "night" : "total" }, { label: v === "night" ? "Budget is per night." : "Budget is for the whole stay." })}>
            <option value="total">Whole stay</option><option value="night">Per night</option>
          </Select>
        </Field>
      </div>
      {c.budget && c.budgetPer === "night" && nights === 0 && <p role="status" className="-mt-1 text-xs text-foreground/70">A budget per night is applied once both dates are set.</p>}
      <div>
        <span className="mb-1 block text-xs font-medium text-foreground/70">What matters in this accommodation?</span>
        <WantChips tall className="flex-wrap" />
        <AddMore />
      </div>
    </div>
  );
}

// The results page: one summary line, the chips, and the same fields behind Edit search. Results follow every change; there is no search button.
export function CriteriaBar() {
  const s = useRoam(); const c = s.criteria;
  const [open, setOpen] = useState(false);
  const walkTo = c.anchor ? ANCHORS[c.anchor].name : c.near.trim();
  const parts = [c.place.trim(), dateLabel(c), guestLabel(c), walkTo ? `Near ${walkTo}${c.walk ? `, up to ${c.walk} min walk` : ""}` : "", budgetText(c) ? `Budget ${budgetText(c)}` : ""].filter(Boolean);
  return (
    <div className="border-b bg-background">
      <div className="mx-auto max-w-[1440px] px-4 py-3 md:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className={cn("num min-w-0 flex-1 basis-56 text-sm font-medium", !parts.length && "font-normal text-muted-foreground")}>{parts.length ? parts.join(" · ") : "No search yet"}</p>
          <Button variant="outline" className="h-11 px-4" aria-expanded={open} aria-controls="edit-search" onClick={() => setOpen(!open)}>{open ? "Close" : "Edit search"}</Button>
          {roam.canUndo() && <Button variant="ghost" className="h-11 px-3" onClick={() => roam.undo()}><RotateCcw aria-hidden />Undo last change</Button>}
        </div>
        {open ? (
          <div id="edit-search" className="mt-3 max-w-3xl rounded-xl border bg-card p-3 md:p-4">
            <SearchFields />
            <p className="mt-3 text-[13px] text-foreground/70">Results follow each change. Place, dates, guests, the stay-near place and Kitchen ask the sellers again. Everything else re-orders the stays already read.</p>
          </div>
        ) : (
          <div className="-mx-4 mt-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0"><WantChips /></div>
        )}
      </div>
    </div>
  );
}
