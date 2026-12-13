"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CircleHelp, Footprints, Star, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StayMap } from "@/components/roam/map";
import { PlaceWash } from "@/components/roam/room-backdrop";
import { usePlaceScene } from "@/lib/scene";
import { Footer, Header, Photo, StayPhoto, useSearch, useWide } from "@/components/roam/shell";
import { CircleBadge } from "@/components/roam/stay-card";
import { Row, SellerLine, sameTrip, cancelLabel, dateLabel, fitsParty, guestLabel, holds, judge, missingOf, money, partyLabel, partyReason, perRoomNeed, priceOf, ratingText, roomCheck, roomFacts, roomsNeeded, sellerLines, sellerName, taxLabel } from "@/lib/engine";
import { ANCHORS, type Stay } from "@/lib/fixture";
import { dataOf, isLive, query, roam } from "@/lib/store";
import { cn } from "@/lib/utils";

const checkedText = (stay: Stay, l: SellerLine) => roomCheck(stay, l.offer, l.room).label;

export default function StayPage() {
  const s = useSearch(); const wide = useWide();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => { setId(new URLSearchParams(window.location.search).get("id") ?? ""); }, []);
  const c = s.criteria; const live = s.ready && isLive(c);
  const wash = usePlaceScene(c.place, c.checkIn, s.ready);
  const d = dataOf(s);
  const stay = id === null ? null : d.stays.find((x) => x.id === id) ?? (!live && id === "" ? d.stays[0] : null);
  const searchable = missingOf(c).length === 0;
  const need = perRoomNeed(c);
  const readTime = d.readTime;

  // The stay page asks every seller again, once, and reads the rooms.
  const sid = stay?.id; const quoted = stay?.quoted;
  useEffect(() => { if (live && sid && quoted !== "full") roam.rooms(sid, true); }, [live, sid, quoted]);
  const busy = !!sid && s.quoting.includes(sid);

  // One line per room type: the lowest price among sellers that replied, and whether it fits.
  const rooms = useMemo(() => {
    if (!stay) return [];
    return stay.rooms.filter((r) => r.id !== "_").map((room) => {
      const offers = stay.offers.filter((o) => o.status === "ok" && o.room === room.id && (d.live || !s.failed.includes(o.seller))).sort((a, b) => priceOf(a, c) - priceOf(b, c));
      const offer = offers[0]; const j = offer ? judge(stay, room, offer, c, d) : { checks: [], fails: [] };
      return { room, offer, sellers: new Set(offers.map((o) => o.seller)).size, checks: j.checks.filter((k) => k.key === "queen" || k.key === "bath" || k.key === "free"), small: searchable && !!offer && !fitsParty(room, offer, need), total: offer && searchable ? priceOf(offer, c) : null };
    }).filter((r) => r.offer);
  }, [stay, c, d, s.failed, searchable, need]);
  const firstOk = rooms.find((r) => !r.small && r.checks.every((k) => k.ok)) ?? rooms.find((r) => !r.small);
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = rooms.find((r) => r.room.id === picked && !r.small) ?? firstOk;
  const lines = useMemo(() => (stay && searchable ? sellerLines(stay, c, s.failed, d) : []), [stay, c, d, s.failed, searchable]);
  const best = lines.find((l) => l.best);

  if (!s.ready || id === null) return <><Header /><main className="flex-1" /></>;
  if (!stay) {
    const waiting = live && searchable && !s.liveErr && (s.pending || s.first || !s.data);
    return (
      <>
        <Header />
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 md:px-6">
          <Link href={"/results/" + query()} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />Results</Link>
          {waiting ? (
            <div aria-busy="true" className="mt-2 grid gap-6 md:grid-cols-2"><Skeleton className="aspect-[3/2] rounded-xl" /><div className="flex flex-col gap-3"><Skeleton className="h-9 w-2/3" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-32 w-full" /><p role="status" className="text-sm text-muted-foreground">{s.stage || "Reading prices"}. A live search takes up to a minute.</p></div></div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed p-6 text-sm v2:rounded-none"><p className="font-medium">{s.liveErr ? "The search did not finish." : "This stay is not in the current search."}</p>
              <Button asChild variant="outline" className="mt-3 h-11"><Link href={"/results/" + query()}>Go to the results</Link></Button></div>
          )}
        </main>
        <Footer />
      </>
    );
  }
  const walk = d.walks[stay.id] && d.anchor ? { ...d.walks[stay.id], anchor: d.anchor.name } : null;
  const badge = s.circle === "use" && stay.circle ? { name: stay.circle.name, how: stay.circle.how, same: sameTrip(c, stay.circle.who) } : null;
  const mapRow = best && best.total !== null && best.room ? [{ kind: "pick" as const, row: { stay, offer: best.offer, room: best.room, total: best.total, perNight: c.datesOpen, rooms: c.rooms, checks: [], fails: [], walk, badge: null, others: 0 } as Row }] : [];
  const lowest = lines.filter((l) => l.total !== null).sort((a, b) => a.total! - b.total!)[0];

  return (
    <>
      <PlaceWash pick={wash.pick} drawing={wash.drawing} />
      <Header />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-4 md:px-6 md:py-6">
        <Link href={"/results/" + query()} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />Results</Link>
        <div className="mt-1 grid gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted v2:rounded-none v3:rounded-[10px] md:aspect-[3/2]"><StayPhoto stay={stay} sizes="(max-width:900px) 100vw, 700px" eager /></div>
          <div className="flex flex-col gap-4">
            <div>
              <h1 className="text-3xl leading-tight md:text-4xl v2:text-5xl">{stay.name}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                {stay.area && <span>{stay.area}</span>}<span className="num flex items-center gap-1"><Star className="size-3.5" aria-hidden />{ratingText(stay)}{stay.reviews ? ` · ${stay.reviews.toLocaleString("en-US")} reviews` : ""}</span>
                {walk && <span className="num flex items-center gap-1"><Footprints className="size-3.5" aria-hidden />{walk.min} min to {walk.anchor}</span>}
              </p>
            </div>
            {badge && <CircleBadge badge={badge} />}
            {searchable && best ? (
              <div className="rounded-xl border bg-card p-4 v2:rounded-none v3:rounded-[10px]">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{best.room!.id !== "_" ? "Lowest price for a room that fits" : best.verdict === "fits" && (s.criteria.want.length > 0 || s.criteria.budget) ? "Lowest price that fits what you asked" : "Lowest price for your party"}</p>
                <p className="num mt-1"><span className="font-heading text-4xl">{money(best.total!)}</span>
                  <span className={cn("ml-2 text-sm", best.offer.taxIn ? "text-muted-foreground" : "font-medium text-warn")}>{c.datesOpen ? "a night" : c.rooms > 1 && best.offer.total != null ? `total for ${c.rooms} rooms` : "total"} · {taxLabel(best.offer)}</span></p>
                <p className="mt-1 text-sm">{roomFacts(best.room!)}</p>
                <p className="mt-1 text-[13px] text-foreground/70">{sellerName(best.offer)} · {best.room!.id === "_" ? "room not named" : best.offer.checked ? "room checked" : "room not yet checked"} · {cancelLabel(best.offer).toLowerCase()} · read {readTime}</p>
                <Button asChild className="mt-4 h-12 w-full text-base"><Link href={"/book/" + query({ id: stay.id, seller: sellerName(best.offer) })}>Book this stay</Link></Button>
              </div>
            ) : searchable ? (
              <div className="rounded-xl border border-dashed bg-card p-4 text-sm v2:rounded-none">
                <p className="font-medium">{busy ? "Reading the rooms." : "No room here fits everything you asked."}</p>
                <p className="mt-1 text-muted-foreground">{busy ? "Every seller is being asked again for these dates." : "The seller comparison below says why, seller by seller."}</p>
                {!busy && lowest && <Button asChild variant="outline" className="mt-3 h-11"><Link href={"/book/" + query({ id: stay.id, seller: sellerName(lowest.offer) })}>Book the lowest price anyway</Link></Button>}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed bg-card p-4 text-sm v2:rounded-none">
                <p className="font-medium">No dates or guests yet</p>
                <p className="mt-1 text-muted-foreground">Prices and the seller comparison appear once the search has {missingOf(c).join(", ")}.</p>
                <Button asChild variant="outline" className="mt-3 h-11"><Link href={"/results/" + query()}>Go to the search</Link></Button>
              </div>
            )}
            {busy && best && <p role="status" className="text-sm text-muted-foreground">Reading the rooms and asking every seller again.</p>}
            {c.more.length > 0 && (
              <div className="rounded-xl border border-dashed bg-card p-4 text-sm">
                <p className="font-medium">For you to check on the seller&apos;s page</p>
                <ul className="mt-1 list-disc pl-5">{c.more.map((m) => <li key={m}>{m}</li>)}</ul>
                <p className="mt-1 text-muted-foreground">Sellers&apos; data cannot confirm {c.more.length === 1 ? "this" : "these"} yet.</p>
              </div>
            )}
          </div>
        </div>

        <Tabs defaultValue="sellers" className="mt-8">
          <TabsList className="h-11">
            <TabsTrigger value="sellers" className="h-9 px-4">Sellers</TabsTrigger>
            <TabsTrigger value="rooms" className="h-9 px-4">Rooms</TabsTrigger>
            {walk && <TabsTrigger value="walk" className="h-9 px-4">Walk</TabsTrigger>}
          </TabsList>

          <TabsContent value="sellers" className="mt-4 rounded-xl border bg-card p-4">
            {!searchable ? <p className="text-sm text-muted-foreground">Add dates and guests to compare sellers.</p> : wide ? (
              <Table>
                <TableCaption className="caption-top mb-2 mt-0 text-left">Every site selling this stay, same search: {dateLabel(c)} · {guestLabel(c)} · US dollars. Rooms that fit first, then total.</TableCaption>
                <TableHeader><TableRow><TableHead>Seller</TableHead><TableHead>Room</TableHead><TableHead className="text-right">Total</TableHead><TableHead>Room checked</TableHead><TableHead>Cancellation</TableHead><TableHead>Read</TableHead></TableRow></TableHeader>
                <TableBody>
                  {lines.map((l) => (
                    <TableRow key={sellerName(l.offer)} data-best={l.best || undefined} className={cn("h-14", l.best && "bg-roam-soft hover:bg-roam-soft", !l.room && "text-muted-foreground")}>
                      <TableCell className="font-medium">{sellerName(l.offer)}{l.best && <Badge className="ml-2 bg-roam text-roam-ink">{l.room!.id === "_" ? "Lowest price" : "Lowest that fits"}</Badge>}</TableCell>
                      <TableCell className="whitespace-normal">{l.room ? <><span>{roomFacts(l.room)}</span><span className={cn("block text-[13px]", l.verdict === "fits" ? "text-muted-foreground" : "text-warn")}>{l.note}</span></> : l.note}</TableCell>
                      <TableCell className="num text-right">{l.total !== null ? <><span className="font-semibold">{money(l.total)}</span><span className={cn("block text-[13px]", l.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(l.offer)}</span></> : "—"}</TableCell>
                      <TableCell className="max-w-56 whitespace-normal" data-room-check={checkedText(stay, l)}>{checkedText(stay, l)}{roomCheck(stay, l.offer, l.room).why && <span className="block text-[13px] text-foreground/70">{roomCheck(stay, l.offer, l.room).why}</span>}</TableCell>
                      <TableCell>{l.room ? cancelLabel(l.offer) : "—"}</TableCell>
                      <TableCell className="num">{l.room ? readTime : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div>
                <p className="mb-3 text-sm text-muted-foreground">Every site selling this stay, same search: {dateLabel(c)} · {guestLabel(c)} · US dollars. Rooms that fit first, then total.</p>
                <ul className="flex flex-col gap-2">
                  {lines.map((l) => (
                    <li key={sellerName(l.offer)} data-best={l.best || undefined} className={cn("rounded-lg border p-3 v2:rounded-none", l.best && "border-roam bg-roam-soft", !l.room && "text-muted-foreground")}>
                      <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{sellerName(l.offer)}</span>
                        <span className="num text-right">{l.total !== null ? <><b>{money(l.total)}</b> <span className={cn("text-[13px]", l.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(l.offer)}</span></> : l.note}</span></div>
                      {l.room && <p className="mt-1 text-sm">{roomFacts(l.room)}</p>}
                      {l.room && <p className={cn("text-[13px]", l.verdict === "fits" ? "text-muted-foreground" : "text-warn")}>{l.best ? (l.room.id === "_" ? "Lowest price" : "Lowest price that fits") : l.note} · {checkedText(stay, l).toLowerCase()} · {cancelLabel(l.offer).toLowerCase()} · read {readTime}</p>}
                      {roomCheck(stay, l.offer, l.room).why && <p className="text-[13px] text-foreground/70">{roomCheck(stay, l.offer, l.room).why}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          <TabsContent value="rooms" className="mt-4 rounded-xl border bg-card p-4">
            {!rooms.length && <p className="text-sm text-muted-foreground">{busy ? "Reading the rooms." : stay.quoteNote ?? "No seller named a room for this stay, so no room can be checked against what you asked."}</p>}
            <RadioGroup value={chosen?.room.id ?? ""} onValueChange={setPicked} className="grid gap-3 md:grid-cols-2" aria-label="Rooms">
              {rooms.map((r) => {
                const sleeps = holds(r.room, r.offer!, need);
                return (
                  <div key={r.room.id} data-room={r.room.id} className={cn("flex gap-3 rounded-xl border bg-card p-4 v2:rounded-none v3:rounded-[10px]", chosen?.room.id === r.room.id && "border-foreground", r.small && "bg-muted/60")}>
                    <RadioGroupItem value={r.room.id} id={"room-" + r.room.id} disabled={r.small} className="mt-1 size-5" aria-describedby={r.small ? "why-" + r.room.id : undefined} />
                    <div className="min-w-0 flex-1">
                      <Label htmlFor={"room-" + r.room.id} className={cn("block text-base font-semibold leading-snug", r.small && "text-muted-foreground")}>{roomFacts(r.room)}</Label>
                      {r.small ? (
                        <div id={"why-" + r.room.id} className="mt-2">
                          <p className="text-sm text-warn">Not offered: {partyReason(c, sleeps).replace(/^Sleeps \d+\. /, `sleeps ${sleeps}. `)}</p>
                          <Button variant="outline" className="mt-2 h-10" onClick={() => roam.set({ rooms: roomsNeeded(c, sleeps) }, { label: `${roomsNeeded(c, sleeps)} rooms.` })}>Use {roomsNeeded(c, sleeps)} rooms</Button>
                        </div>
                      ) : (
                        <>
                          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            {r.checks.map((k) => <li key={k.key} className={cn("flex items-center gap-1.5", !k.ok && "text-warn")}>{k.ok ? <Check className="size-4 text-good" aria-hidden /> : k.unknown ? <CircleHelp className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}{k.ok ? k.label : k.unknown ? `${k.label}: cannot count as a match` : `${k.label}: not what you asked`}</li>)}
                          </ul>
                          {r.total !== null && <p className="num mt-2"><b className="text-lg">{money(r.total)}</b> <span className="text-[13px] text-foreground/70">{c.datesOpen ? "a night" : `total for ${partyLabel(c)}`} · {taxLabel(r.offer!)}</span></p>}
                        </>
                      )}
                      <p className="mt-2 text-[13px] text-foreground/70">{r.offer!.seller} lists it as “{r.offer!.sellerRoom}”{r.sellers > 1 ? ` · ${r.sellers} sellers` : ""}</p>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>
          </TabsContent>

          <TabsContent value="walk" className="mt-4 rounded-xl border bg-card p-4">
            {walk && d.anchor && <>
              <p className="num mb-3 text-sm">{walk.min} minute walk to {walk.anchor} · {(walk.m / 1000).toFixed(1)} km</p>
              <div className={cn("grid gap-4", !live && c.anchor && "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]")}>
                <div className="h-80 overflow-hidden rounded-xl border v2:rounded-none v3:rounded-[10px]"><StayMap rows={mapRow} anchor={d.anchor} walks={d.walks} className="h-full w-full" /></div>
                {!live && c.anchor && (
                  <figure className="relative h-48 overflow-hidden rounded-xl bg-muted md:h-80 v2:rounded-none v3:rounded-[10px]"><Photo id={ANCHORS[c.anchor].photo} sizes="(max-width:900px) 100vw, 400px" />
                    <figcaption className="absolute bottom-2 left-2 rounded bg-background/90 px-2 py-1 text-xs font-medium">{ANCHORS[c.anchor].name}</figcaption></figure>
                )}
              </div>
            </>}
          </TabsContent>
        </Tabs>

      </main>
      <Footer />
    </>
  );
}
