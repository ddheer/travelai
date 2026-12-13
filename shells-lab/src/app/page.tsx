"use client";
// Stays entry: the room behind, one glass search card in front. Every field starts empty.
// Glass is used here only. Results, the stay page and booking keep solid surfaces.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchFields } from "@/components/roam/criteria";
import { Memberships } from "@/components/roam/memberships";
import { RoomBackdrop } from "@/components/roam/room-backdrop";
import { FooterLinks, Header, useBoot } from "@/components/roam/shell";
import { dateLabel, guestLabel, missingOf, precheck, tidy } from "@/lib/engine";
import { EXAMPLE } from "@/lib/fixture";
import { usePlaceScene } from "@/lib/scene";
import { isLive, query, roam } from "@/lib/store";

function Resume() {
  const c = tidy({ ...EXAMPLE, want: [...EXAMPLE.want] });
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-black/25 bg-white/60 p-3">
      <div className="min-w-0 flex-1 basis-full sm:basis-0">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Saved trip</p>
        <p className="mt-0.5 text-sm font-medium">{c.place} · {dateLabel(c)} · {guestLabel(c)}</p>
      </div>
      <Button className="h-11 px-5" onClick={() => roam.resume()}>Resume</Button>
      <Button variant="ghost" className="h-11" onClick={() => roam.dismissResume()}>Dismiss</Button>
    </div>
  );
}
const FOCUS: Record<string, string> = { "a place": "f-place", dates: "f-in", adults: "f-adults-more" };

export default function Stays() {
  const s = useBoot(); const c = s.criteria; const router = useRouter();
  // The room follows the place a moment after typing stops, so it does not change on every key.
  const [place, setPlace] = useState("");
  useEffect(() => { const t = setTimeout(() => setPlace(c.place), 280); return () => clearTimeout(t); }, [c.place]);
  useEffect(() => {
    roam.silence(true); document.documentElement.dataset.glass = "on";
    return () => { roam.silence(false); delete document.documentElement.dataset.glass; };
  }, []);
  // An image is asked for once the place is settled: chosen from the list (a full name has a comma), or typed and then left for the next field.
  const [inPlace, setInPlace] = useState(false);
  useEffect(() => {
    const at = () => setInPlace(document.activeElement?.id === "f-place");
    const out = () => setTimeout(at, 0);
    document.addEventListener("focusin", at); document.addEventListener("focusout", out);
    return () => { document.removeEventListener("focusin", at); document.removeEventListener("focusout", out); };
  }, []);
  const { pick, drawing } = usePlaceScene(place, c.checkIn, s.ready, !inPlace || place.includes(","));
  const [say, setSay] = useState("");
  useEffect(() => { setSay(""); }, [c]);
  const go = () => {
    const missing = missingOf(c);
    if (missing.length) {
      const m = missing.map((x) => (x === "adults" ? "at least one adult" : x));
      setSay(`Add ${m.length > 1 ? m.slice(0, -1).join(", ") + " and " + m[m.length - 1] : m[0]} to see stays.`);
      const first = missing[0]; const id = c.datesOpen || first !== "dates" ? FOCUS[first] : c.checkIn ? "f-out" : "f-in";
      document.getElementById(id)?.focus(); return;
    }
    const pre = precheck(c, isLive(c));
    if (pre.state !== "go") { setSay(pre.reason ?? "This search cannot run yet."); document.getElementById("f-in")?.focus(); return; }
    router.push("/results/" + query());
  };

  return (
    <div className="relative flex min-h-svh flex-col">
      <RoomBackdrop pick={pick} drawing={drawing} />
      <Header glass />
      <main className="relative z-10 flex flex-1 flex-col px-3 pb-3 pt-[30svh] md:justify-center md:px-6 md:py-8">
        <div className="mx-auto w-full max-w-[1440px]">
          <section aria-labelledby="stays-h" className="glass w-full rounded-2xl p-3 md:w-[44rem] md:p-5">
            <h1 id="stays-h" className="mb-3 text-2xl md:text-[1.75rem]">Where to?</h1>
            {s.resume === "offer" && <Resume />}
            <SearchFields entry />
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
              <Button className="h-12 px-6" onClick={go} aria-describedby={say ? "stays-need" : undefined}>See stays <ArrowRight aria-hidden /></Button>
              {say && <p id="stays-need" role="alert" className="min-w-0 flex-1 basis-48 text-sm font-medium">{say}</p>}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm text-foreground/70">
              <Link href={"/plans/" + query()} className="inline-flex h-11 items-center underline underline-offset-2 hover:text-foreground">Start with your plans</Link>
              {!s.example && s.ready && (
                <button type="button" onClick={() => roam.loadExample()} className="ml-auto h-11 rounded px-1 underline underline-offset-2 hover:text-foreground">Load example</button>
              )}
            </div>
          </section>
        </div>
      </main>
      <footer className="relative z-10 border-t bg-background">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 px-4 text-sm text-muted-foreground md:px-6"><FooterLinks /></div>
      </footer>
      <Memberships />
    </div>
  );
}
