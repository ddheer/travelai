"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PHOTOS, IMG, Stay } from "@/lib/fixture";
import { isLive, query, roam, useRoam } from "@/lib/store";
import { cn } from "@/lib/utils";

export function useBoot() { useEffect(() => { roam.init(); }, []); return useRoam(); }
// For pages that show prices: asks the sellers when the search in the address has not been read yet.
export function useSearch() { const s = useBoot(); useEffect(() => { if (s.ready) roam.ensure(); }, [s.ready]); return s; }

export function Header({ active, glass }: { active: "stays" | "results" | "workspace" | "stay" | "book"; glass?: boolean }) {
  const s = useRoam();
  const nav: [string, string, boolean][] = [["Stays", "/stays/", active !== "workspace"], ["Start with your plans", "/workspace/", active === "workspace"]];
  return (
    <header className={cn("sticky top-0 z-30 border-b", glass ? "glass-bar" : "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85")}>
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-2 px-4 md:px-6">
        <Link href={"/stays/" + query()} className="font-heading flex h-11 items-center text-xl leading-none tracking-tight v2:text-2xl" aria-label="Roam Stays, home">
          <span>Roam</span><span className="ml-[0.28em] text-roam v3:ml-1 v3:bg-roam v3:px-1 v3:text-foreground v4:ml-[0.28em] v4:bg-transparent v4:px-0 v4:text-roam">Stays</span>
        </Link>
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {nav.map(([t, h, on]) => (
            <Link key={h} href={h + query()} aria-current={on ? "page" : undefined}
              className={cn("rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground", on && "font-medium text-foreground")}>{t}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href={(active === "workspace" ? "/stays/" : "/workspace/") + query()} className="rounded-md px-2 py-3 text-sm text-muted-foreground md:hidden">
            {active === "workspace" ? "Stays" : "Your plans"}
          </Link>
          <Button variant="ghost" className="h-11 px-3" onClick={() => roam.members({ membersOpen: true })}>
            <CreditCard aria-hidden /> <span className="hidden sm:inline">Cards and memberships</span><span className="sm:hidden">Cards</span>
            {s.members.length > 0 && <span className="num ml-1 rounded-full bg-foreground px-1.5 text-xs text-background">{s.members.length}</span>}
          </Button>
        </div>
      </div>
    </header>
  );
}

const ABOUT: [string, string][] = [
  ["You say what matters", "A place, dates, who is travelling, and what the room must have."],
  ["Roam checks the rooms", "Prices are read from several sellers. Rooms are compared by the whole-stay total."],
  ["You book with the seller", "One pick, with the trade-offs beside it. You pay on the seller's own page."],
];
const PRIVACY: [string, string][] = [
  ["Passwords and cards", "Never asked for, seen or stored."],
  ["Booking and payment", "On the seller's own page. Roam takes no payment."],
  ["Seller photos", "Linked from the seller's own page. Roam does not copy them."],
  ["This preview", "Writes nothing to your browser. The search lives in the page address."],
];
function Info({ label, title, rows, note }: { label: string; title: string; rows: [string, string][]; note?: string }) {
  return (
    <Dialog>
      <DialogTrigger className="py-3 hover:text-foreground">{label}</DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-heading text-2xl">{title}</DialogTitle><DialogDescription className="sr-only">{title}</DialogDescription></DialogHeader>
        <dl className="flex flex-col gap-3 text-sm">{rows.map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="text-muted-foreground">{v}</dd></div>)}</dl>
        {note && <p className="border-t pt-3 text-sm text-muted-foreground">{note}</p>}
      </DialogContent>
    </Dialog>
  );
}
export function FooterLinks() {
  return (
    <>
      <Info label="What we do" title="What we do" rows={ABOUT} note="Roam may earn a commission from some sellers. It never affects ranking." />
      <Info label="Privacy" title="Privacy" rows={PRIVACY} />
      <span>© 2026 Roam Stays</span>
    </>
  );
}
export function Footer() {
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3 text-sm text-muted-foreground md:px-6">
        <FooterLinks />
        <FooterNote />
      </div>
    </footer>
  );
}

// One line saying what the prices on this page are. Nothing else sits in the footer.
function FooterNote() {
  const s = useRoam();
  const live = s.ready && isLive();
  return (
    <span className="text-xs md:ml-auto">
      {live ? "Preview. Prices are read live from the sellers." : "Preview. This is the example: its prices, ratings, rooms and recommendation are sample data."}{" "}
      <Link className="underline underline-offset-2" href={"/credits/" + query()}>Image credits</Link>
    </span>
  );
}

// A stay's picture: a licensed photograph from the library, or the seller's own photo, linked. No picture is ever invented.
export function StayPhoto({ stay, sizes, className, eager, small }: { stay: Stay; sizes: string; className?: string; eager?: boolean; small?: boolean }) {
  const [bad, setBad] = useState(false);
  if (stay.photo) return <Photo id={stay.photo} sizes={sizes} className={className} eager={eager} />;
  if (stay.image && !bad)
    return (
      <>
        <img src={stay.image} alt="" referrerPolicy="no-referrer" loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setBad(true)} className={cn("h-full w-full object-cover", className)} />
        {small ? <span className="sr-only">Seller photo</span> : <span className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white">Seller photo</span>}
      </>
    );
  return <span className="grid h-full w-full place-items-center px-3 text-center text-xs text-muted-foreground">{small ? "No photo" : "No photo from the seller"}</span>;
}

export function Photo({ id, sizes, className, eager }: { id: string; sizes: string; className?: string; eager?: boolean }) {
  const p = PHOTOS[id];
  return (
    <img src={`${IMG}${p.f}-640.jpg`} srcSet={`${IMG}${p.f}-640.jpg 640w, ${IMG}${p.f}-1280.jpg 1280w`} sizes={sizes} alt={p.alt}
      loading={eager ? "eager" : "lazy"} decoding="async" style={{ objectPosition: p.pos }} className={cn("h-full w-full object-cover", className)} />
  );
}

// True on a wide screen, false on a phone, null before the page has mounted. Only one layout is mounted at a time.
export function useWide() {
  const [wide, setWide] = useState<boolean | null>(null);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 768px)"); const f = () => setWide(m.matches);
    f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f);
  }, []);
  return wide;
}
