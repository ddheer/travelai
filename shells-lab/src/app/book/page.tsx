"use client";
// Booking: the path Roam's routing chose for this seller, the card or member price check, and the return step.
// Nothing on this page books or pays. The path is chosen after the pick; it never changes which stay or seller was picked.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CardCheck } from "@/components/roam/cards";
import { Memberships } from "@/components/roam/memberships";
import { Footer, Header, StayPhoto, useSearch } from "@/components/roam/shell";
import { cancelLabel, dateLabel, guestLabel, linkCarries, missingOf, money, roomFacts, sellerLines, sellerName, taxLabel } from "@/lib/engine";
import { LINKS_NOTE, PATHS, approvedRequest, route, setTracked } from "@/lib/routing";
import { linkStatus } from "@/lib/live";
import { dataOf, isLive, query, roam } from "@/lib/store";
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
  // Which sellers have a tracked link on this server. The labels below follow it.
  // Whether this server issues Roam's click links: null until it answers.
  const [clickOn, setClickOn] = useState<boolean | null>(null);
  useEffect(() => { let on = true; linkStatus().then((t) => { if (!on) return; if (t) setTracked(t.tracked); setClickOn(t ? t.click : false); }); return () => { on = false; }; }, []);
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
  // Consent and the price checkpoint, both for this visit only.
  const [ask, setAsk] = useState(false); const [agreed, setAgreed] = useState<string[]>([]);
  const [base, setBase] = useState<Record<string, number>>({});
  const [saw, setSaw] = useState("");
  const [way, setWay] = useState(1);   // which way to book is open: 1 seller, 2 inside Roam, 3 Muse, 4 membership or card
  const key = line ? sellerName(line.offer) : "";
  useEffect(() => { if (key && line?.total != null && base[key] === undefined) setBase((b) => ({ ...b, [key]: line.total! })); }, [key, line?.total, base]);
  useEffect(() => { setAsk(false); }, [key]);
  const open = (name: string) => setOpened((o) => (o.includes(name) ? o : [...o, name]));
  useEffect(() => {
    if (!opened.length) return;
    const f = () => { if (document.visibilityState === "visible") { setBack(true); ret.current?.scrollIntoView({ block: "center", behavior: "smooth" }); } };
    document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f);
  }, [opened.length]);

  if (!s.ready || !q) return <><Header /><main className="flex-1" /></>;
  if (!stay)
    return (
      <>
        <Header />
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 md:px-6">
          <p role="status" className="text-sm text-muted-foreground">{live && searchable && !s.liveErr && (s.pending || s.first || !s.data) ? `${s.stage || "Reading prices"}. A live search takes up to a minute.` : "This stay is not in the current search."}</p>
          <Button asChild variant="outline" className="mt-3 h-11"><Link href={"/results/" + query()}>Go to the results</Link></Button>
        </main>
        <Footer />
      </>
    );
  const site = line ? line.offer.seller : "";
  const r = line ? route(line.offer.seller, line.offer.via) : null;
  const was = key ? base[key] : undefined;
  const changed = line?.total != null && was !== undefined && was !== line.total;
  const reading = live && (s.pending || s.first || (!!stay && s.quoting.includes(stay.id)));
  const sawN = /^\d{2,6}$/.test(saw.replace(/[$,\s]/g, "")) ? Number(saw.replace(/[$,\s]/g, "")) : null;
  const request = line && r ? approvedRequest({ stay: stay.name, place: c.place.trim(), dates: dateLabel(c), guests: guestLabel(c), room: line.room!.id === "_" ? "the room at this price; the seller did not name it" : roomFacts(line.room!), total: `${money(line.total!)}, ${taxLabel(line.offer)}`, seller: r.seller }) : "";
  const full = line ? sellerName(line.offer) : "";
  // The seller opens through Roam's click link, which the server issued with this price and which ends after two hours.
  // Where this server issues none, the seller's own link opens as it is. The page never builds or sends an address itself.
  const lapsed = !!line?.offer.go && !!line.offer.goUntil && line.offer.goUntil * 1000 < Date.now();
  const own = line && /^https:\/\//i.test(line.offer.url ?? "") ? line.offer.url! : "";
  const href = !line || lapsed ? "" : line.offer.go ? `/go/${line.offer.go}` : clickOn === false ? own : "";
  const places = [...new Set([...opened, full, ...Object.keys(s.seen)].filter(Boolean))];
  const seenAt = where && s.seen[where]?.cash != null ? s.seen[where].cash : null;

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-4 md:px-6 md:py-6">
        <Link href={"/stay/" + query({ id: stay.id })} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />{stay.name}</Link>
        <h1 className="mt-1 text-3xl md:text-4xl">Book this stay</h1>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1">
            <section aria-label="Ways to book" className="rounded-xl border bg-card">
              <h2 className="px-4 pt-4 text-lg font-semibold md:px-5 md:pt-5">How would you like to book?</h2>
              {line && r ? (
                <div className="mt-2 divide-y">
                  <Way n={1} title={`Book on ${r.seller}`} side={<span className="num font-semibold">{money(line.total!)}</span>} open={way === 1} onToggle={() => setWay(way === 1 ? 0 : 1)}>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{r.def.name}</p>
                  {line.offer.via && <p className="mt-1 text-sm text-muted-foreground">{site} passes you to {r.seller}, which takes the booking.</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" role="status">
                    <span><b className="num text-base">{money(line.total!)}</b> <span className="text-muted-foreground">read at {stay.readAt ?? d.readTime}{live ? "" : " · sample data"}</span></span>
                    {live && <Button variant="outline" className="h-10" disabled={!!reading} onClick={() => roam.reread(stay.id)}><RefreshCw aria-hidden className={cn(reading && "animate-spin")} />{reading ? "Reading the price again" : "Read the price again"}</Button>}
                  </div>
                  {line.offer.perRoom && c.rooms > 1 && line.offer.total != null && (
                    <p className="mt-2 text-sm">{r.seller} gives <b className="num">{money(line.offer.total)}</b> for one room. Roam shows it for your {c.rooms} rooms: <b className="num">{money(line.total!)}</b>. Check the total for {c.rooms} rooms on {r.seller} before you pay.</p>
                  )}
                  {changed ? (
                    <div role="alert" className="mt-3 rounded-lg border border-warn/50 bg-card p-3">
                      <p className="font-medium">The price changed: {money(was!)} is now {money(line.total!)}.</p>
                      <p className="mt-1 text-sm text-muted-foreground">Roam stopped here. The pick was made at the earlier price, so check the results before you book.</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button asChild className="h-11 px-5"><Link href={"/results/" + query()}>See the results again</Link></Button>
                        <Button variant="outline" className="h-11 px-5" onClick={() => setBase((x) => ({ ...x, [key]: line.total! }))}>Continue at {money(line.total!)}</Button>
                      </div>
                    </div>
                  ) : !href ? (
                    <p role="status" className="mt-3 w-fit rounded-md bg-muted px-3 py-2 text-sm">{!live ? "This is the example. It has no seller page to open. Search a place to book."
                      : lapsed ? `This price was read more than two hours ago, so its link has ended. Read the price again to open ${r.seller}.`
                      : own && clickOn === null ? "Preparing the link."
                      : `Roam has no link to ${r.seller} for this price. Choose another seller, or search again.`}</p>
                  ) : agreed.includes(key) ? (
                    <Button asChild className="mt-3 h-12 px-6 text-base">
                      <a href={href} target="_blank" rel="noopener" onClick={() => open(full)}>{r.button}<ExternalLink aria-hidden /><span className="sr-only">, opens in a new tab</span></a>
                    </Button>
                  ) : ask ? (
                    <div role="group" aria-label="Before you go" className="mt-3 rounded-lg border bg-muted/50 p-3">
                      <p className="text-sm font-medium">{linkCarries(line.offer, c, stay.type === "rental")}</p>
                      <p className="mt-1 text-sm text-muted-foreground">Nothing else about you leaves Roam. {r.tracked ? "Roam's affiliate reference is added so a booking can be credited to it." : "It carries no reference from Roam."}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button asChild className="h-11 px-5"><a href={href} target="_blank" rel="noopener" onClick={() => { setAgreed((x) => [...x, key]); open(full); }}>Agree and {r.button.charAt(0).toLowerCase() + r.button.slice(1)}<ExternalLink aria-hidden /><span className="sr-only">, opens in a new tab</span></a></Button>
                        <Button variant="ghost" className="h-11" onClick={() => setAsk(false)}>Not now</Button>
                      </div>
                    </div>
                  ) : (
                    <Button className="mt-3 h-12 px-6 text-base" onClick={() => setAsk(true)}>{r.button}<ExternalLink aria-hidden /></Button>
                  )}
                  <p className="mt-3 text-sm text-muted-foreground">Opens in a new tab. {r.line}</p>
                  <p data-links-note className="mt-1 text-sm">{LINKS_NOTE}</p>
                  <p className="mt-1 text-sm text-muted-foreground">You sign in and pay there. Roam never sees or stores your password, codes, card or points.</p>
                  {lines.length > 1 && (
                    <div className="mt-4 border-t pt-3">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Other sellers for this stay</p>
                      <ul className="mt-1 divide-y">
                        {lines.filter((l) => l !== line).slice(0, 6).map((l) => (
                          <li key={sellerName(l.offer)} className="flex items-center justify-between gap-3 py-2 text-sm">
                            <span className="min-w-0"><span className="font-medium">{sellerName(l.offer)}</span><span className="block text-[13px] text-foreground/70">{route(l.offer.seller, l.offer.via).def.name}</span><span className={cn("block text-[13px]", l.verdict === "fits" ? "text-muted-foreground" : "text-warn")}>{l.note}</span></span>
                            <span className="flex shrink-0 items-center gap-3"><span className="num font-semibold">{money(l.total!)}</span>
                              <Button variant="outline" className="h-10" onClick={() => setQ({ id: stay.id, seller: sellerName(l.offer) })}>Choose</Button></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  </Way>
                  <Way n={2} title={PATHS.api.name} side={<span className="text-sm text-muted-foreground">Not open yet</span>} open={way === 2} onToggle={() => setWay(way === 2 ? 0 : 2)}>
                    <p className="text-sm text-muted-foreground">{PATHS.api.what}</p>
                    <p className="mt-1 text-sm">{PATHS.api.status}</p>
                  </Way>
                  <Way n={3} title={PATHS.muse.name} side={<span className="text-sm text-muted-foreground">Not open yet</span>} open={way === 3} onToggle={() => setWay(way === 3 ? 0 : 3)}>
                    <p className="text-sm text-muted-foreground">{PATHS.muse.what}</p>
                    <p className="mt-1 text-sm">{PATHS.muse.status}</p>
                    <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">The request Roam would pass, after you agree</p>
                    <p className="mt-1 rounded-md bg-muted px-3 py-2 text-[13px] leading-relaxed">{request}</p>
                  </Way>
                  <Way n={4} title="Book with your membership or card" side={<span className="text-sm text-muted-foreground">Check your price</span>} open={way === 4} onToggle={() => setWay(way === 4 ? 0 : 4)}>
                    <CardCheck bare stayName={stay.name} cash={best?.total ?? line?.total ?? null} cashSeller={best ? sellerName(best.offer) : full} onOpen={open} />
                    <p data-links-note className="mt-3 text-sm">{LINKS_NOTE}</p>
                  </Way>
                </div>
              ) : searchable && live ? (
                <div role="status" className="px-4 pb-4 pt-2 text-sm md:px-5">
                  <p>{reading ? "Reading the price again." : "No seller Roam asked has a price for this stay for your dates, guests and rooms now."}</p>
                  {!reading && <Button asChild variant="outline" className="mt-3 h-11 px-5"><Link href={"/results/" + query()}>See the results again</Link></Button>}
                </div>
              ) : <p className="px-4 pb-4 pt-2 text-sm text-muted-foreground md:px-5">Add dates and guests in the search to see the seller, room and total here.</p>}
              {line && r && <p className="border-t px-4 py-3 text-[13px] text-foreground/70 md:px-5">Whichever you choose, you sign in and approve the payment yourself. Roam asks before any trip detail is passed on, and it stops if the price changes.</p>}
            </section>


            <section ref={ret} aria-label="Did you book" className={cn("rounded-xl border bg-card p-4 transition-shadow md:p-5", back && !answer && "ring-2 ring-roam")}>
              <h2 className="text-lg font-semibold">Did you book?</h2>
              {!booked && (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Did you book">
                  <Button variant={answer === "yes" ? "default" : "outline"} aria-pressed={answer === "yes"} className="h-11 px-5" onClick={() => { setAnswer("yes"); setWhere(where || places[0] || ""); }}>Yes, I booked</Button>
                  <Button variant={answer === "no" ? "default" : "outline"} aria-pressed={answer === "no"} className="h-11 px-5" onClick={() => setAnswer("no")}>Not yet</Button>
                </div>
              )}
              {opened.length > 0 && !booked && <p className="mt-2 text-[13px] text-foreground/70">Roam recorded that you opened {opened.join(" and ")}: the time, the stay, the room and your dates. Nothing you typed there.</p>}
              {answer === "no" && !booked && <p role="status" className="mt-3 text-sm text-muted-foreground">Kept as deciding. This price was read at {d.readTime}.</p>}
              {answer && !booked && line && (
                <div className="mt-3 max-w-xs">
                  <Label htmlFor="saw" className="text-sm">The total you saw there, in US dollars. Optional</Label>
                  <Input id="saw" inputMode="numeric" autoComplete="off" value={saw} onChange={(e) => setSaw(e.target.value)} className="num mt-1.5 h-11" />
                  {sawN !== null && (
                    <p role="status" className={cn("mt-1.5 text-sm", sawN === line.total ? "text-good" : "text-warn")}>
                      {sawN === line.total ? `The same total Roam read: ${money(line.total!)}.` : `${money(Math.abs(sawN - line.total!))} ${sawN > line.total! ? "more" : "less"} than the ${money(line.total!)} Roam read at ${d.readTime}.${sawN > line.total! && answer === "no" ? " Another seller may now be lower." : ""}`}
                    </p>
                  )}
                  {sawN !== null && sawN > line.total! && answer === "no" && live && <Button variant="outline" className="mt-2 h-10" onClick={() => roam.reread(stay.id)}><RefreshCw aria-hidden />Read the prices again</Button>}
                </div>
              )}
              {answer === "yes" && !booked && (
                <form className="mt-4 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); const r = readConfirmation(paste); if (!r.number) { document.getElementById("conf")?.focus(); return; } if (r.number) setBooked({ where, number: r.number, total: r.total ?? sawN ?? seenAt ?? null }); }}>
                  {places.length > 1 && (
                    <div role="group" aria-label="Where you booked" className="flex flex-wrap gap-2">
                      {places.map((p) => <Button key={p} type="button" variant={where === p ? "default" : "outline"} aria-pressed={where === p} className="h-10" onClick={() => setWhere(p)}>{p}</Button>)}
                    </div>
                  )}
                  <div><Label htmlFor="conf" className="text-sm">Paste the confirmation email, or the confirmation number</Label>
                    <Textarea id="conf" value={paste} onChange={(e) => setPaste(e.target.value)} rows={4} className="mt-1.5" /></div>
                  {paste.trim() && !readConfirmation(paste).number && <p role="alert" className="text-sm text-warn">Roam could not find a confirmation number in that text.</p>}
                  <Button type="submit" className="h-11 w-fit px-5">Add confirmation</Button>
                </form>
              )}
              {booked && (
                <div role="status" className="mt-3 rounded-lg border border-roam bg-roam-soft p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide">Booked</p>
                  <p className="mt-1 font-medium">{stay.name}</p>
                  <dl className="mt-2 grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Dates</dt><dd>{dateLabel(c)} · {guestLabel(c)}</dd>
                    <dt className="text-muted-foreground">Booked on</dt><dd>{booked.where || "Not said"}</dd>
                    <dt className="text-muted-foreground">Confirmation</dt><dd className="num">{booked.number}</dd>
                    <dt className="text-muted-foreground">Total</dt><dd className="num">{booked.total != null ? money(booked.total) : "Not in the text"}</dd>
                  </dl>
                  <p className="mt-3 text-[13px] text-foreground/70">Read from what you pasted. Check it against the seller&apos;s email. This preview keeps it on this page only.</p>
                  <Button variant="ghost" className="mt-1 h-10 px-2 text-sm" onClick={() => { setBooked(null); setPaste(""); }}>Remove</Button>
                </div>
              )}
            </section>
          </div>

          {/* The Roam panel: always in view beside the steps. Solid surface, no glass over a price. */}
          <aside aria-label="Roam panel" className="order-1 lg:order-2">
            <div className="overflow-hidden rounded-xl border bg-card shadow-card lg:sticky lg:top-20">
              <div className="flex gap-3 p-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted"><StayPhoto stay={stay} sizes="160px" eager small /></div>
                <div className="min-w-0"><h2 className="text-lg leading-snug">{stay.name}</h2>
                  {searchable && <p className="mt-1 text-sm text-muted-foreground">{dateLabel(c)} · {guestLabel(c)}</p>}</div>
              </div>
              {line ? (
                <dl className="divide-y border-t text-sm">
                  <Item k="Room" v={<>{roomFacts(line.room!)}<span className={cn("block text-[13px]", line.offer.checked ? "text-good" : "text-warn")}>{line.room!.id === "_" ? "The seller did not name the room" : line.offer.checked ? "Room checked on the seller's page" : "Room not yet checked"}</span></>} />
                  <Item k="Cash total" v={<><b className="num text-base">{money(line.total!)}</b> <span className={cn("text-[13px]", line.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(line.offer)}</span></>} />
                  {Object.entries(s.seen).filter(([, v]) => v.cash != null || v.points != null).map(([name, v]) => (
                    <Item key={name} k={name} v={<><span className="num">{[v.cash != null ? money(v.cash) : "", v.points != null ? `${v.points.toLocaleString("en-US")} points` : ""].filter(Boolean).join(" or ")}</span><span className="block text-[13px] text-foreground/70">Price you saw</span></>} />
                  ))}
                  <Item k="Cancellation" v={cancelLabel(line.offer)} />
                  <Item k="Seller" v={full} />
                  <Item k="Price read" v={<span className="num">{stay.readAt ?? d.readTime}{live ? "" : " · sample data"}</span>} />
                </dl>
              ) : (
                <p className="border-t p-4 text-sm text-muted-foreground">{searchable && live ? "No price to show for this stay now." : "Add dates and guests in the search to see the room, total and seller here."}</p>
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
// One way to book: a numbered row that opens in place. All four sit in one box.
function Way({ n, title, side, open, onToggle, children }: { n: number; title: string; side: React.ReactNode; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={`way-${n}`} onClick={onToggle} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left md:px-5">
        <span className="num grid size-7 shrink-0 place-items-center rounded-full border text-sm font-medium" aria-hidden>{n}</span>
        <span className="min-w-0 flex-1 font-semibold">{title}</span>
        <span className="shrink-0">{side}</span>
        <ChevronDown className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && <div id={`way-${n}`} className="px-4 pb-4 md:px-5 md:pb-5">{children}</div>}
    </div>
  );
}
function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>;
}
