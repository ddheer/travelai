"use client";
// Book Together: the workspace panel only. No remote browser is connected in this prototype, and the page says so.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, Hand, KeyRound, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Memberships } from "@/components/roam/memberships";
import { Footer, Header, Photo, useBoot } from "@/components/roam/shell";
import { dateLabel, guestLabel, missingOf, money, roomFacts, sellerLines, sellerName, taxLabel } from "@/lib/engine";
import { READ_TIME, STAY } from "@/lib/fixture";
import { query, roam } from "@/lib/store";
import { cn } from "@/lib/utils";

const PAUSES = ["Sign-in", "One-time code", "CAPTCHA", "Payment", "Price change"];
const DETAILS = ["Lead guest name", "Email", "Phone", "Arrival time"];
type Help = "self" | "cards" | "roam";

export default function BookPage() {
  const s = useBoot(); const c = s.criteria;
  const [q, setQ] = useState<{ id: string; seller: string | null } | null>(null);
  useEffect(() => { const p = new URLSearchParams(window.location.search); setQ({ id: p.get("id") ?? "tire", seller: p.get("seller") }); }, []);
  const [help, setHelp] = useState<Help>("self");
  const [card, setCard] = useState("");
  const [fill, setFill] = useState<string[]>([]);
  const stay = q ? STAY[q.id] : null;
  const searchable = missingOf(c).length === 0;
  const line = useMemo(() => {
    if (!stay || !searchable) return null;
    const lines = sellerLines(stay, c, s.failed);
    return lines.find((l) => l.offer.seller === q?.seller && l.room) ?? lines.find((l) => l.best) ?? lines.find((l) => l.room) ?? null;
  }, [stay, c, s.failed, searchable, q]);
  if (!s.ready || !stay) return <><Header active="book" /><main className="flex-1" /></>;
  const seller = line ? sellerName(line.offer) : "the seller";
  const dest = help === "cards" ? (card || "your card or membership site") : seller;
  const notLive = () => toast("Not connected in this prototype. No site was opened and nothing was sent.");

  return (
    <>
      <Header active="book" />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-4 md:px-6 md:py-6">
        <Link href={"/stay/" + query({ id: stay.id })} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />{stay.name}</Link>
        <h1 className="mt-1 text-3xl md:text-4xl v2:text-5xl">Book together</h1>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section aria-label="Booking workspace" className="order-2 min-w-0 lg:order-1">
            <Tabs value={help} onValueChange={(v) => setHelp(v as Help)}>
              <TabsList className="grid !h-auto w-full grid-cols-3 items-stretch">
                <TabsTrigger value="self" className="h-auto min-h-11 whitespace-normal px-2 py-1.5 text-[13px] leading-tight sm:text-sm"><Hand aria-hidden className="hidden sm:block" />I&apos;ll book</TabsTrigger>
                <TabsTrigger value="cards" className="h-auto min-h-11 whitespace-normal px-2 py-1.5 text-[13px] leading-tight sm:text-sm"><KeyRound aria-hidden className="hidden sm:block" />Check card or loyalty</TabsTrigger>
                <TabsTrigger value="roam" className="h-auto min-h-11 whitespace-normal px-2 py-1.5 text-[13px] leading-tight sm:text-sm"><ShieldCheck aria-hidden className="hidden sm:block" />Book for me</TabsTrigger>
              </TabsList>

              {/* The place where the seller's site will sit. It is a labelled frame, not an imitation of a site. */}
              <div className="mt-4 flex min-h-[320px] flex-col rounded-xl border border-dashed v2:rounded-none v3:rounded-[10px] md:min-h-[420px]">
                <div className="flex items-center gap-2 border-b border-dashed px-4 py-2.5 text-sm text-muted-foreground">
                  <MonitorSmartphone className="size-4" aria-hidden /><span className="truncate">Opens here: <b className="font-medium text-foreground">{dest}</b></span>
                </div>
                <div className="flex flex-1 flex-col justify-center gap-4 p-5 md:p-8">
                  <p className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium v2:rounded-none">Not connected in this prototype</p>
                  <TabsContent value="self" className="m-0 flex flex-col gap-4">
                    <h2 className="text-2xl">You book on the seller&apos;s site. Roam keeps the facts in view.</h2>
                    <Steps items={[`${seller} opens inside Roam for this stay, dates and guests.`, "You sign in, fill in and pay on the seller's own site.", "Roam tells you if the total on the site differs from the one it read."]} />
                    <div className="flex flex-wrap gap-2"><Button className="h-11 px-5" onClick={notLive}>Open {line?.offer.seller ?? "the seller"} here</Button></div>
                  </TabsContent>
                  <TabsContent value="cards" className="m-0 flex flex-col gap-4">
                    <h2 className="text-2xl">Same stay, on your card or membership site.</h2>
                    {s.members.length ? (
                      <ToggleGroup type="single" variant="outline" spacing={2} className="flex-wrap" value={card} onValueChange={setCard} aria-label="Which site to check">
                        {s.members.map((m) => <ToggleGroupItem key={m} value={m} className="h-11 px-4">{m}</ToggleGroupItem>)}
                      </ToggleGroup>
                    ) : <Button variant="outline" className="h-11 w-fit px-4" onClick={() => roam.members({ membersOpen: true })}>Choose cards and memberships</Button>}
                    <Steps items={["The site opens inside Roam for the same stay, dates and guests.", "You sign in and apply points there.", "The Roam panel shows the cash total and the points total side by side."]} />
                    <div className="flex flex-wrap gap-2"><Button className="h-11 px-5" disabled={!card} onClick={notLive}>Open {card || "the site"} here</Button></div>
                  </TabsContent>
                  <TabsContent value="roam" className="m-0 flex flex-col gap-4">
                    <h2 className="text-2xl">Roam fills the form. You approve the total and tap Pay.</h2>
                    <Steps items={[`${seller} opens inside Roam.`, "Roam fills only the guest details you approve.", "Roam stops and hands over at each of these:"]} />
                    <ul className="flex flex-wrap gap-2" aria-label="Where Roam always stops">{PAUSES.map((p) => <li key={p} className="rounded-full border px-3 py-1.5 text-sm v2:rounded-none v3:rounded-md">{p}</li>)}</ul>
                    <Dialog>
                      <DialogTrigger asChild><Button className="h-11 w-fit px-5">Choose what Roam may fill</Button></DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle className="font-heading text-2xl">What may Roam fill in?</DialogTitle>
                          <DialogDescription>Only on {seller}, only for this booking. Roam does not keep these.</DialogDescription></DialogHeader>
                        <div className="flex flex-wrap gap-2">
                          {DETAILS.map((d) => <Toggle key={d} variant="outline" pressed={fill.includes(d)} onPressedChange={(p) => setFill(p ? [...fill, d] : fill.filter((x) => x !== d))} className="h-11 px-4">{fill.includes(d) && <Check aria-hidden />}{d}</Toggle>)}
                        </div>
                        <p className="text-sm text-muted-foreground">Never filled by Roam: password, one-time code, card number, points.</p>
                        <DialogFooter>
                          <DialogClose asChild><Button variant="ghost" className="h-11">Cancel</Button></DialogClose>
                          <DialogClose asChild><Button className="h-11 px-5" disabled={!fill.length} onClick={notLive}>Approve and start</Button></DialogClose>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </TabsContent>
                </div>
                <p className="flex items-start gap-2 border-t border-dashed px-4 py-3 text-xs text-muted-foreground">
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  If a site blocks this, or its terms do not allow it, Roam opens it in a new tab and says so. The seller or bank takes the payment, not Roam. Roam may earn a commission from some sellers, and it never affects ranking.
                </p>
              </div>
            </Tabs>
          </section>

          {/* The Roam panel: always visible, whatever opens beside it. */}
          <aside aria-label="Roam panel" className="order-1 lg:order-2">
            <div className="overflow-hidden rounded-xl border bg-card shadow-card lg:sticky lg:top-20 v2:rounded-none v3:rounded-[10px]">
              <div className="flex gap-3 p-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-muted v2:rounded-none"><Photo id={stay.photo} sizes="160px" eager /></div>
                <div className="min-w-0"><h2 className="text-lg leading-snug">{stay.name}</h2>
                  {searchable && <p className="mt-1 text-sm text-muted-foreground">{dateLabel(c)} · {guestLabel(c)}</p>}</div>
              </div>
              {line ? (
                <dl className="divide-y border-t text-sm">
                  <Item k="Room" v={<>{roomFacts(line.room!)}<span className={cn("block text-xs", line.offer.checked ? "text-good" : "text-warn")}>{line.offer.checked ? "Room checked on the seller's page" : "Room not yet checked"}</span></>} />
                  <Item k="Cash total" v={<><b className="num text-base">{money(line.total!)}</b> <span className={cn("text-xs", line.offer.taxIn ? "text-muted-foreground" : "text-warn")}>{taxLabel(line.offer)}</span></>} />
                  <Item k="Points total" v={<span className="text-muted-foreground">{help === "cards" && card ? `Shown after you sign in to ${card}` : "Not checked"}</span>} />
                  <Item k="Cancellation" v={line.offer.free ? "Free cancellation" : "Non-refundable"} />
                  <Item k="Seller" v={seller} />
                  <Item k="Price read" v={<span className="num">{READ_TIME} · fixture</span>} />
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
function Steps({ items }: { items: string[] }) {
  return <ol className="flex flex-col gap-2 text-[15px]">{items.map((t, i) => <li key={t} className="flex gap-3"><span className="num grid size-6 shrink-0 place-items-center rounded-full border text-xs v2:rounded-none">{i + 1}</span><span>{t}</span></li>)}</ol>;
}
function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="grid grid-cols-[7rem_1fr] gap-3 px-4 py-3"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>;
}
