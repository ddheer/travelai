"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, ChevronDown, CircleHelp, Clock, Footprints, Home, Star, X, CalendarCheck, CalendarX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Row, cancelLabel, dateLabel, guestLabel, matchCount, matchText, money, nightsOf, ratingText, sellerName, taxLabel, totalWord } from "@/lib/engine";
import { query, roam, useRoam } from "@/lib/store";
import { cn } from "@/lib/utils";
import { StayPhoto } from "./shell";

export function CircleBadge({ badge, className }: { badge: NonNullable<Row["badge"]>; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-sm", className)}>
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-circle text-xs font-semibold text-white v2:rounded-none">{badge.name.charAt(0)}</span>
      <span>Recommended by <b className="font-semibold">{badge.name}</b> · {badge.how}{badge.same && <span className="text-muted-foreground"> · same kind of trip</span>}</span>
    </p>
  );
}

export function Ticks({ row, className }: { row: Row; className?: string }) {
  if (!row.checks.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm", className)} aria-label="Room proof">
      {row.checks.filter((k) => k.key !== "walk").map((k) => (
        <li key={k.key} className={cn("flex items-center gap-1.5", k.ok ? "text-foreground" : "text-warn")}>
          {k.ok ? <Check className="size-4 text-good" aria-hidden /> : k.unknown ? <CircleHelp className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
          <span>{k.label}</span><span className="sr-only">{k.ok ? ", checked" : k.unknown ? ", cannot be judged" : ", does not match"}</span>
        </li>
      ))}
    </ul>
  );
}

// The match: how many of the traveller's needs a seller confirms for this stay. It opens to each need, what the seller
// states for it and who states it, and then what the stay costs against the next one. A count, never a percentage.
export function Match({ row, className }: { row: Row; className?: string }) {
  const s = useRoam(); const [open, setOpen] = useState(false);
  const m = row.match ?? []; const more = s.criteria.more;
  if (!m.length && !more.length) return null;
  const k = matchCount(m); const id = `match-${row.stay.id}`;
  return (
    <div data-match className={className}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className="-mx-1 flex min-h-11 flex-wrap items-center gap-x-1.5 rounded px-1 text-left text-sm font-medium">
        <span className={cn("num grid size-6 shrink-0 place-items-center rounded-full text-xs", k.yes === k.n && k.n > 0 ? "bg-good text-white" : "border border-warn text-warn")}>{k.yes}</span>
        <span className="min-w-0 flex-1 basis-40 sm:flex-none sm:basis-auto">{m.length ? matchText(m) : "No need Roam can check"}</span>
        <span className="flex items-center whitespace-nowrap font-normal text-foreground/75 max-sm:basis-full max-sm:pl-[1.875rem]">{open ? "Hide" : "See"} the proof<ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden /></span>
      </button>
      {!open && <Ticks row={row} />}
      {open && (
        <div id={id} className="mt-1 border-t">
          <ul className="divide-y">
            {m.map((x) => (
              <li key={x.key} className="grid grid-cols-[1.25rem_1fr] gap-x-2 py-2 text-sm">
                {x.status === "yes" ? <Check className="mt-0.5 size-4 text-good" aria-hidden /> : x.status === "unknown" ? <CircleHelp className="mt-0.5 size-4 text-warn" aria-hidden /> : <X className="mt-0.5 size-4 text-warn" aria-hidden />}
                <div className="min-w-0">
                  <p><span className="font-medium">{x.need}</span><span className="text-foreground/75"> · {x.must ? "must have" : "nice to have"} · {x.status === "yes" ? "confirmed" : x.status === "unknown" ? "not stated" : "not met"}</span></p>
                  <p className="text-foreground/75">{x.stated}{x.by && <> · {x.by}</>}</p>
                </div>
              </li>
            ))}
            {more.map((t) => (
              <li key={t} className="grid grid-cols-[1.25rem_1fr] gap-x-2 py-2 text-sm">
                <CircleHelp className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
                <div className="min-w-0"><p><span className="font-medium">{t}</span><span className="text-foreground/75"> · Roam cannot check this yet</span></p><p className="text-foreground/75">Not counted in the match. Check it on the seller's page.</p></div>
              </li>
            ))}
          </ul>
          {row.versus && <p className="border-t py-2 text-sm">{row.versus}</p>}
        </div>
      )}
    </div>
  );
}

export function Price({ row, className }: { row: Row; className?: string }) {
  const c = useRoam().criteria; const n = nightsOf(c);
  return (
    <div className={cn("num leading-tight", className)}>
      <p>
        <span className="font-heading text-2xl v2:text-3xl">{money(row.total)}</span>
        <span className={cn("ml-1.5 text-[13px]", row.offer.taxIn ? "text-muted-foreground" : "font-medium text-warn")}>{totalWord(row.offer, row.rooms, row.perNight, row.stay.type === "rental")} · {taxLabel(row.offer)}</span>
      </p>
      {/* The same price by the night, with the dates and guests it was read for. */}
      {!row.perNight && n > 0 && (
        <p data-price-for className="mt-1 text-[13px] text-foreground/75">{n > 1 && <>{money(row.total / n)} a night · </>}{dateLabel(c)} · {n} night{n === 1 ? "" : "s"} · {guestLabel(c)}</p>
      )}
    </div>
  );
}

export function SourceLine({ row, className }: { row: Row; className?: string }) {
  const READ_TIME = useRoam().result?.readTime ?? "";
  return (
    <p className={cn("flex items-center gap-1.5 text-[13px] text-foreground/75", className)}>
      <Clock className="size-3.5" aria-hidden />
      <span>{sellerName(row.offer)} · price checked {READ_TIME}{row.others > 0 && ` · ${row.others} more seller${row.others === 1 ? "" : "s"}`}</span>
    </p>
  );
}

export function StayCard({ row, kind, compact, tag, why }: { row: Row; kind: "pick" | "other" | "trade"; compact?: boolean; tag?: string; why?: string }) {
  const { sel, hover, quoting } = useRoam();
  const id = row.stay.id; const on = sel === id; const live = !!row.stay.live;
  return (
    <motion.article layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
      data-stay={id} data-kind={kind} aria-label={row.stay.name}
      onMouseEnter={() => roam.hover(id)} onMouseLeave={() => roam.hover(null)}
      className={cn(
        "group relative overflow-hidden bg-card text-card-foreground transition-shadow duration-200",
        "rounded-xl border shadow-card v2:rounded-none v2:border-0 v2:border-b v2:pb-6 v2:shadow-none v3:rounded-[10px]",
        !compact && "md:v1:grid md:v1:grid-cols-[44%_1fr] md:v3:grid md:v3:grid-cols-[40%_1fr]",
        compact && "md:grid md:grid-cols-[36%_1fr]",
        (on || hover === id) && "v1:shadow-pop v3:border-foreground",
        on && "ring-2 ring-foreground v2:ring-0",
      )}>
      <button type="button" onClick={() => roam.select(on ? null : id)} aria-pressed={on} aria-label={`Show ${row.stay.name} on the map`}
        className={cn("relative block w-full overflow-hidden bg-muted", compact ? "aspect-[16/9] md:aspect-auto md:h-full md:min-h-48" : "aspect-[4/3] md:v1:aspect-auto md:v1:h-full md:v1:min-h-64 md:v3:aspect-auto md:v3:h-full md:v3:min-h-60 v2:aspect-[16/10]")}>
        <StayPhoto stay={row.stay} sizes={compact ? "(max-width:900px) 100vw, 360px" : "(max-width:900px) 100vw, 640px"} className="transition-transform duration-500 group-hover:scale-[1.02]" />
        {(tag || kind === "pick") && <span className={cn("absolute left-3 top-3 px-2.5 py-1 text-xs font-semibold rounded-full v2:rounded-none v3:rounded-md", kind === "pick" ? "bg-roam text-roam-ink" : "bg-background text-foreground shadow-card")}>{tag ?? "Roam's pick"}</span>}
      </button>
      <div className={cn("flex flex-col gap-3 p-4 md:p-5 v2:px-0 v2:pt-4", compact && "gap-2 md:p-4 v2:md:px-4")}>
        {kind === "trade" && row.head && (
          <div className="border-l-2 border-roam pl-3 v3:border-foreground v4:border-roam">
            <h4 className="text-sm font-semibold">{row.head}</h4>
            <p className="mt-0.5 text-sm text-muted-foreground">{row.body}</p>
          </div>
        )}
        <div>
          <h3 className={cn("text-xl leading-snug v2:text-3xl v2:leading-tight", compact && "text-lg v2:text-2xl")}>{row.stay.name}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {row.stay.type === "rental" && <span className="flex items-center gap-1 text-foreground"><Home className="size-3.5" aria-hidden />Vacation rental</span>}
            {!(row.stay.type === "rental" && /rental/i.test(row.stay.area)) && <span>{row.stay.area}</span>}
            <span className="num flex items-center gap-1"><Star className="size-3.5" aria-hidden />{ratingText(row.stay)}</span>
            {row.walk && <span className="num flex items-center gap-1"><Footprints className="size-3.5" aria-hidden />{row.walk.min} min to {row.walk.anchor}</span>}
            <span className="flex items-center gap-1">{row.offer.free ? <CalendarCheck className="size-3.5 text-good" aria-hidden /> : <CalendarX className="size-3.5" aria-hidden />}{cancelLabel(row.offer)}</span>
          </p>
        </div>
        {why && <p className="text-sm">{why}</p>}
        {row.flex && kind !== "trade" && <p className="text-sm text-muted-foreground">{row.flex}</p>}
        <Match row={row} />
        {live && row.unread && kind === "trade" && (
          <Button variant="outline" className="h-10 w-fit" disabled={quoting.includes(id)} onClick={() => roam.rooms(id)}>{quoting.includes(id) ? "Reading the rooms" : "Read the rooms"}</Button>
        )}
        {row.badge && <CircleBadge badge={row.badge} />}
        <div className="mt-auto flex items-end justify-between gap-3 pt-1">
          <div>
            <Price row={row} />
            <Tooltip><TooltipTrigger asChild><button type="button" className="mt-1 rounded text-left"><SourceLine row={row} /></button></TooltipTrigger>
              <TooltipContent>{live ? (row.room.id === "_" ? "The seller's total for these dates and guests. The seller did not name the room." : "The total Roam read on the seller's page for this room.") : "Sample data in the example."}</TooltipContent></Tooltip>
          </div>
          <Button asChild className="h-11 px-5"><Link href={"/stay/" + query({ id })}>View stay</Link></Button>
        </div>
      </div>
    </motion.article>
  );
}
