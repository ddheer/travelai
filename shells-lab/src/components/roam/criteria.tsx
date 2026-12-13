"use client";
import { useEffect, useState } from "react";
import { CalendarDays, MapPin, Minus, Plus, Search, Users, Wallet, Footprints, RotateCcw } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerClose, DrawerDescription } from "@/components/ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Criteria, WANT_LABEL, WHO_LABEL, Want, Who, dateLabel, guestLabel, isoDay, money } from "@/lib/engine";
import { ANCHORS, AnchorId } from "@/lib/fixture";
import { isLive, roam, useRoam } from "@/lib/store";
import { Photo } from "./shell";
import { cn } from "@/lib/utils";

const WANTS: Want[] = ["queen", "bath", "r8", "r9", "free"];
const local = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

function Stepper({ label, value, min = 0, max, onChange }: { label: string; value: number; min?: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-6 py-1.5">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" className="size-11" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}><Minus /></Button>
        <span className="num w-8 text-center text-base font-medium" aria-live="polite" aria-label={`${value} ${label.toLowerCase()}`}>{value}</span>
        <Button variant="outline" size="icon" className="size-11" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}><Plus /></Button>
      </div>
    </div>
  );
}

export function DatesField({ c, wide }: { c: Criteria; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>();
  const selected: DateRange | undefined = draft ?? (c.checkIn ? { from: local(c.checkIn), to: c.checkOut ? local(c.checkOut) : undefined } : undefined);
  const text = dateLabel(c);
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setDraft(undefined); }}>
      <PopoverTrigger asChild>
        <button type="button" className={segment(wide)}><CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !text && "text-muted-foreground")}>{text || "Add dates"}</span></button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <Calendar mode="range" numberOfMonths={1} defaultMonth={selected?.from ?? new Date(2026, 11, 1)} selected={selected} disabled={{ before: new Date(2026, 11, 12) }}
          onSelect={(r, day) => {
            // With a full range already chosen, the next day picked starts a new range instead of stretching the old one.
            if (!draft && c.checkIn && c.checkOut) { setDraft({ from: day, to: undefined }); return; }
            setDraft(r);
            if (r?.from && r?.to && r.to.getTime() > r.from.getTime()) {
              roam.set({ checkIn: isoDay(r.from), checkOut: isoDay(r.to), datesOpen: false }, { label: "Dates changed." }); setDraft(undefined); setOpen(false);
            }
          }} className="[--cell-size:--spacing(11)] bg-transparent" />
        <div className="flex items-center justify-between border-t px-1 pt-2">
          <Button variant="ghost" className="h-11 text-muted-foreground" onClick={() => { roam.set({ checkIn: null, checkOut: null, datesOpen: true }, { label: "Dates not decided." }); setOpen(false); }}>Not decided yet</Button>
          {(c.checkIn || c.datesOpen) && <Button variant="ghost" className="h-11" onClick={() => { roam.set({ checkIn: null, checkOut: null, datesOpen: false }); setDraft(undefined); }}>Clear</Button>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function GuestsField({ c, wide }: { c: Criteria; wide?: boolean }) {
  const text = guestLabel(c);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={segment(wide)}><Users className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !text && "text-muted-foreground")}>{text || "Add guests"}</span></button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <Stepper label="Adults" value={c.adults} max={8} onChange={(n) => roam.set({ adults: n }, { label: `${n} adult${n === 1 ? "" : "s"}.` })} />
        <Stepper label="Children" value={c.children} max={6} onChange={(n) => roam.set({ children: n }, { label: `${n} child${n === 1 ? "" : "ren"}.` })} />
        <Stepper label="Rooms" value={c.rooms} max={4} onChange={(n) => roam.set({ rooms: n }, { label: `${n} room${n === 1 ? "" : "s"}.` })} />
        <div className="mt-2 border-t pt-3">
          <Label className="text-xs text-muted-foreground">Who is travelling</Label>
          <ToggleGroup type="single" variant="outline" spacing={1} className="mt-2 flex-wrap" value={c.who ?? ""} onValueChange={(v) => roam.set({ who: (v || null) as Who | null }, { label: v ? `Travelling as: ${WHO_LABEL[v as Who]}.` : "" })}>
            {(Object.keys(WHO_LABEL) as Who[]).map((w) => <ToggleGroupItem key={w} value={w} className={cn("h-11 px-3", w === "undecided" && "border-dashed text-muted-foreground")}>{WHO_LABEL[w]}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const LIMITS = [15, 30, 45];
// Live: any landmark, area or address, typed. The search measures the walk from every stay to it.
function NearLive({ c, wide }: { c: Criteria; wide?: boolean }) {
  const [t, setT] = useState(c.near);
  useEffect(() => { setT(c.near); }, [c.near]);
  const commit = () => { const v = t.trim(); if (v !== c.near.trim()) roam.set({ near: v, walk: v ? c.walk : null }, { label: v ? `Walking to ${v}.` : "Walk-to place removed." }); };
  const text = c.near.trim() ? c.near.trim() + (c.walk ? `, ${c.walk} min` : "") : "";
  return (
    <Popover onOpenChange={(o) => { if (!o) commit(); }}>
      <PopoverTrigger asChild>
        <button type="button" className={segment(wide)}><Footprints className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !text && "text-muted-foreground")}>{text || "Walk to"}</span></button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <Label htmlFor="near" className="text-xs text-muted-foreground">Walk to</Label>
        <Input id="near" value={t} autoComplete="off" placeholder="A landmark, area or address" className="mt-2 h-11" onChange={(e) => setT(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }} onBlur={commit} />
        <Label className="mt-4 block text-xs text-muted-foreground">Walking limit</Label>
        <ToggleGroup type="single" variant="outline" spacing={1} className="mt-2" value={c.walk ? String(c.walk) : ""} disabled={!c.near.trim() && !t.trim()}
          onValueChange={(v) => roam.set({ near: t.trim(), walk: v ? Number(v) : null }, { label: v ? `Walking limit ${v} minutes.` : "Walking limit removed." })}>
          {LIMITS.map((m) => <ToggleGroupItem key={m} value={String(m)} className="num h-11 px-3">{m} min</ToggleGroupItem>)}
        </ToggleGroup>
        {!c.near.trim() && !t.trim() && <p className="mt-2 text-xs text-muted-foreground">Name a place to walk to first.</p>}
      </PopoverContent>
    </Popover>
  );
}
export function NearField({ c, wide }: { c: Criteria; wide?: boolean }) {
  useRoam();
  if (isLive(c)) return <NearLive c={c} wide={wide} />;
  const text = c.anchor ? ANCHORS[c.anchor].name + (c.walk ? `, ${c.walk} min` : "") : "";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={segment(wide)}><Footprints className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className={cn("truncate", !text && "text-muted-foreground")}>{text || "Walk to"}</span></button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <Label className="text-xs text-muted-foreground">Walk to</Label>
        <ToggleGroup type="single" variant="outline" spacing={1} orientation="vertical" className="mt-2 w-full" value={c.anchor ?? ""}
          onValueChange={(v) => roam.set({ anchor: (v || null) as AnchorId | null, walk: v ? c.walk : null }, { label: v ? `Walking to ${ANCHORS[v as AnchorId].name}.` : "Anchor removed." })}>
          {(Object.keys(ANCHORS) as AnchorId[]).map((a) => (
            <ToggleGroupItem key={a} value={a} className="h-auto w-full justify-start gap-3 p-1.5 pr-3 text-left">
              <span className="size-12 shrink-0 overflow-hidden rounded-md v1:rounded-full v2:rounded-none"><Photo id={ANCHORS[a].photo} sizes="96px" /></span>{ANCHORS[a].name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Label className="mt-4 block text-xs text-muted-foreground">Walking limit</Label>
        <ToggleGroup type="single" variant="outline" spacing={1} className="mt-2" value={c.walk ? String(c.walk) : ""} disabled={!c.anchor}
          onValueChange={(v) => roam.set({ walk: v ? Number(v) : null }, { label: v ? `Walking limit ${v} minutes.` : "Walking limit removed." })}>
          {[15, 30, 45].map((m) => <ToggleGroupItem key={m} value={String(m)} className="num h-11 px-3">{m} min</ToggleGroupItem>)}
        </ToggleGroup>
        {!c.anchor && <p className="mt-2 text-xs text-muted-foreground">Choose a place to walk to first.</p>}
      </PopoverContent>
    </Popover>
  );
}

export function BudgetField({ c, wide }: { c: Criteria; wide?: boolean }) {
  const [text, setText] = useState(c.budget ? String(c.budget) : "");
  useEffect(() => { setText(c.budget ? String(c.budget) : ""); }, [c.budget]);
  const bad = text !== "" && !/^\d{2,6}$/.test(text);
  return (
    <div className={cn("relative flex min-w-0 items-center", wide ? "w-full" : "w-36")}>
      <Wallet className="pointer-events-none absolute left-3 size-4 text-muted-foreground" aria-hidden />
      <Input inputMode="numeric" aria-label="Budget for the whole stay, in US dollars" placeholder="Budget" value={text} aria-invalid={bad || undefined}
        aria-describedby={bad ? "budget-err" : undefined}
        onChange={(e) => {
          const v = e.target.value.replace(/[$,\s]/g, ""); setText(v);
          if (v === "") roam.set({ budget: null }, { typing: true, label: "Budget removed." });
          else if (/^\d{2,6}$/.test(v)) roam.set({ budget: Number(v) }, { typing: true, label: `Budget ${money(Number(v))}.` });
        }}
        className={cn("num h-11 border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0", wide && "field border")} />
      {bad && <p id="budget-err" role="alert" className="absolute left-3 top-full z-10 mt-1 whitespace-nowrap rounded bg-destructive px-2 py-1 text-xs text-white">Numbers only, for example 900</p>}
    </div>
  );
}

function segment(wide?: boolean) {
  return cn("flex h-11 min-w-0 items-center gap-2 px-3 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted",
    wide ? "field w-full rounded-md border" : "rounded-full v2:rounded-none v3:rounded-md");
}

function Fields({ c, wide }: { c: Criteria; wide?: boolean }) {
  // The place is searched when the traveller finishes it: Enter, or leaving the field. Not on every letter.
  const [place, setPlace] = useState(c.place);
  useEffect(() => { setPlace(c.place); }, [c.place]);
  const commit = () => { if (place.trim() !== c.place.trim()) roam.set({ place: place.trim(), anchor: null, near: "", walk: null }, { label: "Place changed." }); };
  return (
    <>
      <div className={cn("relative flex min-w-0 items-center", wide ? "w-full" : "w-44 lg:w-52")}>
        <MapPin className="pointer-events-none absolute left-3 size-4 text-muted-foreground" aria-hidden />
        <Input aria-label="Where" placeholder="Where" value={place} autoComplete="off" enterKeyHint="search"
          onChange={(e) => setPlace(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); (e.target as HTMLInputElement).blur(); } }}
          className={cn("h-11 border-0 bg-transparent pl-9 shadow-none focus-visible:ring-0", wide && "field border")} />
      </div>
      {!wide && <Sep />}<DatesField c={c} wide={wide} />
      {!wide && <Sep />}<GuestsField c={c} wide={wide} />
      {!wide && <Sep />}<NearField c={c} wide={wide} />
      {!wide && <Sep />}<BudgetField c={c} wide={wide} />
    </>
  );
}
const Sep = () => <span aria-hidden className="h-6 w-px shrink-0 bg-border" />;

export function WantChips({ className, tall }: { className?: string; tall?: boolean }) {
  const { criteria: c } = useRoam();
  return (
    <div role="group" aria-label="What matters" className={cn("flex items-center gap-2", className)}>
      {WANTS.map((w) => (
        <Toggle key={w} variant="outline" pressed={c.want.includes(w)} onPressedChange={() => roam.toggleWant(w)}
          className={cn("shrink-0 active:scale-[0.98]", tall ? "h-11 px-2 md:px-3.5" : "h-10 px-3.5")}>
          {WANT_LABEL[w]}
        </Toggle>
      ))}
    </div>
  );
}

// The search pill: one row on desktop, a summary button that opens a drawer on a phone. No search button: results follow the fields.
export function CriteriaBar() {
  const s = useRoam(); const c = s.criteria;
  const summary = [c.place.trim(), dateLabel(c), guestLabel(c)].filter(Boolean).join(" · ");
  return (
    <div className="border-b bg-background">
      <div className="mx-auto max-w-[1440px] px-4 py-3 md:px-6">
        <div className="hidden items-center gap-3 md:flex">
          <div role="search" aria-label="Stay search" className="flex min-w-0 items-center rounded-full border border-input bg-card p-1 shadow-card v2:rounded-none v3:rounded-lg">
            <Fields c={c} />
          </div>
          {roam.canUndo() && (
            <Tooltip><TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label="Undo the last change" onClick={() => roam.undo()}><RotateCcw /></Button>
            </TooltipTrigger><TooltipContent>Undo the last change</TooltipContent></Tooltip>
          )}
        </div>
        <Drawer>
          <DrawerTrigger asChild>
            <button type="button" className="flex h-12 w-full items-center gap-3 rounded-full border border-input bg-card px-4 text-left text-sm shadow-card md:hidden v2:rounded-none v3:rounded-lg">
              <Search className="size-4 shrink-0" aria-hidden />
              <span className={cn("truncate", !summary && "text-muted-foreground")}>{summary || "Where, dates, guests"}</span>
            </button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="text-left"><DrawerTitle className="font-heading text-xl">Your search</DrawerTitle>
              <DrawerDescription>Results update as you change these.</DrawerDescription></DrawerHeader>
            <div className="flex flex-col gap-2 px-4"><Fields c={c} wide /></div>
            <DrawerFooter><DrawerClose asChild><Button className="h-12">Show stays</Button></DrawerClose></DrawerFooter>
          </DrawerContent>
        </Drawer>
        <div className="-mx-4 mt-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0"><WantChips /></div>
      </div>
    </div>
  );
}
