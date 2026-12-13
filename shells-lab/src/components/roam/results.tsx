"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Loader2, RotateCcw, RefreshCw, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Result, Row, SHOW_LABEL, Show, dateLabel, guestLabel, kindOf, money, tidy, whyShort, whyText } from "@/lib/engine";
import { EXAMPLE, STAY } from "@/lib/fixture";
import { Progress as Prog, query, roam, useRoam } from "@/lib/store";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import { StayCard } from "./stay-card";

export function ResumeCard() {
  const c = tidy({ ...EXAMPLE, want: [...EXAMPLE.want] });
  return (
    <Card className="border-dashed shadow-none"><CardContent className="flex flex-wrap items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Saved trip</p>
        <p className="mt-0.5 font-medium">{c.place} · {dateLabel(c)} · {guestLabel(c)}</p>
      </div>
      <Button className="h-11 px-5" onClick={() => roam.resume()}>Resume</Button>
      <Button variant="ghost" className="h-11" onClick={() => roam.dismissResume()}>Dismiss</Button>
    </CardContent></Card>
  );
}

export function CircleCard() {
  const a = STAY.pulitzer.circle!;
  return (
    <Card className="border-dashed shadow-none"><CardContent className="flex flex-wrap items-center gap-3">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-circle text-sm font-semibold text-white">{a.name.charAt(0)}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">From your circle</p>
        <p className="mt-0.5 font-medium">{a.name} stayed in Amsterdam · {a.how}</p>
      </div>
      <Button variant="outline" className="h-11 px-5" onClick={() => roam.circle(true)}>Use</Button>
      <Button variant="ghost" className="h-11" onClick={() => roam.circle(false)}>Dismiss</Button>
    </CardContent></Card>
  );
}

export function Start({ missing }: { missing: string[] }) {
  const s = useRoam();
  const m = missing.map((x) => (x === "adults" ? "at least one adult" : x));
  const list = m.length > 1 ? m.slice(0, -1).join(", ") + " and " + m[m.length - 1] : m[0];
  return (
    <div className="flex flex-col gap-4">
      {s.example && s.resume === "offer" && <ResumeCard />}
      <div className="rounded-xl border border-dashed px-6 py-12 text-center">
        <h2 className="text-2xl">No search yet</h2>
        <p className="mx-auto mt-2 max-w-sm text-muted-foreground">Add {list} to see stays.</p>
        <Button asChild className="mt-5 h-11 px-5"><Link href={"/" + query()}>Go to the search</Link></Button>
      </div>
    </div>
  );
}

// A live search in flight: how long it has run and what each seller has done. Sellers answer at different speeds.
function useElapsed(since: number | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!since) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [since]);
  return since ? Math.max(0, Math.round((now - since) / 1000)) : 0;
}
export function Sellers({ p, note }: { p: Prog; note?: string }) {
  const sec = useElapsed(p.since);
  return (
    <div role="status" aria-live="polite" className="rounded-xl border bg-card px-4 py-3">
      <p className="text-sm font-medium">{note ?? "Reading prices from five sellers"} <span className="num font-normal text-muted-foreground">· {sec} s · a full search takes up to a minute</span></p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {p.sellers.map((x) => (
          <li key={x.name} className="flex items-center gap-1.5">
            {x.state === "reading" ? <Loader2 className="size-3.5 animate-spin text-muted-foreground" aria-hidden /> : x.state === "done" ? <Check className="size-3.5 text-good" aria-hidden /> : <X className="size-3.5 text-warn" aria-hidden />}
            <span>{x.name}</span>
            <span className="num text-muted-foreground">{x.state === "reading" ? "reading" : x.state === "done" ? `${x.count} stay${x.count === 1 ? "" : "s"}` : whyShort(x.why)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Calm({ r }: { r: Result }) {
  return (
    <div role="status" className="rounded-xl border px-6 py-10 text-center">
      <h2 className="text-2xl">{r.state === "invalid" ? "This search cannot run" : "Nothing fits all of it"}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{r.reason}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {r.bends.map((b) => <Button key={b.label} variant="outline" className="h-11 px-4" onClick={() => roam.set(b.patch, { label: b.label + "." })}>{b.label}</Button>)}
        {roam.canUndo() && <Button variant="ghost" className="h-11 px-4" onClick={() => roam.undo()}><RotateCcw aria-hidden />Undo</Button>}
      </div>
    </div>
  );
}

function Aside({ rows, open }: { rows: Row[]; open?: boolean }) {
  if (!rows.length) return null;
  return (
    <Collapsible defaultOpen={open} className="rounded-xl border">
      <CollapsibleTrigger className="group flex h-12 w-full items-center justify-between px-4 text-sm font-medium">
        <span>Set aside <span className="num text-muted-foreground">({rows.length})</span></span>
        <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="divide-y border-t">
          {rows.map((r) => (
            <li key={r.stay.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{r.stay.name} <span className="num font-normal text-muted-foreground">· {money(r.total)}{r.perNight ? " a night" : ""}</span></p>
                {r.reasons?.map((t) => <p key={t} className="text-sm text-muted-foreground">{t}</p>)}
              </div>
              {r.bend && <Button variant="outline" className="h-10" onClick={() => roam.set(r.bend!.patch, { label: r.bend!.label + "." })}>{r.bend.label}</Button>}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function SkeletonCards({ n = 3 }: { n?: number }) {
  return (
    <div className="flex flex-col gap-5" aria-hidden>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="grid overflow-hidden rounded-xl border md:grid-cols-[44%_1fr]">
          <Skeleton className="aspect-[4/3] rounded-none md:aspect-auto md:min-h-56" />
          <div className="flex flex-col gap-3 p-5"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-3/4" /><Skeleton className="mt-6 h-8 w-28" /></div>
        </div>
      ))}
    </div>
  );
}

export function Progress({ on }: { on: boolean }) {
  return (
    <div className="h-0.5 overflow-hidden" role="progressbar" aria-label="Reading prices" aria-hidden={!on}>
      {on && <motion.div className="h-full w-1/3 bg-roam" initial={{ x: "-100%" }} animate={{ x: "320%" }} transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }} />}
    </div>
  );
}

function H({ children, n }: { children: React.ReactNode; n?: number }) {
  return <h2 className="mb-3 mt-1 flex items-baseline gap-2 text-lg font-semibold">{children}{n !== undefined && <span className="num text-sm font-normal text-muted-foreground">{n}</span>}</h2>;
}

// The live search could not run. The passcode is typed by the traveller and held in memory for this visit only.
function LiveProblem() {
  const s = useRoam(); const [p, setP] = useState("");
  const e = s.liveErr!;
  if (e.code === "passcode")
    return (
      <form role="group" aria-label="Passcode" className="rounded-xl border px-6 py-8" onSubmit={(ev) => { ev.preventDefault(); if (p.trim()) roam.pass(p); else document.getElementById("live-pass")?.focus(); }}>
        <h2 className="text-2xl">Passcode needed</h2>
        <p className="mt-2 max-w-md text-muted-foreground">This preview reads live prices for invited travellers.</p>
        <div className="mt-4 flex max-w-sm gap-2">
          <Input id="live-pass" type="password" autoComplete="off" aria-label="Passcode" placeholder="Passcode" value={p} onChange={(ev) => setP(ev.target.value)} className="h-11" />
          <Button type="submit" className="h-11 px-5">Continue</Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Kept for this visit only. It is not saved by this page.</p>
      </form>
    );
  return (
    <div role="alert" className="rounded-xl border px-6 py-8 text-center">
      <h2 className="text-2xl">The search did not finish</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{e.message}</p>
      <Button className="mt-5 h-11 px-5" onClick={() => roam.again()}><RefreshCw aria-hidden />Search again</Button>
    </div>
  );
}

export function ResultList({ compact }: { compact?: boolean }) {
  const s = useRoam(); const r = s.result;
  const [all, setAll] = useState(false);
  // A stay chosen on the map opens in the list: the list is widened when its card is not shown yet, then the card is brought into view.
  const sel = s.sel; const show = s.show;
  useEffect(() => {
    if (!sel || !r || r.state !== "ok") return;
    const fit = of([r.pick!, ...r.others], show);
    if (fit.findIndex((x) => x.stay.id === sel) >= (show === "all" ? SHOWN + 1 : SHOWN)) setAll(true);
    const t = setTimeout(() => document.querySelector(`[data-stay="${sel}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel]);
  if (s.liveErr) return <LiveProblem />;
  if (s.first) return <div aria-busy="true" className="flex flex-col gap-4">{s.progress ? <Sellers p={s.progress} /> : <p className="text-sm text-muted-foreground" role="status">Reading prices</p>}<SkeletonCards /></div>;
  if (!r || r.state === "need") return <Start missing={r?.missing.length ? r.missing : missingText(s)} />;
  if (r.state === "none" && r.live && s.progress)
    return <div aria-busy="true" className="flex flex-col gap-4"><Sellers p={s.progress} /><SkeletonCards /></div>;
  if (r.state === "none" && r.live && s.stage)
    return <div aria-busy="true"><p className="mb-3 text-sm text-muted-foreground" role="status">{s.stage}. Reading the rooms of the lowest-priced stays takes up to a minute.</p><SkeletonCards /></div>;
  if (r.state === "invalid" || r.state === "none")
    return <div className={cn("flex flex-col gap-4 transition-opacity", s.pending && "opacity-60")} aria-busy={s.pending}><Calm r={r} /><Aside rows={r.aside} open /></div>;
  const why = whyText(r.failed, r.why, s.criteria.place);
  const fitAll = [r.pick!, ...r.others];
  const both = new Set([...fitAll, ...r.tradeoffs, ...r.aside].map((x) => kindOf(x.stay))).size > 1;
  const fit = of(fitAll, show), trade = of(r.tradeoffs, show), aside = of(r.aside, show);
  const list = show === "all" ? r.others : fit;   // with a type chosen, the first card is the lowest total of that type that fits
  return (
    <div className={cn("flex flex-col gap-6 transition-opacity duration-200", s.pending && !s.progress && "opacity-60")} aria-busy={s.pending}>
      {s.progress && <Sellers p={s.progress} note={dataOf0(s)?.partial ? "First prices are in. The other sellers are still being read" : undefined} />}
      {!s.progress && r.failed.length > 0 && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-warn/40 bg-card px-4 py-2.5 text-sm">
          <TriangleAlert className="size-4 text-warn" aria-hidden />
          <span className="min-w-0 flex-1 basis-56">{r.live ? why.text : `${r.failed.join(", ")} did not reply.`} Prices are from {r.asked.length - r.failed.length} of {r.asked.length} sellers, so a lower price may be missing.</span>
          {r.live ? why.again && <Button variant="outline" className="h-10" onClick={() => roam.again()}><RefreshCw aria-hidden />Search again</Button>
            : r.failed.map((f) => <Button key={f} variant="outline" className="h-10" onClick={() => roam.retry(f)}><RefreshCw aria-hidden />Retry {f}</Button>)}
        </div>
      )}
      {!r.live && s.circle === "offer" && <CircleCard />}
      {r.notes.map((n) => <p key={n} role="status" className="-mb-2 rounded-lg border px-4 py-2.5 text-sm">{n}</p>)}
      {both && (
        <div role="group" aria-label="Type of stay" className="-mb-2 flex flex-wrap gap-2">
          {(["all", "hotel", "rental"] as Show[]).map((k) => (
            <Toggle key={k} variant="outline" pressed={show === k} onPressedChange={() => { setAll(false); roam.show(k); }} className="h-11 px-3.5">
              {SHOW_LABEL[k]} <span className="num font-normal opacity-70">{k === "all" ? fitAll.length : fitAll.filter((x) => kindOf(x.stay) === k).length}</span>
            </Toggle>
          ))}
        </div>
      )}
      <p className="num -mb-2 text-sm text-muted-foreground" role="status">
        {r.live && show === "all" && `${r.read} stays read · `}{fit.length} fit · {trade.length} trade-off{trade.length === 1 ? "" : "s"} · {aside.length} set aside · read {r.readTime}{s.stage && !s.progress && ` · ${s.stage}`}
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        {show === "all" && <section key="pick" aria-label="Roam's pick"><StayCard row={r.pick!} kind="pick" compact={compact} /></section>}
        {show !== "all" && fit.length === 0 && <p key="nofit" className="rounded-lg border px-4 py-3 text-sm">No {SHOW_LABEL[show].toLowerCase()} fit everything you asked.{trade.length > 0 && " The closest are below, each with what it gives up."}</p>}
        {list.length > 0 && (
          <motion.section layout="position" key="others" aria-label={show === "all" ? "Also fits" : `${SHOW_LABEL[show]} that fit`}>
            <H n={list.length}>{show === "all" ? "Also fits" : `${SHOW_LABEL[show]} that fit`}</H>
            <div className={cn("grid gap-5", compact && "gap-4")}><AnimatePresence mode="popLayout" initial={false}>{(all ? list : list.slice(0, SHOWN)).map((x) => <StayCard key={x.stay.id} row={x} kind={x === r.pick ? "pick" : "other"} compact={compact} />)}</AnimatePresence></div>
            {list.length > SHOWN && <Button variant="outline" className="mt-4 h-11 w-full" onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${list.length}`}</Button>}
          </motion.section>
        )}
        {trade.length > 0 && (
          <motion.section layout="position" key="trade" aria-label="Trade-offs">
            <H n={trade.length}>Trade-offs</H>
            <div className={cn("grid gap-5", compact && "gap-4")}><AnimatePresence mode="popLayout" initial={false}>{trade.map((x) => <StayCard key={x.stay.id} row={x} kind="trade" compact={compact} />)}</AnimatePresence></div>
          </motion.section>
        )}
      </AnimatePresence>
      <Aside rows={aside} />
      <p className="sr-only" role="status" aria-live="polite">{s.note}</p>
    </div>
  );
}
function dataOf0(s: ReturnType<typeof useRoam>) { return s.data; }
function missingText(s: ReturnType<typeof useRoam>) {
  const c = s.criteria; const m: string[] = [];
  if (!c.place.trim()) m.push("a place"); if (!c.datesOpen && !(c.checkIn && c.checkOut)) m.push("dates"); if (!c.adults) m.push("adults");
  return m.length ? m : ["a place"];
}

const SHOWN = 6;
const of = (rows: Row[], show: Show) => show === "all" ? rows : rows.filter((x) => kindOf(x.stay) === show);
// The stays drawn on the map: the same type of stay as the list, the pick first.
export function mapRows(r: Result | null, show: Show = "all") {
  if (!r || r.state !== "ok") return [];
  const pick = of([r.pick!], show).map((row) => ({ row, kind: "pick" as const }));
  return [...pick, ...of(r.others, show).slice(0, 14).map((row) => ({ row, kind: "other" as const })), ...of(r.tradeoffs, show).map((row) => ({ row, kind: "trade" as const }))];
}
