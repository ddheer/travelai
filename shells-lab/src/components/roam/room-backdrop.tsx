"use client";
// The room behind the Stays entry. The neutral room is always there, dull and soft. A recognised place fades its illustration in, sharp and in colour.
// A place image is loaded only after the place is recognised, and it is shown only once it has loaded.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { NEUTRAL, Pick, srcSet } from "@/lib/place-images";

const DULL = "blur(5px) saturate(0.4) brightness(1.02)";
const SHARP = "blur(0px) saturate(1) brightness(1)";

export function useStill() {
  const os = useReducedMotion();
  const [forced, setForced] = useState(false);
  useEffect(() => { setForced(new URLSearchParams(window.location.search).get("motion") === "reduce"); }, []);
  return !!os || forced;
}

export const drawingNote = (name: string) => `Drawing your room in ${name} · about half a minute`;

export function RoomBackdrop({ pick, drawing = null }: { pick: Pick | null; drawing?: string | null }) {
  const still = useStill();
  const [shown, setShown] = useState<Pick | null>(null);
  const want = pick?.image.id ?? null;

  useEffect(() => {
    if (!pick) { setShown(null); return; }
    let live = true;
    const im = new Image(); im.sizes = "100vw"; im.srcset = srcSet(pick.image); im.src = pick.image.files[1280];
    const done = () => { if (live) setShown(pick); };
    const fail = () => { if (live) setShown(null); };            // an image that does not load leaves the neutral room
    if (im.decode) im.decode().then(done, fail); else { im.onload = done; im.onerror = fail; }
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);

  const t = still ? { duration: 0 } : { duration: 0.9, ease: [0.2, 0.7, 0.2, 1] as const };
  return (
    <figure data-room={shown ? shown.image.id : "room"} data-still={still ? "yes" : "no"}
      className="pointer-events-none fixed inset-x-0 top-0 z-0 m-0 h-[58svh] overflow-hidden bg-[#E9E2D6] md:h-full">
      <img src={NEUTRAL.files[1280]} srcSet={srcSet(NEUTRAL)} sizes="100vw" alt="" fetchPriority="high" decoding="sync"
        style={{ filter: DULL }} className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-[50%_40%]" />
      <AnimatePresence>
        {shown && (
          <motion.img key={shown.image.id} src={shown.image.files[1280]} srcSet={srcSet(shown.image)} sizes="100vw" alt={shown.image.alt} decoding="async"
            initial={{ opacity: 0, filter: DULL }} animate={{ opacity: 1, filter: SHARP }} exit={{ opacity: 0, filter: DULL }} transition={t}
            className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
        )}
      </AnimatePresence>
      {/* A soft fade into the page on a phone, where the room fills the top of the screen only. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background md:hidden" />
      {drawing && !shown && (
        <p role="status" data-drawing className="absolute left-3 top-[4.25rem] flex items-center gap-2 rounded bg-black/60 px-2 py-1 text-[11px] font-medium leading-none tracking-wide text-white md:left-auto md:right-4 md:top-[4.5rem]">
          <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-white" />{drawingNote(drawing)}
        </p>
      )}
      <AnimatePresence>
        {shown && (
          <motion.figcaption key={shown.caption} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={t}
            className="absolute left-3 top-[4.25rem] rounded bg-black/60 px-2 py-1 text-[11px] font-medium leading-none tracking-wide text-white md:left-auto md:right-4 md:top-[4.5rem]">
            {shown.caption}
          </motion.figcaption>
        )}
      </AnimatePresence>
    </figure>
  );
}

// The same place and season carried behind the results and the stay page, far quieter: blurred, washed with the page colour, and
// never under a price, because every card keeps its solid surface. No image for the place means no wash, only the plain page.
export function PlaceWash({ pick, drawing = null }: { pick: Pick | null; drawing?: string | null }) {
  const still = useStill();
  const [shown, setShown] = useState<Pick | null>(null);
  const want = pick?.image.id ?? null;
  useEffect(() => {
    if (!pick) { setShown(null); return; }
    let live = true;
    const im = new Image(); im.src = pick.image.files[960];
    const done = () => { if (live) setShown(pick); }; const fail = () => { if (live) setShown(null); };
    if (im.decode) im.decode().then(done, fail); else { im.onload = done; im.onerror = fail; }
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [want]);
  return (
    <AnimatePresence>
      {drawing && !shown && <motion.p key="draw" role="status" data-drawing initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="pointer-events-none fixed right-4 top-0 z-40 hidden h-14 items-center gap-2 text-xs text-muted-foreground md:right-6 md:flex"><span aria-hidden className="size-1.5 animate-pulse rounded-full bg-muted-foreground" />{drawingNote(drawing)}</motion.p>}
      {/* The caption sits in the header's free corner, above the page, so no card can cover it. */}
      {shown && <motion.p key="cap" data-wash-caption initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="pointer-events-none fixed right-4 top-0 z-40 hidden h-14 items-center text-xs text-muted-foreground md:right-6 md:flex">{shown.caption}</motion.p>}
      {shown && (
        <motion.figure key={shown.image.id} data-wash={shown.image.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={still ? { duration: 0 } : { duration: 0.9 }}
          className="pointer-events-none fixed inset-0 -z-10 m-0 hidden overflow-hidden md:block">
          <img src={shown.image.files[960]} alt="" decoding="async" style={{ filter: "blur(22px) saturate(0.85)" }} className="absolute inset-0 h-full w-full scale-110 object-cover object-[50%_40%]" />
          <div aria-hidden className="absolute inset-0 bg-background/[0.78]" />
        </motion.figure>
      )}
    </AnimatePresence>
  );
}
