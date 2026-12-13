"use client";
// Conversation workspace built on assistant-ui primitives (Thread, Message, Composer) with a local runtime.
// The "model" here is a fixture adapter: it reads the message, changes the search criteria, and streams a reply written from the engine's result.
import { useMemo } from "react";
import { AssistantRuntimeProvider, ComposerPrimitive, MessagePrimitive, ThreadPrimitive, useLocalRuntime, type ChatModelAdapter } from "@assistant-ui/react";
import { ArrowDown, ArrowUp, Square, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Criteria, Result, Want, WANT_LABEL, evaluate, missingOf, money } from "@/lib/engine";
import { AnchorId, ANCHORS } from "@/lib/fixture";
import { getRoam, roam, useRoam } from "@/lib/store";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MON: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

function describe(r: Result) {
  if (r.state === "need") return `I still need ${r.missing.join(", ")}.`;
  if (r.state !== "ok") return [r.reason, r.bends.length ? `You could: ${r.bends.map((b) => b.label.toLowerCase()).join(", or ")}.` : ""].join(" ");
  const n = 1 + r.others.length; const p = r.pick!;
  const t = r.tradeoffs[0];
  return `${n} stay${n === 1 ? " fits" : "s fit"}. Roam's pick is ${p.stay.name} at ${money(p.total)}${p.perNight ? " a night" : ""}.` + (t ? ` ${t.stay.name}: ${t.body}` : "");
}

// Reads a message for criteria. Returns the change and a label, or a plain reply.
function understand(text: string): { patch?: Partial<Criteria>; label?: string; reply?: string; act?: "undo" | "load" | "resume" } {
  const m = text.toLowerCase(); const c = getRoam().criteria; const patch: Partial<Criteria> = {}; const said: string[] = [];
  if (/\bundo\b/.test(m)) return { act: "undo" };
  if (/load example/.test(m)) return { act: "load" };
  if (/\bresume\b/.test(m)) return { act: "resume" };
  if (/amsterdam/.test(m)) { patch.place = "Amsterdam"; said.push("Place: Amsterdam."); }
  const d = /(\d{1,2})\s*(?:to|-|–|until)\s*(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/.exec(m);
  if (d) { const mo = String(MON[d[3]]).padStart(2, "0"); const y = MON[d[3]] === 12 ? 2026 : 2027; patch.checkIn = `${y}-${mo}-${d[1].padStart(2, "0")}`; patch.checkOut = `${y}-${mo}-${d[2].padStart(2, "0")}`; patch.datesOpen = false; said.push(`Dates: ${d[1]} to ${d[2]} ${d[3]}.`); }
  const a = /(\d)\s*adults?/.exec(m); if (a) { patch.adults = Number(a[1]); if (!c.rooms) patch.rooms = 1; said.push(`${a[1]} adults.`); }
  const k = /(\d)\s*(?:kids?|child(?:ren)?)/.exec(m); if (k) { patch.children = Number(k[1]); said.push(`${k[1]} children.`); }
  const r = /(\d)\s*rooms?/.exec(m); if (r) { patch.rooms = Number(r[1]); said.push(`${r[1]} room${r[1] === "1" ? "" : "s"}.`); }
  const b = /(?:under|below|budget(?: of)?|max(?:imum)?)\s*\$?\s*(\d{2,5})/.exec(m); if (b) { patch.budget = Number(b[1]); said.push(`Budget ${money(Number(b[1]))}.`); }
  if (/no budget|remove (?:the )?budget/.test(m)) { patch.budget = null; said.push("Budget removed."); }
  let want = [...c.want]; let touched = false;
  const flip = (w: Want, re: RegExp) => { const mm = re.exec(m); if (!mm) return; const off = /\b(no|without|remove|drop|off)\b/.test(m.slice(Math.max(0, mm.index - 14), mm.index + mm[0].length + 6)); want = want.filter((x) => x !== w && !(w === "r9" && x === "r8") && !(w === "r8" && x === "r9")); if (!off) want.push(w); touched = true; said.push(`${WANT_LABEL[w]} ${off ? "removed" : "added"}.`); };
  flip("queen", /queen( bed)?/); flip("bath", /private bath(room)?/); flip("r9", /(rated )?9\s*\+|9 or (more|higher|above)/); flip("r8", /(rated )?8\s*\+|8 or (more|higher|above)/); flip("free", /free cancell?ation|refundable/);
  if (touched) patch.want = want;
  const near = /dam square|centraal|central station|rijksmuseum/.exec(m);
  if (near) { const id: AnchorId = /dam/.test(near[0]) ? "dam" : /rijks/.test(near[0]) ? "rijks" : "centraal"; patch.anchor = id; said.push(`Walking to ${ANCHORS[id].name}.`); }
  const w = /(?:within|under|max)\s*(\d{1,2})\s*min/.exec(m); if (w) { patch.walk = Number(w[1]); said.push(`Walking limit ${w[1]} minutes.`); }
  if (/\bcloser\b/.test(m) && !w) {
    if (!c.anchor && !patch.anchor) return { reply: "Tell me what you want to walk to: Dam Square, Amsterdam Centraal or the Rijksmuseum." };
    patch.walk = c.walk && c.walk > 15 ? 15 : c.walk === 15 ? 15 : 30; said.push(`Walking limit ${patch.walk} minutes.`);
  }
  const who = /\b(solo|couple|family|friends)\b/.exec(m); if (who) { patch.who = who[1] as Criteria["who"]; said.push(`Travelling as: ${who[1]}.`); }
  if (/\bcheaper\b/.test(m) && !said.length) {
    const res = getRoam().result;
    if (!res || res.state !== "ok") return { reply: "There is no search yet, so there is nothing to compare." };
    const t = res.tradeoffs[0];
    return { reply: t ? `${t.stay.name} is the cheaper option. ${t.body}` : `Nothing cheaper fits or nearly fits. ${res.pick!.stay.name} at ${money(res.pick!.total)} is the lowest total.` };
  }
  if (!said.length) return { reply: "I can change the place, dates, guests, rooms, budget, what matters and the walk. This prototype answers from fixture data for Amsterdam." };
  return { patch, label: said.join(" ") };
}

const adapter: ChatModelAdapter = {
  async *run({ messages, abortSignal }) {
    const last = messages[messages.length - 1];
    const text = last.content.map((p) => (p.type === "text" ? p.text : "")).join(" ");
    const u = understand(text); let reply = u.reply ?? "";
    if (u.act === "undo") { if (roam.canUndo()) { roam.undo(); reply = "Done. The previous search and its results are back. " + (getRoam().result ? describe(getRoam().result!) : ""); } else reply = "There is nothing to undo yet."; }
    else if (u.act === "load") { roam.loadExample(); reply = "The example is loaded. A saved trip is offered beside this conversation. Nothing is filled in until you choose Resume."; }
    else if (u.act === "resume") { if (!getRoam().example) reply = "There is no saved trip. Choose Load example to see one."; else { roam.resume(); const s = getRoam(); reply = "Saved trip resumed. " + describe(evaluate(s.criteria, { failed: s.failed, circle: s.circle === "use" })); } }
    else if (u.patch) {
      const s = getRoam(); const next = { ...s.criteria, ...u.patch };
      roam.search(next, u.label ?? "", false, true);
      reply = `${u.label} ` + (missingOf(next).length ? `I still need ${missingOf(next).join(", ")}.` : describe(evaluate(next, { failed: s.failed, circle: s.circle === "use" })));
    }
    await sleep(350);
    let out = "";
    for (const part of reply.split(/(\s+)/)) { if (abortSignal.aborted) return; out += part; yield { content: [{ type: "text", text: out }] }; if (part.trim()) await sleep(24); }
  },
};

function UserMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-end py-2">
      <div className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-4 py-2.5 text-[15px] leading-relaxed v2:rounded-none v3:rounded-lg v3:bg-foreground v3:text-background"><MessagePrimitive.Parts /></div>
    </MessagePrimitive.Root>
  );
}
function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="flex gap-3 py-2">
      <span aria-hidden className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-roam text-xs font-semibold text-roam-ink v2:rounded-none v3:rounded-md">R</span>
      <div className="min-w-0 max-w-[90%] whitespace-pre-wrap text-[15px] leading-relaxed"><span className="sr-only">Roam: </span><MessagePrimitive.Parts /></div>
    </MessagePrimitive.Root>
  );
}

function Chip({ prompt, children }: { prompt: string; children: React.ReactNode }) {
  return (
    <ThreadPrimitive.Suggestion prompt={prompt} send asChild>
      <Button variant="outline" className="h-10 shrink-0 px-3.5">{children}</Button>
    </ThreadPrimitive.Suggestion>
  );
}

export function RoamThread() {
  const s = useRoam();
  // When the page opens on a resumed search, the conversation starts with what Roam did, so both halves of the page agree.
  const initialMessages = useMemo(() => {
    const st = getRoam();
    return st.result && st.result.state !== "need" ? [{ role: "assistant" as const, content: "Saved trip resumed. " + describe(st.result) }] : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const runtime = useLocalRuntime(adapter, { initialMessages });
  const hasSearch = !!s.result && s.result.state !== "need";
  const placeholder = useMemo(() => (hasSearch ? "Change anything: under $900, 4 adults, closer…" : "Where, when, who, and what matters"), [hasSearch]);
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ThreadPrimitive.Root className="flex h-full min-h-0 flex-col">
        <ThreadPrimitive.Viewport autoScroll className="flex min-h-0 flex-1 flex-col overflow-y-auto scroll-smooth px-4 pt-4 md:px-6">
          <ThreadPrimitive.Empty>
            <div className="my-auto py-8">
              <h1 className="text-3xl leading-tight md:text-4xl v2:text-5xl">Tell Roam about your trip</h1>
              <p className="mt-2 text-muted-foreground">Nothing is filled in for you.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {!s.example && <Chip prompt="Load example">Load example</Chip>}
                {s.example && s.resume === "offer" && <Chip prompt="Resume">Resume the saved trip</Chip>}
                <Button variant="outline" className="h-10 px-3.5" onClick={() => toast("Upload is not connected in this prototype.")}><Upload aria-hidden />Upload an itinerary</Button>
              </div>
            </div>
          </ThreadPrimitive.Empty>
          <ThreadPrimitive.Messages components={{ UserMessage, AssistantMessage }} />
          <ThreadPrimitive.ViewportFooter className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-background pb-4 pt-2">
            <ThreadPrimitive.ScrollToBottom asChild>
              <Button variant="outline" size="icon" className="absolute -top-12 left-1/2 size-10 -translate-x-1/2 rounded-full disabled:invisible" aria-label="Scroll to the latest message"><ArrowDown /></Button>
            </ThreadPrimitive.ScrollToBottom>
            {hasSearch && (
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
                <Chip prompt="Cheaper">Cheaper</Chip><Chip prompt="Closer">Closer</Chip><Chip prompt="Free cancellation">Free cancellation</Chip>
                {roam.canUndo() && <Chip prompt="Undo">Undo</Chip>}
              </div>
            )}
            <ComposerPrimitive.Root className="flex items-end gap-2 rounded-3xl border border-input bg-card p-1.5 pl-4 shadow-card focus-within:ring-2 focus-within:ring-ring v2:rounded-none v3:rounded-xl">
              <ComposerPrimitive.Input rows={1} placeholder={placeholder} aria-label="Message Roam" className="max-h-36 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[15px] outline-none placeholder:text-muted-foreground" />
              <ThreadPrimitive.If running={false}>
                <ComposerPrimitive.Send asChild><Button size="icon" className="size-11 shrink-0 rounded-full v2:rounded-none v3:rounded-lg" aria-label="Send"><ArrowUp /></Button></ComposerPrimitive.Send>
              </ThreadPrimitive.If>
              <ThreadPrimitive.If running>
                <ComposerPrimitive.Cancel asChild><Button size="icon" variant="outline" className="size-11 shrink-0 rounded-full v2:rounded-none v3:rounded-lg" aria-label="Stop"><Square /></Button></ComposerPrimitive.Cancel>
              </ThreadPrimitive.If>
            </ComposerPrimitive.Root>
          </ThreadPrimitive.ViewportFooter>
        </ThreadPrimitive.Viewport>
      </ThreadPrimitive.Root>
    </AssistantRuntimeProvider>
  );
}
