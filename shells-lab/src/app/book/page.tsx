"use client";
// Book together: the hand-off to the seller, the card or member price check, and the return step.
// Nothing on this page books or pays. The seller's site opens in a new tab, labelled, and the traveller does the rest there.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CardCheck } from "@/components/roam/cards";
import { Memberships } from "@/components/roam/memberships";
import { Footer, Header, StayPhoto, useSearch } from "@/components/roam/shell";
import { cancelLabel, dateLabel, guestLabel, missingOf, money, roomFacts, sellerLines, sellerName, taxLabel } from "@/lib/engine";
import { handOff } from "@/lib/routing";
import { dataOf, isLive, query } from "@/lib/store";
import { cn } from "@/lib/utils";

type Booked = { where: string; number: string; total: number | null };
// Reads a confirmation number and a total out of pasted text. Nothing leaves the page.
function readConfirmation(text: string): { number: string; total: number | null } {
  const t = text.trim();
  const m = /(?:confirmation|booking|reservation|itinerary|reference)\s*(?:number|no\.?|code|id)?\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{4,19})\b/i.exec(t);
  const alone = /^[A-Za-z0-9-]{5,20}$/.test(t) ? t : "";
  const $ = /(?:total|paid|charged|amount)[^$\d]{0,40}\$\s?([\d,]+(?:\.\d{2})?)/i.exec(t) ?? /\$\s?([\d,]+(?:\.\d{2})?)/.exec(t);
  return { number: (m?.[1] ?? alone).toUpperCase(), total: $ ? Math.round(Number($[1].replace(/,/g, ""))) : null };
}

export default function BookPage() {
  const s = useSearch(); const c = s.criteria;
  const [q, setQ] = useState<{ id: string; seller: string | null } | null>(null);
  useEffect(() => { const p = new URLSearchParams(window.location.search); setQ({ id: p.get("id") ?? "", seller: p.get("seller") }); }, []);
  const live = s.ready && isLive(c); const d = dataOf(s);
  const stay = q ? d.stays.find((x) => x.id === q.id) ?? (!live && !q.id ? d.stays[0] : null) : null;
  const searchable = missingOf(c).length === 0;
  const lines = useMemo(() => (stay && searchable ? sellerLines(stay, c, s.failed, d).filter((l) => l.room && l.total !== null) : []), [stay, c, d, s.failed, searchable]);
  const line = lines.find((l) => sellerName(l.offer) === q?.seller || l.offer.seller === q?.seller) ?? lines.find((l) => l.best) ?? lines[0] ?? null;
  const best = lines.find((l) => l.best) ?? null;

  // The return step. It comes forward when the traveller returns to this tab after opening a seller or a card site.
  const [opened, setOpened] = useState<string[]>([]);
  const [back, setBack] = useState(false);
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [paste, setPaste] = useState(""); const [where, setWhere] = useState("");
  const [booked, setBooked] = useState<Booked | null>(null);
  const ret = useRef<HTMLElement>(null);
  const open = (name: string) => setOpened((o) => (o.includes(name) ? o : [...o, name]));
  useEffect(() => {
    if (!opened.length) return;
    const f = () => { if (document.visibilityState === "visible") { setBack(true); ret.current?.scrollIntoView({ block: "center", behavior: "smooth" }); } };
    document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f);
  }, [opened.length]);

  if (!s.ready || !q) return <><Header active="book" /><main className="flex-1" /></>;
  if (!stay)
    return (
      <>
        <Header active="book" />
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 md:px-6">
          <p role="status" className="text-sm text-muted-foreground">{live && searchable && !s.liveErr && (s.pending || s.first || !s.data) ? `${s.stage || "Reading prices"}. A live search takes up to a minute.` : "This stay is not in the current search."}</p>
          <Button asChild variant="outline" className="mt-3 h-11"><Link href={"/results/" + query()}>Go to the results</Link></Button>
        </main>
        <Footer />
      </>
    );
  const site = line ? line.offer.seller : "";
  const full = line ? sellerName(line.offer) : "";
  const trip = [c.place.trim(), c.checkIn, c.checkOut].filter(Boolean).join(" ");
  const href = line?.offer.url ? `/go?u=${encodeURIComponent(line.offer.url)}&stay=${encodeURIComponent(stay.name)}&trip=${encodeURIComponent(trip)}&room=${encodeURIComponent(line.room?.name ?? "")}` : "";
  const places = [...new Set([...opened, full, ...Object.keys(s.seen)].filter(Boolean))];
  const seenAt = where && s.seen[where]?.cash != null ? s.seen[where].cash : null;

  return (
    <>
      <Header active="book" />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-4 md:px-6 md:py-6">
        <Link href={"/stay/" + query({ id: stay.id })} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />{stay.name}</Link>
        <h1 className="mt-1 text-3xl md:text-4xl v2:text-5xl">Book together</h1>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1">
            <section aria-label="Book with the seller" className="rounded-xl border bg-card p-4 md:p-5 v2:rounded-none v3:rounded-[10px]">
              {line ? (
                <>
                  <h2 className="text-lg font-semibold">Book on {site}</h2>
                  {line.offer.via && <p className="mt-1 text-sm text-muted-foreground">{site} passes you to {line.offer.via}, which takes the booking.</p>}
                  {href ? (
                    <Button asChild className="mt-3 h-12 px-6 text-base">
                      <a href={href} target="_blank" rel="noopener" onClick={() => open(full)}>Open {site}<ExternalLink aria-hidden /><span className="sr-only">, opens in a new tab</span></a>
                    </Button>
                  ) : <p className="mt-3 w-fit rounded-md bg-muted px-3 py-2 text-sm">This is the example. It has no seller page to open. Search a place to book.</p>}
                  <p className="mt-3 text-sm text-muted-foreground">{handOff(site).line} You sign in and pay there. Roam never sees your password, codes or card.</p>
                  <p className="mt-1 text-xs text-muted-foreground">Roam may earn a commission from some sellers. It never affects ranking.</p>
                  {lines.length > 1 && (
                    <div className="mt-4 border-t pt-3">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Other sellers for this stay</p>
                      <ul className="mt-1 divide-y">
                        {lines.filter((l) => l !== line).slice(0, 6).map((l) => (
                          <li key={sellerName(l.offer)} className="flex items-center justify-between gap-3 py-2 text-sm">
                            <span className="min-w-0"><span className="font-medium">{sellerName(l.offer)}</span><span className={cn("block text-xs", l.verdict === "fits" ? "text-muted-foreground" : "text-warn")}>{l.note}</span></span>
                            <span className="flex shrink-0 items-center gap-3"><span className="num font-semibold">{money(l.total!)}</span>
                              <Button variant="outline" className="h-10" onClick={() => setQ({ id: stay.id, seller: sellerName(l.offer) })}>Choose</Button></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : <p className="text-sm text-muted-foreground">Add dates and guests in the search to see the seller, room and total here.</p>}
            </section>

            {searchable && <CardCheck stayName={stay.name} cash={best?.total ?? line?.total ?? null} cashSeller={best ? sellerName(best.offer) : full} onOpen={open} />}

            <section ref={ret} aria-label="Did you book" className={cn("rounded-xl border bg-card p-4 transition-shadow md:p-5 v2:rounded-none v3:rounded-[10px]", back && !answer && "ring-2 ring-roam")}>
              <h2 className="text-lg font-semibold">Did you book?</h2>
              {!booked && (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Did you book">
                  <Button variant={answer === "yes" ? "default" : "outline"} aria-pressed={answer === "yes"} className="h-11 px-5" onClick={() => { setAnswer("yes"); setWhere(where || places[0] || ""); }}>Yes, I booked</Button>
                  <Button variant={answer === "no" ? "default" : "outline"} aria-pressed={answer === "no"} className="h-11 px-5" onClick={() => setAnswer("no")}>Not yet</Button>
                </div>
              )}
              {answer === "no" && !booked && <p role="status" className="mt-3 text-sm text-muted-foreground">Kept as deciding. This price was read at {d.readTime}. Roam reads it again when you search.</p>}
              {answer === "yes" && !booked && (
                <form className="mt-4 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); const r = readConfirmation(paste); if (r.number) setBooked({ where, number: r.number, total: r.total ?? seenAt ?? null }); }}>
                  {places.length > 1 && (
                    <div role="group" aria-label="Where you booked" className="flex flex-wrap gap-2">
                      {places.map((p) => <Button key={p} type="button" variant={where === p ? "default" : "outline"} aria-pressed={where === p} className="h-10" onClick={() => setWhere(p)}>{p}</Button>)}
                    </div>
                  )}
                  <div><Label htmlFor="conf" className="text-sm">Paste the confirmation email, or the confirmation number</Label>
                    <Textarea id="conf" value={paste} onChange={(e) => setPaste(e.target.value)} rows={4} className="mt-1.5" /></div>
                  {paste.trim() && !readConfirmation(paste).number && <p role="alert" className="text-sm text-warn">Roam could not find a confirmation number in that text.</p>}
                  <Button type="submit" className="h-11 w-fit px-5" disabled={!readConfirmation(paste).number}>Add confirmation</Button>
                </form>
              )}
              {booked && (
                <div role="status" className="mt-3 rounded-lg border border-roam bg-roam-soft p-4 v2:rounded-none">
                  <p className="text-xs font-semibold uppercase tracking-wide">Booked</p>
                  <p className="mt-1 font-medium">{stay.name}</p>
                  <dl className="mt-2 grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Dates</dt><dd>{dateLabel(c)} · {guestLabel(c)}</dd>
                    <dt className="text-muted-foreground">Booked on</dt><dd>{booked.where || "Not said"}</dd>
                    <dt className="text-muted-foreground">Confirmation</dt><dd className="num">{booked.number}</dd>
                    <dt className="text-muted-foreground">Total</dt><dd className="num">{booked.total != null ? money(booked.total) : "Not in the text"}</dd>
                  </dl>
                  <p className="mt-3 text-xs text-muted-foreground">Read from what you pasted. Check it against the seller&apos;s email. This preview keeps it on this page only.</p>
                  <Button variant="ghost" className="mt-1 h-10 px-2 text-sm" onClick={() => { setBooked(null); setPaste(""); }}>Remove</Button>
                </div>
              )}
            </section>
          </div>

          {/* The Roam panel: always in view beside the steps. Solid surface, no glass over a price. */}
          <aside aria-label="Roam panel" className="order-1 lg:order-2">
            <div className="overflow-hidden rounded-xl border bg-card shadow-card lg:sticky lg:top-20 v2:rounded-none v3:rounded-[10px]">
              <div className="flex gap-3 p-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted v2:rounded-none"><StayPhoto stay={stay} sizes="160px" eager small /></div>
                <div className="min-w-0"><h2 className="text-lg leading-snug">{stay.name}</h2>
                  {searchable && <p className="mt-1 text-sm text-muted-foreground">{dateLabel(c)} · {guestLabel(c)}</p>}</div>
              </div>
              {line ? (
                <dl className="divide-y border-t text-sm">
                  <Item k="Room" v={<>{roomFacts(line.room!)}<span className={cn("block text-xs", line.offer.checked ? "text-good" : "text-warn")}>{line.room!.id === "_" ? "The seller did not name the room" : line.offer.checked ? "Room checked on the seller's page" : "Room not yet checked"}</span></>} />
                  <Item k="Cash total" v={<><b className="num text-base">{money(line.total!)}</b> <span className={cn("text-xs", line.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(line.offer)}</span></>} />
                  {Object.entries(s.seen).filter(([, v]) => v.cash != null || v.points != null).map(([name, v]) => (
                    <Item key={name} k={name} v={<><span className="num">{[v.cash != null ? money(v.cash) : "", v.points != null ? `${v.points.toLocaleString("en-US")} points` : ""].filter(Boolean).join(" or ")}</span><span className="block text-xs text-muted-foreground">Price you saw</span></>} />
                  ))}
                  <Item k="Cancellation" v={cancelLabel(line.offer)} />
                  <Item k="Seller" v={full} />
                  <Item k="Price read" v={<span className="num">{d.readTime}{live ? "" : " · sample data"}</span>} />
                </dl>
              ) : (
                <p className="border-t p-4 text-sm text-muted-foreground">Add dates and guests in the search to see the room, total and seller here.</p>
              )}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
      <Memberships />
    </>
  );
}
function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>;
}
