"use client";
import { List, Map as MapIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CriteriaBar } from "@/components/roam/criteria";
import { StayMap } from "@/components/roam/map";
import { Memberships } from "@/components/roam/memberships";
import { Progress, ResultList, mapRows } from "@/components/roam/results";
import { StayCard } from "@/components/roam/stay-card";
import { PlaceWash } from "@/components/roam/room-backdrop";
import { usePlaceScene } from "@/lib/scene";
import { Footer, Header, useSearch, useWide } from "@/components/roam/shell";
import { dataOf } from "@/lib/store";

export default function ResultsPage() {
  const s = useSearch(); const wide = useWide();
  const wash = usePlaceScene(s.criteria.place, s.criteria.checkIn, s.ready);
  const rows = mapRows(s.result, s.show); const has = rows.length > 0; const d = dataOf(s);
  const chosen = rows.find((x) => x.row.stay.id === s.sel) ?? null;
  const map = has
    ? <StayMap rows={rows} anchor={d.anchor} walks={d.walks} className="h-full w-full" />
    : <div className="grid h-full place-items-center bg-muted px-6 text-center text-sm text-muted-foreground">Stays appear here after a search.</div>;
  return (
    <>
      <PlaceWash pick={wash.pick} drawing={wash.drawing} />
      <Header />
      <CriteriaBar />
      <Progress on={s.pending} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 md:px-6">
        {wide === true && (
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,42%)] gap-6 py-6 v2:grid-cols-[minmax(0,1fr)_minmax(0,38%)]">
            <div className="min-w-0"><ResultList /></div>
            <div className="sticky top-[4.5rem] h-[calc(100vh-6rem)] overflow-hidden rounded-xl border v2:rounded-none v3:rounded-[10px]">{map}</div>
          </div>
        )}
        {wide === false && (
          <Tabs defaultValue="list" className="py-4">
            <TabsList className="grid h-12 w-full grid-cols-2">
              <TabsTrigger value="list" className="h-10"><List aria-hidden />List</TabsTrigger>
              <TabsTrigger value="map" className="h-10"><MapIcon aria-hidden />Map</TabsTrigger>
            </TabsList>
            <TabsContent value="list" className="pt-3"><ResultList /></TabsContent>
            <TabsContent value="map" className="pt-3">
              <div className={(chosen ? "h-[44vh]" : "h-[62vh]") + " overflow-hidden rounded-xl border v2:rounded-none"}>{map}</div>
              {chosen ? <div className="mt-3"><StayCard row={chosen.row} kind={chosen.kind} compact /></div>
                : has && <p className="mt-2 text-sm text-muted-foreground">Select a price to see that stay.</p>}
            </TabsContent>
          </Tabs>
        )}
      </main>
      <Footer />
      <Memberships />
    </>
  );
}
