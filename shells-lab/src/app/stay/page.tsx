"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CircleHelp, Footprints, Star, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StayMap } from "@/components/roam/map";
import { Memberships } from "@/components/roam/memberships";
import { Footer, Header, Photo, useBoot, useWide } from "@/components/roam/shell";
import { CircleBadge } from "@/components/roam/stay-card";
import { Row, dateLabel, guestLabel, judge, missingOf, money, partyLabel, partyReason, perRoomNeed, priceOf, roomFacts, roomsNeeded, sellerLines, sellerName, taxLabel } from "@/lib/engine";
import { ANCHORS, READ_TIME, ROUTES, STAY } from "@/lib/fixture";
import { query, roam } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function StayPage() {
  const s = useBoot(); const wide = useWide();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => { setId(new URLSearchParams(window.location.search).get("id") ?? "tire"); }, []);
  const stay = id ? STAY[id] : null; const c = s.criteria;
  const searchable = missingOf(c).length === 0;
  const need = perRoomNeed(c);

  // One line per room type: the lowest price among sellers that replied, and whether it fits.
  const rooms = useMemo(() => {
    if (!stay) return [];
    return stay.rooms.map((room) => {
      const offers = stay.offers.filter((o) => o.status === "ok" && o.room === room.id && !s.failed.includes(o.seller)).sort((a, b) => (a.base3 ?? 0) - (b.base3 ?? 0));
      const offer = offers[0]; const j = offer ? judge(stay, room, offer, c) : { checks: [], fails: [] };
      return { room, offer, sellers: offers.length, checks: j.checks.filter((k) => k.key === "queen" || k.key === "bath" || k.key === "free"), small: searchable && room.sleeps < need, total: offer && searchable ? priceOf(offer, c) : null };
    }).filter((r) => r.offer);
  }, [stay, c, s.failed, searchable, need]);
  const firstOk = rooms.find((r) => !r.small && r.checks.every((k) => k.ok)) ?? rooms.find((r) => !r.small);
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = rooms.find((r) => r.room.id === picked && !r.small) ?? firstOk;
  const lines = useMemo(() => (stay && searchable ? sellerLines(stay, c, s.failed) : []), [stay, c, s.failed, searchable]);
  const best = lines.find((l) => l.best);

  if (!s.ready || !stay) return <><Header active="stay" /><main className="flex-1" /></>;
  const walk = c.anchor ? ROUTES[`${c.anchor}:${stay.id}`] : null;
  const badge = s.circle === "use" && stay.circle ? { name: stay.circle.name, how: stay.circle.how, same: c.who === stay.circle.who } : null;
  const mapRow = chosen && chosen.total !== null ? [{ kind: "pick" as const, row: { stay, offer: chosen.offer!, room: chosen.room, total: chosen.total, perNight: c.datesOpen, rooms: c.rooms, checks: [], fails: [], walk: walk ? { ...walk, anchor: ANCHORS[c.anchor!].name } : null, badge: null, others: 0 } as Row }] : [];

  return (
    <>
      <Header active="stay" />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-4 md:px-6 md:py-6">
        <Link href={"/results/" + query()} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />Results</Link>
        <div className="mt-1 grid gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-8">
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-muted v2:rounded-none v3:rounded-[10px] md:aspect-[3/2]"><Photo id={stay.photo} sizes="(max-width:900px) 100vw, 700px" eager /></div>
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-3xl leading-tight md:text-4xl v2:text-5xl">{stay.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span>{stay.area}</span><span className="num flex items-center gap-1"><Star className="size-3.5" aria-hidden />{stay.rating.toFixed(1)}</span>
                {walk && <span className="num flex items-center gap-1"><Footprints className="size-3.5" aria-hidden />{walk.min} min to {ANCHORS[c.anchor!].name}</span>}
              </p>
            </div>
            {badge && <CircleBadge badge={badge} />}
            {searchable && best ? (
              <div className="rounded-xl border p-4 v2:rounded-none v3:rounded-[10px]">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Lowest price for a room that fits</p>
                <p className="num mt-1"><span className="font-heading text-4xl">{money(best.total!)}</span>
                  <span className={cn("ml-2 text-sm", best.offer.taxIn ? "text-muted-foreground" : "font-medium text-warn")}>{c.datesOpen ? "a night" : "total"} · {taxLabel(best.offer)}</span></p>
                <p className="mt-1 text-sm">{roomFacts(best.room!)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{sellerName(best.offer)} · {best.offer.checked ? "room checked" : "room not yet checked"} · {best.offer.free ? "free cancellation" : "non-refundable"} · read {READ_TIME}</p>
                <Button asChild className="mt-4 h-12 w-full text-base"><Link href={"/book/" + query({ id: stay.id, seller: best.offer.seller })}>Book together</Link></Button>
              </div>
            ) : searchable ? (
              <div className="rounded-xl border border-dashed p-4 text-sm v2:rounded-none">
                <p className="font-medium">No room here fits everything you asked.</p>
                <p className="mt-1 text-muted-foreground">The seller comparison below says why, seller by seller.</p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-4 text-sm v2:rounded-none">
                <p className="font-medium">No dates or guests yet</p>
                <p className="mt-1 text-muted-foreground">Prices and the seller comparison appear once the search has {missingOf(c).join(", ")}.</p>
                <Button asChild variant="outline" className="mt-3 h-11"><Link href={"/results/" + query()}>Go to the search</Link></Button>
              </div>
            )}
          </div>
        </div>

        <Tabs defaultValue="sellers" className="mt-8">
          <TabsList className="h-11">
            <TabsTrigger value="sellers" className="h-9 px-4">Sellers</TabsTrigger>
            <TabsTrigger value="rooms" className="h-9 px-4">Rooms</TabsTrigger>
            <TabsTrigger value="walk" className="h-9 px-4" disabled={!c.anchor}>Walk</TabsTrigger>
          </TabsList>

          <TabsContent value="sellers" className="pt-4">
            {!searchable ? <p className="text-sm text-muted-foreground">Add dates and guests to compare sellers.</p> : wide ? (
              <Table>
                <TableCaption className="caption-top mb-2 mt-0 text-left">Same stay, same search: {dateLabel(c)} · {guestLabel(c)} · US dollars. Rooms that fit first, then total.</TableCaption>
                <TableHeader><TableRow><TableHead>Seller</TableHead><TableHead>Room</TableHead><TableHead className="text-right">Total</TableHead><TableHead>Room checked</TableHead><TableHead>Cancellation</TableHead><TableHead>Read</TableHead></TableRow></TableHeader>
                <TableBody>
                  {lines.map((l) => (
                    <TableRow key={sellerName(l.offer)} data-best={l.best || undefined} className={cn("h-14", l.best && "bg-roam-soft hover:bg-roam-soft", !l.room && "text-muted-foreground")}>
                      <TableCell className="font-medium">{sellerName(l.offer)}{l.best && <Badge className="ml-2 bg-roam text-roam-ink">Lowest that fits</Badge>}</TableCell>
                      <TableCell className="whitespace-normal">{l.room ? <><span>{roomFacts(l.room)}</span><span className={cn("block text-xs", l.verdict === "fits" ? "text-muted-foreground" : "text-warn")}>{l.note}</span></> : l.note}</TableCell>
                      <TableCell className="num text-right">{l.total !== null ? <><span className="font-semibold">{money(l.total)}</span><span className={cn("block text-xs", l.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(l.offer)}</span></> : "—"}</TableCell>
                      <TableCell>{l.room ? (l.offer.checked ? "Checked" : "Not yet checked") : "—"}</TableCell>
                      <TableCell>{l.room ? (l.offer.free ? "Free cancellation" : "Non-refundable") : "—"}</TableCell>
                      <TableCell className="num">{l.room ? READ_TIME : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div>
                <p className="mb-3 text-sm text-muted-foreground">Same stay, same search: {dateLabel(c)} · {guestLabel(c)} · US dollars. Rooms that fit first, then total.</p>
                <ul className="flex flex-col gap-2">
                  {lines.map((l) => (
                    <li key={sellerName(l.offer)} data-best={l.best || undefined} className={cn("rounded-lg border p-3 v2:rounded-none", l.best && "border-roam bg-roam-soft", !l.room && "text-muted-foreground")}>
                      <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{sellerName(l.offer)}</span>
                        <span className="num text-right">{l.total !== null ? <><b>{money(l.total)}</b> <span className={cn("text-xs", l.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(l.offer)}</span></> : l.note}</span></div>
                      {l.room && <p className="mt-1 text-sm">{roomFacts(l.room)}</p>}
                      {l.room && <p className={cn("text-xs", l.verdict === "fits" ? "text-muted-foreground" : "text-warn")}>{l.best ? "Lowest price that fits" : l.note} · {l.offer.checked ? "room checked" : "room not yet checked"} · {l.offer.free ? "free cancellation" : "non-refundable"} · read {READ_TIME}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="rooms" className="pt-4">
            <RadioGroup value={chosen?.room.id ?? ""} onValueChange={setPicked} className="grid gap-3 md:grid-cols-2" aria-label="Rooms">
              {rooms.map((r) => (
                <div key={r.room.id} data-room={r.room.id} className={cn("flex gap-3 rounded-xl border p-4 v2:rounded-none v3:rounded-[10px]", chosen?.room.id === r.room.id && "border-foreground", r.small && "bg-muted/60")}>
                  <RadioGroupItem value={r.room.id} id={"room-" + r.room.id} disabled={r.small} className="mt-1 size-5" aria-describedby={r.small ? "why-" + r.room.id : undefined} />
                  <div className="min-w-0 flex-1">
                    <Label htmlFor={"room-" + r.room.id} className={cn("block text-base font-semibold leading-snug", r.small && "text-muted-foreground")}>{roomFacts(r.room)}</Label>
                    {r.small ? (
                      <div id={"why-" + r.room.id} className="mt-2">
                        <p className="text-sm text-warn">Not offered: {partyReason(c, r.room.sleeps).replace(/^Sleeps \d+\. /, `sleeps ${r.room.sleeps}. `)}</p>
                        <Button variant="outline" className="mt-2 h-10" onClick={() => roam.set({ rooms: roomsNeeded(c, r.room.sleeps) }, { label: `${roomsNeeded(c, r.room.sleeps)} rooms.` })}>Use {roomsNeeded(c, r.room.sleeps)} rooms</Button>
                      </div>
                    ) : (
                      <>
                        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                          {r.checks.map((k) => <li key={k.key} className={cn("flex items-center gap-1.5", !k.ok && "text-warn")}>{k.ok ? <Check className="size-4 text-good" aria-hidden /> : k.unknown ? <CircleHelp className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}{k.ok ? k.label : k.unknown ? `${k.label}: cannot count as a match` : `${k.label}: not what you asked`}</li>)}
                        </ul>
                        {r.total !== null && <p className="num mt-2"><b className="text-lg">{money(r.total)}</b> <span className="text-xs text-muted-foreground">{c.datesOpen ? "a night" : `total for ${partyLabel(c)}`} · {taxLabel(r.offer!)}</span></p>}
                      </>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">{r.offer!.seller} lists it as “{r.offer!.sellerRoom}”{r.sellers > 1 ? ` · ${r.sellers} sellers` : ""}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </TabsContent>

          <TabsContent value="walk" className="pt-4">
            {c.anchor && walk && <>
              <p className="num mb-3 text-sm">{walk.min} minute walk to {ANCHORS[c.anchor].name} · {(walk.m / 1000).toFixed(1)} km</p>
              <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <div className="h-80 overflow-hidden rounded-xl border v2:rounded-none v3:rounded-[10px]"><StayMap rows={mapRow} anchor={c.anchor} className="h-full w-full" /></div>
                <figure className="relative h-48 overflow-hidden rounded-xl bg-muted md:h-80 v2:rounded-none v3:rounded-[10px]"><Photo id={ANCHORS[c.anchor].photo} sizes="(max-width:900px) 100vw, 400px" />
                  <figcaption className="absolute bottom-2 left-2 rounded bg-background/90 px-2 py-1 text-xs font-medium">{ANCHORS[c.anchor].name}</figcaption></figure>
              </div>
            </>}
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
      <Memberships />
    </>
  );
}
