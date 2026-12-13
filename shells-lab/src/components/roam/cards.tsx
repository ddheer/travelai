"use client";
// The cards flow. The traveller opens their card or member site in a new tab, signs in there, and brings back the total they saw.
// Roam never signs in, never sees the page, and keeps nothing typed here after the visit.
import { useState } from "react";
import { ChevronDown, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { dateLabel, guestLabel, money } from "@/lib/engine";
import { MEMBERSHIPS } from "@/lib/fixture";
import { PORTALS, handOff } from "@/lib/routing";
import { roam, useRoam } from "@/lib/store";
import { cn } from "@/lib/utils";

const whole = (v: string) => { const n = Number(v.replace(/[$,\s]/g, "")); return v.trim() !== "" && isFinite(n) && n > 0 ? Math.round(n) : null; };

function Amount({ id, label, value, prefix, onChange }: { id: string; label: string; value: number | null; prefix?: string; onChange: (n: number | null) => void }) {
  const [t, setT] = useState(value ? String(value) : "");
  return (
    <div className="min-w-0 flex-1">
      <Label htmlFor={id} className="text-[13px] text-foreground/70">{label}</Label>
      <div className="relative mt-1">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>}
        <Input id={id} inputMode="numeric" autoComplete="off" value={t} className={cn("num h-11", prefix && "pl-7")}
          onChange={(e) => { setT(e.target.value); onChange(whole(e.target.value)); }} />
      </div>
    </div>
  );
}

export function CardCheck({ stayName, cash, cashSeller, onOpen, className, bare }: { stayName: string; cash: number | null; cashSeller: string; onOpen?: (name: string) => void; className?: string; bare?: boolean }) {
  const s = useRoam(); const c = s.criteria;
  const list = s.members.length ? s.members : MEMBERSHIPS;
  const card = list.includes(s.card) ? s.card : "";
  const portal = card ? PORTALS[card] : null;
  const seen = card ? s.seen[card] : undefined;
  const diff = seen?.cash != null && cash != null ? seen.cash - cash : null;
  const cpp = seen?.points && cash != null ? (cash / seen.points) * 100 : null;
  const left = seen?.points && seen.balance != null ? seen.balance - seen.points : null;
  return (
    <section aria-label="Card or member price" className={cn(!bare && "rounded-xl border bg-card p-4 md:p-5 v2:rounded-none v3:rounded-[10px]", className)}>
      <div className="flex items-center justify-between gap-3">
        {bare ? <p className="text-sm text-muted-foreground">Choose one to check its price for this stay.</p> : <h2 className="text-lg font-semibold">Card or member price</h2>}
        <Button variant="ghost" className="h-10 px-3 text-sm text-muted-foreground" onClick={() => roam.members({ membersOpen: true })}>{s.members.length ? "Edit" : "Choose yours"}</Button>
      </div>
      <ToggleGroup type="single" variant="outline" spacing={2} className="mt-2 flex-wrap justify-start" aria-label="Card or membership to check" value={card} onValueChange={(v) => roam.card(v)}>
        {list.map((m) => <ToggleGroupItem key={m} value={m} className="h-11 px-4">{m}</ToggleGroupItem>)}
      </ToggleGroup>

      {card && portal && (
        <div className="mt-4 flex flex-col gap-4 border-t pt-4">
          <div>
            {portal.url ? (
              <Button asChild className="h-11 px-5">
                <a href={portal.url} target="_blank" rel="noopener noreferrer" onClick={() => onOpen?.(card)}>Check {portal.short} price<ExternalLink aria-hidden /><span className="sr-only">, opens in a new tab</span></a>
              </Button>
            ) : <p className="text-sm font-medium">Check the {card} price where you book with it.</p>}
            <p className="mt-2 text-sm text-muted-foreground">{portal.url ? handOff(card).line : "There is no single site for this membership."} Roam never sees your sign-in.</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="text-muted-foreground">Search there for</span><b className="font-medium">{stayName}</b>
              <span className="text-muted-foreground">{[dateLabel(c), guestLabel(c)].filter(Boolean).join(" · ")}</span>
              <Button variant="outline" className="h-9 px-2.5 text-xs" onClick={() => { navigator.clipboard?.writeText(stayName).then(() => toast("Stay name copied."), () => toast("Copy did not work. Select the name instead.")); }}><Copy aria-hidden />Copy name</Button>
            </p>
          </div>

          <fieldset key={card} className="rounded-lg bg-muted/60 p-3 v2:rounded-none">
            <legend className="sr-only">The price you saw on {card}</legend>
            <p className="text-sm font-medium">Price you saw</p>
            <div className="mt-2 flex gap-3">
              <Amount id="seen-cash" label="Cash total, taxes in" prefix="$" value={seen?.cash ?? null} onChange={(n) => roam.seen(card, { cash: n })} />
              {portal.points && <Amount id="seen-points" label="Or points" value={seen?.points ?? null} onChange={(n) => roam.seen(card, { points: n })} />}
            </div>
          </fieldset>

          {(seen?.cash != null || seen?.points != null) && (
            <div role="status" className="overflow-hidden rounded-lg border v2:rounded-none">
              <dl className="divide-y text-sm">
                <div className="grid grid-cols-[1fr_auto] gap-3 px-3 py-2.5"><dt>Cash, lowest room that fits<span className="block text-[13px] text-foreground/70">{cashSeller}</span></dt><dd className="num text-right text-base font-semibold">{cash != null ? money(cash) : "Not read"}</dd></div>
                {seen?.cash != null && (
                  <div className="grid grid-cols-[1fr_auto] gap-3 px-3 py-2.5"><dt>{card}, cash<span className="block text-[13px] text-foreground/70">Price you saw</span></dt>
                    <dd className="num text-right"><span className="text-base font-semibold">{money(seen.cash)}</span>
                      {diff !== null && <span className={cn("block text-xs", diff < 0 ? "text-good" : "text-muted-foreground")}>{diff === 0 ? "Same total" : diff < 0 ? `${money(-diff)} less` : `${money(diff)} more`}</span>}</dd></div>
                )}
                {seen?.points != null && (
                  <div className="grid grid-cols-[1fr_auto] gap-3 px-3 py-2.5"><dt>{card}, points<span className="block text-[13px] text-foreground/70">Price you saw</span></dt>
                    <dd className="num text-right"><span className="text-base font-semibold">{seen.points.toLocaleString("en-US")} points</span>
                      {cpp !== null && <span className="block text-[13px] text-foreground/70">{cpp.toFixed(1)} cents a point against the cash total</span>}</dd></div>
                )}
              </dl>
            </div>
          )}

          {seen?.points != null && (
            <Collapsible>
              <CollapsibleTrigger className="group flex h-11 items-center gap-1.5 text-sm text-muted-foreground">Do I have enough points? Optional<ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden /></CollapsibleTrigger>
              <CollapsibleContent className="pt-1">
                <div className="flex max-w-xs gap-3"><Amount id="seen-balance" label="Your balance" value={seen.balance} onChange={(n) => roam.seen(card, { balance: n })} /></div>
                {left !== null && <p role="status" className={cn("mt-2 text-sm", left >= 0 ? "text-good" : "text-warn")}>{left >= 0 ? `Enough. ${left.toLocaleString("en-US")} points left over.` : `Short by ${(-left).toLocaleString("en-US")} points.`}</p>}
                <p className="mt-1 text-[13px] text-foreground/70">Used for this answer only. Not saved.</p>
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>
      )}
    </section>
  );
}
