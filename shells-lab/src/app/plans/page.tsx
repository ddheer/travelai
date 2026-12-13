"use client";
// Start with your plans: the traveller writes what they know, Roam reads it once, and offers what it found as a suggestion.
// Nothing fills a field until the traveller presses Use. The text is not stored.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Memberships } from "@/components/roam/memberships";
import { Footer, Header, useBoot } from "@/components/roam/shell";
import { Criteria, WANT_LABEL, WHO_LABEL, Want, Who, budgetText, dateLabel, guestLabel, tidy } from "@/lib/engine";
import { hasPass, readPlans, setPass } from "@/lib/live";
import { query, roam } from "@/lib/store";

type Found = { c: Criteria; rows: [string, string][]; open: string[] };
const day = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const num = (v: unknown, max: number) => { const n = Math.round(Number(v)); return isFinite(n) && n > 0 ? Math.min(max, n) : 0; };
const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()).map((x) => x.trim().slice(0, 80)) : []);
function found(j: Record<string, unknown>): Found {
  const today = new Date().toISOString().slice(0, 10);
  let checkIn = day(j.check_in); let checkOut = day(j.check_out);
  if (checkIn && checkIn < today) { checkIn = null; checkOut = null; }
  if (!checkIn || !checkOut || checkOut <= checkIn) checkOut = checkIn && checkOut && checkOut > checkIn ? checkOut : null;
  const c = tidy({
    place: typeof j.place === "string" ? j.place.trim().slice(0, 80) : "", checkIn, checkOut: checkIn ? checkOut : null,
    adults: num(j.adults, 8), children: num(j.children, 6), rooms: num(j.rooms, 4) || 1,
    near: typeof j.walk_to === "string" ? j.walk_to.trim().slice(0, 80) : "", walk: [10, 15, 20, 30, 45].includes(Number(j.walk_minutes)) ? Number(j.walk_minutes) : null,
    budget: num(j.budget_usd, 999999) || null, budgetPer: j.budget_per === "night" ? "night" : "total",
    want: strs(j.wants).filter((w): w is Want => w in WANT_LABEL), more: strs(j.more).slice(0, 5), who: strs(j.who) as Who[],
  });
  const rows: [string, string][] = []; const open: string[] = [];
  if (c.place) rows.push(["Place", c.place]); else open.push("the place");
  if (c.checkIn && c.checkOut) rows.push(["Dates", dateLabel(c)]); else if (c.checkIn) { rows.push(["Check-in", dateLabel({ ...c, checkOut: null })]); open.push("the check-out date"); } else open.push("the dates");
  if (c.adults) rows.push(["Travellers", guestLabel(c)]); else open.push("how many adults");
  if (c.who.length) rows.push(["Who is travelling", c.who.map((w) => WHO_LABEL[w]).join(", ")]);
  if (c.near) rows.push(["Walk to", c.near + (c.walk ? `, within ${c.walk} minutes` : "")]);
  if (c.budget) rows.push(["Budget", budgetText(c)]);
  if (c.want.length) rows.push(["What matters", c.want.map((w) => WANT_LABEL[w]).join(", ")]);
  if (c.more.length) rows.push(["In your words", c.more.join(" · ")]);
  return { c, rows, open };
}
const SAY: Record<string, string> = {
  claude_not_set: "Reading plans is not switched on for this preview. Fill the search yourself.",
  refused: "Roam could not read that text. Fill the search yourself.",
  timeout: "Reading took too long. Try again, or fill the search yourself.",
  rate_limited: "Too many requests just now. Try again in a minute.",
  network: "The connection dropped. Try again.",
};

export default function Plans() {
  const s = useBoot(); const router = useRouter();
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Found | null>(null); const [err, setErr] = useState(""); const [needPass, setNeedPass] = useState(false); const [p, setP] = useState("");
  const read = async () => {
    const t = text.trim(); setErr(""); setRes(null);
    if (t.length < 12) { setErr("Write a little more: a place, rough dates, who is going."); document.getElementById("plans")?.focus(); return; }
    if (!hasPass()) { setNeedPass(true); return; }
    setBusy(true);
    try { const f = found(await readPlans(t)); if (!f.rows.length) setErr("Roam found no place, dates or travellers in that text. Add them, or fill the search yourself."); else setRes(f); }
    catch (e) { const code = (e as { code?: string })?.code ?? ""; if (code === "passcode") setNeedPass(true); else setErr(SAY[code] ?? "Roam could not read the plans this time. Try again, or fill the search yourself."); }
    setBusy(false);
  };
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-4 md:py-8">
        <Link href={"/" + query()} className="inline-flex h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />Search</Link>
        <h1 className="mt-1 text-3xl md:text-4xl">Start with your plans</h1>
        <p className="mt-2 text-muted-foreground">Write what you know so far, or paste a message or an itinerary. Roam reads it once and suggests a search. Undecided parts stay empty.</p>
        <Label htmlFor="plans" className="sr-only">Your plans</Label>
        <Textarea id="plans" rows={7} maxLength={6000} value={text} onChange={(e) => setText(e.target.value)} placeholder="For example: four nights in Lisbon in early March, two of us, near Rossio, a queen bed and free cancellation, about $900." className="mt-4 text-base" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button className="h-12 px-6" onClick={read} aria-busy={busy}>{busy && <Loader2 className="animate-spin" aria-hidden />}{busy ? "Reading your plans" : "Read my plans"}</Button>
          <p className="text-xs text-muted-foreground">Read once to find the place, dates and travellers. Not stored.</p>
        </div>
        {needPass && (
          <form className="mt-4 rounded-xl border p-4" onSubmit={(e) => { e.preventDefault(); if (!p.trim()) { document.getElementById("plans-pass")?.focus(); return; } setPass(p); setNeedPass(false); setP(""); read(); }}>
            <Label htmlFor="plans-pass" className="font-medium">Passcode needed</Label>
            <p className="mt-1 text-sm text-muted-foreground">This preview is for invited travellers. The passcode is kept for this visit only.</p>
            <div className="mt-3 flex max-w-sm gap-2"><Input id="plans-pass" type="password" autoComplete="off" value={p} onChange={(e) => setP(e.target.value)} className="h-11" /><Button type="submit" className="h-11 px-5">Continue</Button></div>
          </form>
        )}
        {err && <p role="alert" className="mt-4 rounded-lg border px-4 py-3 text-sm">{err}</p>}
        {res && (
          <section aria-label="Suggested search" className="mt-5 rounded-xl border border-dashed bg-card p-4 md:p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Suggested search, from your plans</p>
            <dl className="mt-2 divide-y text-sm">{res.rows.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 py-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
            {res.open.length > 0 && <p className="mt-2 text-sm text-muted-foreground">Not in your plans: {res.open.join(", ")}. {res.open.length === 1 ? "It stays" : "They stay"} empty for you to decide.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button className="h-11 px-5" onClick={() => { roam.silence(true); roam.search(res.c, "", false, true); router.push("/" + query()); }}>Use</Button>
              <Button variant="ghost" className="h-11" onClick={() => setRes(null)}>Dismiss</Button>
            </div>
          </section>
        )}
        {!s.ready && <span className="sr-only">Loading</span>}
      </main>
      <Footer />
      <Memberships />
    </>
  );
}
