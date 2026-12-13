"use client";
import { List, Map as MapIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CriteriaBar } from "@/components/roam/criteria";
import { StayMap } from "@/components/roam/map";
import { Memberships } from "@/components/roam/memberships";
import { Progress, ResultList, mapRows } from "@/components/roam/results";
import { Footer, Header, useSearch, useWide } from "@/components/roam/shell";
import { dataOf } from "@/lib/store";

export default function ResultsPage() {
  const s = useSearch(); const wide = useWide();
  const rows = mapRows(s.result); const has = rows.length > 0; const d = dataOf(s);
  const map = has
    ? <StayMap rows={rows} anchor={d.anchor} walks={d.walks} className="h-full w-full" />
    : <div className="grid h-full place-items-center bg-muted px-6 text-center text-sm text-muted-foreground">Stays appear here after a search.</div>;
  return (
    <>
      <Header active="results" />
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
              <TabsTrigger value="map" className="h-10" disabled={!has}><MapIcon aria-hidden />Map</TabsTrigger>
            </TabsList>
            <TabsContent value="list" className="pt-3"><ResultList /></TabsContent>
            <TabsContent value="map" className="pt-3"><div className="h-[62vh] overflow-hidden rounded-xl border v2:rounded-none">{map}</div></TabsContent>
          </Tabs>
        )}
      </main>
      <Footer />
      <Memberships />
    </>
  );
}
