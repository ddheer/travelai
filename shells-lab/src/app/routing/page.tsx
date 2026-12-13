// Booking Routing Agent: the design, the registry and the attribution contract on one page. A working document, not a traveller page.
import { EVENTS, NEVER, PATH_LABEL, Path, RULES, Rule } from "@/lib/routing";

const SITUATION: Record<Rule["kind"], string> = {
  seller: "The traveller books the price read at this seller",
  comparison: "The price came through this comparison site",
  "hotel group": "The traveller checks a member price",
  "card portal": "The traveller checks a card price, cash or points",
  supplier: "Pilot only: booking inside Roam",
};
const ORDER: [Path, string][] = [
  ["api", "No seller today. Needs a signed booking API contract. Pilot candidate below."],
  ["hosted", "No seller today. No seller's public terms permit it, and no vendor is contracted. Not built."],
  ["affiliate", "Expedia. The link format is on file and the click carries a sub-ID."],
  ["newtab", "Every other seller and every card site. The label says where the traveller is going."],
  ["plain", "Hotel member sites that are not yet in the link registry."],
];
const VENDORS: [string, string, string, string][] = [
  ["Browserbase", "Free; $20 a month for 100 hours; $99 a month for 500 hours; about $0.10 to $0.12 an extra hour", "Yes, embeddable, interactive or read-only", "CAPTCHA solving is on by default and must be used only where the site owner authorises it"],
  ["Hyperbrowser", "Free; $30 a month; $100 a month; $0.10 a browser hour", "Yes, embeddable, view-only option", "No clause on third-party sites, CAPTCHA or payments"],
  ["Steel", "$0 plus $0.10 an hour; $250 a month plus $0.08 an hour", "Yes, embeddable, with hand-off to a person for sign-in and codes", "Section 8 bars using it to break any website's terms or to pass sign-in without authorisation"],
  ["Anchor Browser", "Free; $50, $500 and $2,000 a month in credits", "Yes, embeddable, watch-only or interactive, one-time addresses", "The customer is liable for all activity"],
  ["Browserless", "Free; $25, $140 and $350 a month, billed yearly", "Yes, shareable live address, embeddable", "Bars unauthorised use and circumventing security features"],
];
function H2({ children }: { children: React.ReactNode }) { return <h2 className="mt-10 border-t pt-6 text-2xl">{children}</h2>; }
function Field({ k, v }: { k: string; v: string }) { return <div className="grid gap-1 py-1.5 sm:grid-cols-[11rem_1fr] sm:gap-3"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>; }

export default function RoutingPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 text-[15px]">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">Design prototype · seller facts read on 12 December 2026</p>
      <h1 className="mt-1 text-4xl">Booking Routing Agent</h1>
      <ul className="mt-4 flex max-w-3xl list-disc flex-col gap-1.5 pl-5">
        <li>Ranking is fit, then whole-stay total. It is finished before this agent starts, and commission never changes the pick.</li>
        <li>The agent decides one thing: how the traveller reaches the seller already chosen.</li>
        <li>It attaches tracking only where a programme is live and a link format is on file. It never invents an ID or a link format.</li>
        <li>It logs the click, the traveller&apos;s answer on return, the confirmation and the network&apos;s report, then reconciles them.</li>
        <li>It never types a password, a one-time code, a CAPTCHA answer or a card number. Each of those is the traveller&apos;s step.</li>
        <li>The live hand-off today is the existing <code>/go</code> link and its registry. This page adds the design around it and changes neither.</li>
      </ul>

      <H2>Paths, in order of preference</H2>
      <ol className="mt-3 flex flex-col divide-y rounded-lg border">
        {ORDER.map(([p, now], i) => <li key={p} className="grid gap-1 px-4 py-3 sm:grid-cols-[2rem_1fr_1.2fr] sm:gap-4"><span className="num text-muted-foreground">{i + 1}</span><span className="font-medium">{PATH_LABEL[p]}</span><span className="text-muted-foreground">{now}</span></li>)}
      </ol>

      <H2>Seller, situation, path, booking, known revenue share</H2>
      <div className="mt-3 overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground"><tr>{["Seller", "Situation", "Path today", "Where the booking happens", "Known revenue share", "Attribution confidence"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {RULES.map((r) => (
              <tr key={r.seller} className="align-top">
                <td className="px-3 py-2.5 font-medium">{r.seller}</td><td className="px-3 py-2.5">{SITUATION[r.kind]}</td>
                <td className="px-3 py-2.5">{PATH_LABEL[r.path]}{r.kind === "supplier" && " (proposed)"}</td><td className="px-3 py-2.5">{r.booking}</td>
                <td className="px-3 py-2.5">{r.revshare}</td><td className="px-3 py-2.5 capitalize">{r.confidence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2>Registry: one record per seller</H2>
      <p className="mt-2 max-w-3xl text-muted-foreground">Each record is the attribution contract for that seller. A field that could not be read on a public page says so.</p>
      <div className="mt-3 flex flex-col gap-2">
        {RULES.map((r) => (
          <details key={r.seller} className="rounded-lg border px-4 py-2">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-medium"><span>{r.seller}</span><span className="text-sm font-normal text-muted-foreground">{PATH_LABEL[r.path]}</span></summary>
            <dl className="divide-y pb-2 text-sm">
              <Field k="Why this path" v={r.why} />
              <Field k="Booking API" v={r.api} /><Field k="Partner programme" v={r.partner} /><Field k="Hosted browser" v={r.hostedBrowser} /><Field k="Terms" v={r.terms} />
              <Field k="Deep link" v={r.deepLink} /><Field k="Sub-ID" v={r.subId} /><Field k="Cookie or session window" v={r.window} /><Field k="Postback" v={r.postback} />
              <Field k="Commission" v={r.commission} /><Field k="Clawback" v={r.clawback} />
              <Field k="Sign-in" v={r.signIn} /><Field k="One-time code" v={r.otp} /><Field k="CAPTCHA" v={r.captcha} /><Field k="Payment" v={r.payment} />
              <Field k="Attribution confidence" v={r.confidence} /><Field k="Sources" v={r.sources.join(" · ")} />
            </dl>
          </details>
        ))}
      </div>

      <H2>Attribution contract: what is logged</H2>
      <div className="mt-3 overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground"><tr>{["Event", "When", "Fields", "State"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">{EVENTS.map((e) => <tr key={e.event} className="align-top"><td className="px-3 py-2.5 font-mono text-[13px]">{e.event}</td><td className="px-3 py-2.5">{e.when}</td><td className="px-3 py-2.5">{e.fields}</td><td className="px-3 py-2.5">{e.state}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="mt-3"><b className="font-semibold">Never logged or stored:</b> {NEVER.join(", ").toLowerCase()}.</p>
      <ul className="mt-3 flex max-w-3xl list-disc flex-col gap-1.5 pl-5">
        <li>The sub-ID is a 10-character hash of the trip and the stay. It carries no personal detail and ties the click to the later report.</li>
        <li>Confidence is high when a booking is made inside Roam, medium when a tracked link and a dashboard report exist, low when only the traveller&apos;s own answer exists, and none when the link carries no tracking.</li>
        <li>Reconciliation is delayed by design. Programmes pay on completed stays, so a click is matched after check-out plus the network&apos;s reporting delay, and a cancelled stay is recorded as reversed.</li>
        <li>A click with no report after that date is recorded as missing. It is never estimated as revenue.</li>
      </ul>

      <H2>Pilot: a permitted seller only</H2>
      <ul className="mt-3 flex max-w-3xl list-disc flex-col gap-1.5 pl-5">
        <li><b className="font-semibold">Booking inside Roam:</b> LiteAPI (Nuitee) is the one route read that allows it without a negotiated contract. Sandbox key free, no card. Production needs a card and a payout method. Nuitee is the merchant of record through its payment component. Revenue is Roam&apos;s own margin, paid weekly. Its full terms have not been read yet.</li>
        <li><b className="font-semibold">Hosted browser:</b> no seller&apos;s public terms permit its site to be operated inside another product. Booking.com, Agoda and Chase each require written permission or bar it. No pilot is proposed until one seller gives permission in writing.</li>
        <li><b className="font-semibold">Vendor cost if a seller permits it:</b> about $0.10 an hour of browser time, with plans from $20 to $50 a month. The table below lists what was read.</li>
        <li>There is no &quot;Book for me&quot; control anywhere in the product until one of these is live.</li>
      </ul>
      <div className="mt-3 overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wide text-muted-foreground"><tr>{["Hosted-browser vendor", "Public price", "Live view the traveller controls", "Terms that matter"].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">{VENDORS.map((v) => <tr key={v[0]} className="align-top">{v.map((x, i) => <td key={i} className={"px-3 py-2.5" + (i === 0 ? " font-medium" : "")}>{x}</td>)}</tr>)}</tbody>
        </table>
      </div>

      <H2>Permission routes still to open</H2>
      <ul className="mt-3 flex max-w-3xl list-disc flex-col gap-1.5 pl-5">
        <li><b className="font-semibold">Agoda:</b> the Demand API needs a signed contract, vendor registration, a feasibility study and certification, through an account manager. The affiliate agreement bars comparison products without written consent, so the first step is to ask Agoda for that consent.</li>
        <li><b className="font-semibold">Chase Travel:</b> no partner, affiliate or API route was found, and no partnerships contact is public. The terms bar framing, automated access and sharing the sign-in. The traveller checks the price themself in a new tab and brings back the total.</li>
        <li><b className="font-semibold">Booking.com:</b> the CJ application is pending. The Demand API is for managed partners by contract only.</li>
      </ul>
      <p className="mt-10 text-xs text-muted-foreground">Facts are from the sellers&apos; and networks&apos; public pages. Some pages blocked direct reading and rest on search results; those are marked in each record. Nothing here is a contract term agreed with Roam.</p>
    </main>
  );
}
