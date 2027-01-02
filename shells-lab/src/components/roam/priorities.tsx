"use client";
import { ArrowDown, ArrowUp, ChevronDown, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { FactorKey, custom, factorLabel, factorsOf, isSoft } from "@/lib/engine";
import { dataOf, roam, useRoam } from "@/lib/store";
import { cn } from "@/lib/utils";

// What matters most: the traveller's own order of their needs and the total price, and which needs are must-haves.
// A change re-orders the stays already read. No seller is asked again.
export function Priorities({ open }: { open?: boolean }) {
  const s = useRoam(); const c = s.criteria; const anchor = dataOf(s).anchor?.name;
  const order = factorsOf(c);
  if (order.length < 2 && !c.more.length) return null;
  const name = (k: FactorKey) => factorLabel(c, k, anchor);
  const move = (i: number, by: number) => {
    const next = [...order]; const j = i + by; if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    roam.set({ rank: next }, { label: `${name(order[i])} moved ${by < 0 ? "up" : "down"}.` });
  };
  const soften = (k: FactorKey, soft: boolean) => {
    const cur = (c.soft ?? []).filter((x) => x !== k);
    roam.set({ rank: order, soft: soft ? [...cur, k] : cur }, { label: `${name(k)} is now ${soft ? "nice to have" : "a must-have"}.` });
  };
  const mine = custom(c);
  return (
    <Collapsible defaultOpen={open} data-priorities className="rounded-xl border bg-card">
      <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm">
        <span className="min-w-0">
          <span className="font-medium">What matters most</span>
          <span className="text-muted-foreground"> · {mine ? "your order" : "Roam's order"} · {order.map((k, i) => `${i + 1} ${name(k)}`).join(", ")}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 font-medium">Change<ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden /></span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ol className="divide-y border-t">
          {order.map((k, i) => (
            <li key={k} data-factor={k} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
              <span className="num w-5 shrink-0 text-sm text-muted-foreground">{i + 1}</span>
              <span className="min-w-0 flex-1 font-medium">{name(k)}</span>
              {k === "price" ? <span className="order-last basis-full pl-8 text-sm text-muted-foreground sm:order-none sm:basis-auto sm:pl-0">Lower is better</span> : (
                <span role="group" aria-label={`${name(k)}: how much it matters`} className="order-last ml-8 flex overflow-hidden rounded-md border text-sm sm:order-none sm:ml-0">
                  {[false, true].map((soft) => (
                    <button key={String(soft)} type="button" aria-pressed={isSoft(c, k) === soft} onClick={() => isSoft(c, k) !== soft && soften(k, soft)}
                      className={cn("h-11 px-3", soft && "border-l", isSoft(c, k) === soft ? "bg-foreground/15 font-semibold" : "text-foreground/70 hover:bg-muted")}>{soft ? "Nice to have" : "Must have"}</button>
                  ))}
                </span>
              )}
              <span className="flex shrink-0">
                <Button variant="ghost" size="icon" className="size-11" disabled={i === 0} aria-label={`Move ${name(k)} up`} onClick={() => move(i, -1)}><ArrowUp aria-hidden /></Button>
                <Button variant="ghost" size="icon" className="size-11" disabled={i === order.length - 1} aria-label={`Move ${name(k)} down`} onClick={() => move(i, 1)}><ArrowDown aria-hidden /></Button>
              </span>
            </li>
          ))}
          {c.more.map((m) => (
            <li key={m} className="flex items-start gap-3 px-4 py-2.5 text-sm">
              <CircleHelp className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span><span className="font-medium">{m}</span><span className="text-muted-foreground"> · Roam cannot check this yet, so it does not change the order. It stays on every stay for you to check.</span></span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-4 py-3">
          <p className="min-w-0 flex-1 basis-64 text-[13px] text-foreground/75">Roam never picks a stay that misses a must-have. After that, it compares stays from the top of this list down. A need placed below Total price only decides between stays at the same total.</p>
          {mine && <Button variant="outline" className="h-10" onClick={() => roam.set({ rank: undefined, soft: undefined }, { label: "Roam's order restored." })}>Use Roam's order</Button>}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
