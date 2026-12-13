"use client";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StayMap } from "@/components/roam/map";
import { Memberships } from "@/components/roam/memberships";
import { Progress, ResultList, ResumeCard, mapRows } from "@/components/roam/results";
import { FooterLinks, Header, useSearch, useWide } from "@/components/roam/shell";
import { RoamThread } from "@/components/roam/thread";
import { WANT_LABEL, WHO_LABEL, dateLabel, guestLabel, money } from "@/lib/engine";
import { ANCHORS } from "@/lib/fixture";
import { dataOf, query, roam, useRoam } from "@/lib/store";
import Link from "next/link";

function Using() {
  const { criteria: c, circle } = useRoam();
  const plain = [c.place.trim(), dateLabel(c), guestLabel(c), c.who ? WHO_LABEL[c.who] : "", c.anchor || c.near.trim() ? `Walk to ${c.anchor ? ANCHORS[c.anchor].name : c.near.trim()}${c.walk ? `, ${c.walk} min` : ""}` : "", c.budget ? `Budget ${money(c.budget)}` : ""].filter(Boolean);
  if (!plain.length && !c.want.length) return <p className="text-sm text-muted-foreground">Roam is using nothing yet.</p>;
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="What Roam is using">
      <span className="mr-1 text-xs uppercase tracking-wide text-muted-foreground">Roam is using</span>
      {plain.map((t) => <Badge key={t} variant="secondary" className="h-7 px-2.5 text-[13px] font-normal">{t}</Badge>)}
      {c.want.map((w) => (
        <Badge key={w} variant="outline" className="h-7 gap-1 pl-2.5 pr-1 text-[13px] font-normal">{WANT_LABEL[w]}
          <button type="button" aria-label={`Remove ${WANT_LABEL[w]}`} onClick={() => roam.toggleWant(w)} className="relative grid size-5 place-items-center rounded-full hover:bg-muted after:absolute after:-inset-3"><X className="size-3" /></button>
        </Badge>
      ))}
      {circle === "use" && <Badge variant="outline" className="h-7 px-2.5 text-[13px] font-normal">Circle: Anika</Badge>}
    </div>
  );
}

function Board() {
  const s = useRoam(); const rows = mapRows(s.result); const d = dataOf(s);
  return (
    <div className="flex flex-col gap-4">
      <Using />
      {s.example && s.resume === "offer" && <ResumeCard />}
      {rows.length > 0 && <div className="h-56 overflow-hidden rounded-xl border md:h-64 v2:rounded-none v3:rounded-[10px]"><StayMap rows={rows} anchor={d.anchor} walks={d.walks} className="h-full w-full" /></div>}
      {(s.first || (s.result && s.result.state !== "need")) && <ResultList compact />}
      {rows.length > 0 && <p className="text-sm"><Link className="underline underline-offset-4" href={"/results/" + query()}>Open these in the full results view</Link></p>}
    </div>
  );
}

export default function WorkspacePage() {
  const s = useSearch(); const wide = useWide();
  const n = mapRows(s.result).length;
  return (
    <div className="flex h-dvh flex-col">
      <Header active="workspace" />
      <Progress on={s.pending} />
      {wide === true && (
        <main className="mx-auto grid min-h-0 w-full max-w-[1440px] flex-1 grid-cols-[minmax(360px,40%)_1fr]">
          <section aria-label="Conversation" className="min-h-0 border-r">{s.ready && <RoamThread />}</section>
          <section aria-label="Stays" className="min-h-0 overflow-y-auto p-6"><Board /></section>
        </main>
      )}
      {wide === false && (
        <Tabs defaultValue="chat" className="flex min-h-0 flex-1 flex-col gap-0">
          <TabsList className="mx-4 mt-3 grid h-11 grid-cols-2">
            <TabsTrigger value="chat" className="h-9">Conversation</TabsTrigger>
            <TabsTrigger value="stays" className="num h-9">Stays{n ? ` (${n})` : ""}</TabsTrigger>
          </TabsList>
          <TabsContent value="chat" forceMount className="min-h-0 flex-1 data-[state=inactive]:hidden">{s.ready && <RoamThread />}</TabsContent>
          <TabsContent value="stays" className="min-h-0 flex-1 overflow-y-auto p-4"><Board /></TabsContent>
        </Tabs>
      )}
      <div className="flex flex-wrap items-center justify-center gap-x-4 border-t px-4 text-xs text-muted-foreground md:px-6">
        <FooterLinks /><span>Preview. This page answers from the Amsterdam example only.</span><Link className="underline underline-offset-2" href={"/credits/" + query()}>Photo credits</Link>
      </div>
      <Memberships />
    </div>
  );
}
