"use client";
// Stays entry: the room behind, one glass search card in front. Every field starts empty.
// Glass is used here only. Results, the stay page and booking keep solid surfaces.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BudgetField, DatesField, GuestsField, NearField, WantChips } from "@/components/roam/criteria";
import { Memberships } from "@/components/roam/memberships";
import { RoomBackdrop } from "@/components/roam/room-backdrop";
import { FooterLinks, Header, useBoot } from "@/components/roam/shell";
import { dateLabel, guestLabel, missingOf } from "@/lib/engine";
import { EXAMPLE } from "@/lib/fixture";
import { pickImage, suggest } from "@/lib/place-images";
import { livePlaces } from "@/lib/live";
import { query, roam } from "@/lib/store";
import { cn } from "@/lib/utils";

function PlaceField({ value }: { value: string }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  // Places the image library knows come first. City names from the live place search follow, when the passcode is present.
  const [more, setMore] = useState<string[]>([]);
  useEffect(() => {
    const q = value.trim(); if (q.length < 3) { setMore([]); return; }
    let dead = false; const t = setTimeout(() => { livePlaces(q).then((r) => { if (!dead) setMore(r.map((x) => x.label)); }); }, 350);
    return () => { dead = true; clearTimeout(t); };
  }, [value]);
  const known = suggest(value);
  const list = open ? [...known, ...more.filter((m) => m.toLowerCase() !== value.trim().toLowerCase() && !known.some((k) => k.toLowerCase() === m.toLowerCase()))].slice(0, 6) : [];
  const choose = (label: string) => { roam.set({ place: label }, { label: "Place changed." }); setOpen(false); setHi(-1); };
  return (
    <div className="relative">
      <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input role="combobox" aria-label="Where" aria-autocomplete="list" aria-expanded={list.length > 0} aria-controls="place-list"
        aria-activedescendant={hi >= 0 ? `place-opt-${hi}` : undefined} placeholder="Where" value={value} autoComplete="off"
        onChange={(e) => { roam.set({ place: e.target.value }, { typing: true, label: "Place changed." }); setOpen(true); setHi(-1); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!list.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setHi((hi + 1) % list.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setHi((hi - 1 + list.length) % list.length); }
          else if (e.key === "Enter" && hi >= 0) { e.preventDefault(); choose(list[hi]); }
          else if (e.key === "Escape") setOpen(false);
        }}
        className="field h-12 border pl-9 pr-12 text-base shadow-none md:text-base" />
      {value && (
        <button type="button" aria-label="Clear the place" onClick={() => { roam.set({ place: "" }, { label: "Place removed." }); setOpen(false); }}
          className="absolute right-0.5 top-0.5 grid size-11 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" aria-hidden /></button>
      )}
      {list.length > 0 && (
        <ul id="place-list" role="listbox" aria-label="Places" className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-md border bg-popover p-1 shadow-pop">
          {list.map((l, i) => (
            <li key={l} id={`place-opt-${i}`} role="option" aria-selected={i === hi} onMouseEnter={() => setHi(i)}
              onMouseDown={(e) => { e.preventDefault(); choose(l); }}
              className={cn("flex h-11 cursor-pointer items-center gap-2 rounded px-2 text-sm", i === hi && "bg-muted")}>
              <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />{l}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Resume() {
  const c = { ...EXAMPLE, datesOpen: false, want: [...EXAMPLE.want], budget: null, walk: null, near: "" };
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-black/25 bg-white/60 p-3 md:mb-0 md:mt-3">
      <div className="min-w-0 flex-1 basis-full sm:basis-0">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Saved trip</p>
        <p className="mt-0.5 text-sm font-medium">{c.place} · {dateLabel(c)} · {guestLabel(c)}</p>
      </div>
      <Button className="h-11 px-5" onClick={() => roam.resume()}>Resume</Button>
      <Button variant="ghost" className="h-11" onClick={() => roam.dismissResume()}>Dismiss</Button>
    </div>
  );
}

export default function Stays() {
  const s = useBoot(); const c = s.criteria;
  // The room follows the place a moment after typing stops, so it does not change on every key.
  const [place, setPlace] = useState("");
  useEffect(() => { const t = setTimeout(() => setPlace(c.place), 280); return () => clearTimeout(t); }, [c.place]);
  useEffect(() => {
    roam.silence(true); document.documentElement.dataset.glass = "on";
    return () => { roam.silence(false); delete document.documentElement.dataset.glass; };
  }, []);
  const pick = useMemo(() => (s.ready ? pickImage(place, c.checkIn) : null), [s.ready, place, c.checkIn]);
  const missing = missingOf(c);
  const need = missing.length > 1 ? missing.slice(0, -1).join(", ") + " and " + missing[missing.length - 1] : missing[0];

  return (
    <div className="relative flex min-h-svh flex-col">
      <RoomBackdrop pick={pick} />
      <Header active="stays" glass />
      <main className="relative z-10 flex flex-1 flex-col px-3 pb-3 pt-[calc(50svh-3.5rem)] md:justify-end md:px-6 md:pb-12 md:pt-6">
        <div className="mx-auto w-full max-w-[1440px]">
          <section aria-labelledby="stays-h" className="glass w-full rounded-2xl p-3 md:w-[40rem] md:p-5">
            <h1 id="stays-h" className="sr-only md:not-sr-only md:text-[1.75rem]">Where to?</h1>
            {s.resume === "offer" && <Resume />}
            <div role="search" aria-label="Stay search" className="grid grid-cols-2 gap-2 md:mt-3 md:grid-cols-[1.1fr_1.3fr_1fr_0.9fr]">
              <div className="col-span-2 md:col-span-4"><PlaceField value={c.place} /></div>
              <DatesField c={c} wide /><GuestsField c={c} wide />
              <NearField c={c} wide /><BudgetField c={c} wide />
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">What matters</p>
            <WantChips tall className="mt-2 flex-wrap" />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 md:mt-5">
              {missing.length ? (
                <Button className="h-12 px-6" disabled aria-describedby="stays-need">See stays <ArrowRight aria-hidden /></Button>
              ) : (
                <Button asChild className="h-12 px-6"><Link href={"/results/" + query()}>See stays <ArrowRight aria-hidden /></Link></Button>
              )}
              {missing.length > 0 && <p id="stays-need" className="text-sm text-muted-foreground">Add {need}.</p>}
              {!s.example && s.ready && (
                <button type="button" onClick={() => roam.loadExample()} className="ml-auto h-11 rounded px-2 text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">Load example</button>
              )}
            </div>
          </section>
        </div>
      </main>
      <footer className="relative z-10 border-t bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 px-4 text-sm text-muted-foreground md:px-6">
          <FooterLinks />
          <span className="py-2 text-xs md:ml-auto">Preview. Prices are read live from the sellers. The room is a generated illustration, not a real room or place. <Link className="inline-flex h-11 items-center underline underline-offset-2" href={"/credits/" + query()}>Image credits</Link></span>
        </div>
      </footer>
      <Memberships />
    </div>
  );
}
