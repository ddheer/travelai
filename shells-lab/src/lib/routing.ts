// Booking Routing: the seller registry and the path decision. The skill definition is BOOKING-ROUTING.md beside this app.
// It runs after the pick. Ranking is fit, then whole-stay total, and never reads this file.
// The agent decides only how the traveller reaches the seller that was already chosen, attaches tracking where a programme is live,
// and writes the click to the log. It never types a password, a one-time code, a CAPTCHA answer or a card number.
// The live link hand-off is the /go/{token} endpoint, lib/click.js and lib/links.js. This file does not replace them. It records, seller by seller,
// what was read on the seller's and network's public pages on 12 December 2026, and marks everything else "not known".

export type Path = "api" | "together" | "muse" | "affiliate" | "blocked" | "plain";
// The six paved paths. A path that is not open is never drawn as a button: the traveller sees its name and why it is not open.
export type PathDef = {
  name: string;                // the words on the traveller's button, or the kind of link
  what: string;                // one line for the traveller
  open: boolean;               // whether Roam can take a traveller down this path today
  status: string;              // when not open: the honest reason, in the traveller's words
  needs: string;               // internal: what has to be true before it opens
  consent: string;             // what trip data leaves Roam, and when the traveller is asked
  known: string;               // how Roam learns that a booking was made
  revshare: string;            // whether Roam earns
  confidence: Confidence;      // how sure Roam can be that a booking is credited to it
};
export const PATHS: Record<Path, PathDef> = {
  api: {
    name: "Book inside Roam", what: "The room is booked on this page through a booking supplier. You pay in the supplier's payment form.",
    open: false, status: "Not open yet. Roam's booking pilot with a supplier has not started.",
    needs: "A sandbox key for Nuitee Connect (LiteAPI), the full terms read, and the owner's approval. Public prices must stay at or above the supplier's suggested selling price.",
    consent: "Asked before the guest's name and email go to the supplier. The card is typed in the supplier's form; Roam never holds it.",
    known: "Yes, at once: the supplier's answer carries the confirmation.", revshare: "Yes: the margin Roam sets on the rate, paid weekly after check-out.", confidence: "high",
  },
  together: {
    name: "Book Together", what: "The seller's own site opens inside Roam, in a browser you control. You sign in and pay. Roam stays beside it with the room and total you chose.",
    open: false, status: "Not open yet. No seller has given Roam written permission to show its site inside Roam.",
    needs: "A seller's written permission, and a hosted browser service under contract. Neither exists. The registry marks every seller 'not permitted' today.",
    consent: "Asked before the session starts: the stay, dates, guests and room open on the seller's site. Sign-in, codes and payment are typed by the traveller and are not recorded.",
    known: "Yes, when the traveller reaches the confirmation page in the session and agrees to share it.", revshare: "Only where the seller's programme is live for Roam.", confidence: "medium",
  },
  muse: {
    name: "Book with Muse", what: "Muse opens inside Roam with one approved request: this stay, these dates, guests, room and total. You sign in and approve the payment.",
    open: false, status: "Not open yet. Muse has no published way to open inside another product, and no seller has permitted an assistant to book on its site.",
    needs: "A published way to open Muse with a request from another product (none found on 12 December 2026), and a seller whose terms permit an assistant to book.",
    consent: "Asked before the request is passed: the stay, dates, guests, room and total. Nothing else about the traveller. Muse stops and asks if the price is different.",
    known: "Only if Muse or the traveller brings the confirmation back.", revshare: "Not known. None unless the seller's programme credits the booking to Roam.", confidence: "low",
  },
  affiliate: {
    name: "Tracked link", what: "Opens the seller in a new tab through Roam's tracked link.",
    open: true, status: "", needs: "A live programme, and its own link format set on the server. Where the server has none, the link is plain.",
    consent: "The link carries the stay and Roam's reference. Nothing about the traveller.",
    known: "Later, in the programme's report after the stay. Sooner if the traveller answers Did you book.", revshare: "Yes, where the programme is live: Expedia and Hotels.com hotels 4%, Vrbo 2%, Booking.com 4%.", confidence: "medium",
  },
  blocked: {
    name: "New tab, seller keeps Roam out", what: "Opens the seller's own site in a new tab. Its terms keep it outside Roam, so you bring back the price you saw.",
    open: true, status: "", needs: "Nothing. Used for card and bank travel sites.",
    consent: "Nothing leaves Roam. The traveller searches the seller's site themselves.",
    known: "Only if the traveller answers Did you book.", revshare: "No.", confidence: "none",
  },
  plain: {
    name: "Plain link", what: "Opens the seller's page for this stay in a new tab. No tracking.",
    open: true, status: "", needs: "Nothing. Used for Airbnb, Agoda, Priceline, EaseMyTrip, a hotel's own site and any seller without a live programme.",
    consent: "The link carries the stay, dates and guests, as the seller's own search returned it.",
    known: "Only if the traveller answers Did you book.", revshare: "No.", confidence: "none",
  },
};
export const PATH_ORDER: Path[] = ["api", "together", "muse", "affiliate", "blocked", "plain"];
export type Confidence = "high" | "medium" | "low" | "none";
export type Rule = {
  seller: string;
  kind: "seller" | "comparison" | "hotel group" | "card portal" | "supplier";
  hosts: string[];
  // The contract fields. "not known" is written out; nothing is guessed.
  api: string;                 // booking API route and who may use it
  partner: string;             // affiliate or partner programme, and Roam's status in it
  hostedBrowser: string;       // whether the seller's terms allow its site to be operated inside another product
  terms: string;               // the clause that decides the above
  deepLink: string;
  subId: string;
  window: string;              // cookie or session window
  postback: string;            // how a booking is reported back
  commission: string;
  clawback: string;
  signIn: string; otp: string; captcha: string; payment: string;
  confidence: Confidence;      // how sure Roam can be that a booking is credited to its click
  path: Path;                  // the path the agent uses today
  why: string;
  booking: string;             // where the booking and payment happen
  revshare: string;            // known revenue share, or "not known"
  sources: string[];
};

const STOP = { signIn: "Traveller", otp: "Traveller", captcha: "Traveller", payment: "Traveller, on the seller's page" };

export const RULES: Rule[] = [
  {
    seller: "Expedia", kind: "seller", hosts: ["expedia.com"],
    api: "Rapid API. Applications are reviewed case by case; criteria not publicly stated. Not applied.",
    partner: "Expedia Group Travel Creator Program. Active for Roam.",
    hostedBrowser: "Not permitted without a contract.",
    terms: "Site terms ban robots, spiders and scrapers. A framing clause was not confirmed.",
    deepLink: "Yes, to a specific stay page.", subId: "None from Roam. The adref in the link is the one Expedia's link builder made; Roam does not write its own.",
    window: "7 days, last click, same device.", postback: "Dashboard. An API or server postback is not publicly stated.",
    commission: "Hotels 4%, vacation rentals 2%, on completed stays.", clawback: "Pending until the trip is completed. Rejected if cancelled.",
    ...STOP, confidence: "medium", path: "affiliate",
    why: "The programme is live and the link builder's format is set on the server. Roam logs the click. A booking shows in the dashboard after the stay.",
    booking: "On Expedia. Expedia or the property takes the payment.", revshare: "Hotels 4%, vacation rentals 2%",
    sources: ["partner.expediagroup.com/en-us/join-us/rapid-api", "help.creator.expediagroup.com/hc/en-us/articles/13164005434519", "expedia.com/terms"],
  },
  {
    seller: "Hotels.com", kind: "seller", hosts: ["hotels.com"],
    api: "Rapid API, as Expedia. Not applied.", partner: "Expedia Group Travel Creator Program. Active for Roam.",
    hostedBrowser: "Not permitted without a contract.", terms: "Expedia Group site terms: robots and scrapers banned.",
    deepLink: "Not known for this brand.", subId: "Not known.", window: "7 days, last click, same device.", postback: "Dashboard.",
    commission: "Up to 4%, on completed stays.", clawback: "Rejected if cancelled.",
    ...STOP, confidence: "low", path: "affiliate",
    why: "The programme is live and the link builder's format is set on the server. Today no seller search gives Roam a Hotels.com stay page: Hotels.com prices reach Roam through Trivago, whose link is Trivago's own and is left as it is.",
    booking: "On Hotels.com.", revshare: "4% on a tracked link. None when the link is Trivago's.",
    sources: ["help.creator.expediagroup.com/hc/en-us/articles/13164005434519"],
  },
  {
    seller: "Vrbo", kind: "seller", hosts: ["vrbo.com"],
    api: "Rapid API with an extra Vrbo launch checklist. Not applied.", partner: "Expedia Group Travel Creator Program. Active for Roam.",
    hostedBrowser: "Not permitted without a contract.", terms: "Expedia Group site terms: robots and scrapers banned.",
    deepLink: "Not known for this brand.", subId: "Not known.", window: "7 days, last click, same device.", postback: "Dashboard.",
    commission: "Vacation rentals 2%, on completed stays.", clawback: "Rejected if cancelled.",
    ...STOP, signIn: "Traveller. Vrbo asks for an account at booking.", confidence: "low", path: "affiliate",
    why: "The programme is live and the link builder's format is set on the server. Today no seller search gives Roam a Vrbo stay page, so no Vrbo link is shown yet.",
    booking: "On Vrbo.", revshare: "2% on a tracked link.",
    sources: ["developers.expediagroup.com/rapid/setup/launch-requirements/vrbo-launch-requirements", "help.vrbo.com/articles/What-is-a-traveler-account"],
  },
  {
    seller: "Booking.com", kind: "seller", hosts: ["booking.com"],
    api: "Demand API. Managed Affiliate Partners only, by contract through an account manager. No self-serve route. Not applied.",
    partner: "CJ (Booking.com North America). Active for Roam.",
    hostedBrowser: "Not permitted without written permission.",
    terms: "Terms A15.2 ban scraping, and automated or AI assistants that book, without written permission.",
    deepLink: "Yes: the stay page Booking.com returned goes inside the CJ link whole.", subId: "Roam's click label, sent as the CJ sid.",
    window: "In-session only, no cookie. A booking made later is not credited.", postback: "Through CJ. Delay not publicly stated.",
    commission: "4%, approved on completed stays.", clawback: "Cancelled stays and no-shows are unpaid.",
    ...STOP, confidence: "medium", path: "affiliate",
    why: "The programme is live and CJ's link format is set on the server. Tracking lasts for the session only. The terms do not allow the site to be operated inside Roam.",
    booking: "On Booking.com, which takes the payment or passes it to the property.", revshare: "4% when booked in the same session.",
    sources: ["developers.booking.com/demand/docs/getting-started/prerequisites", "booking.com/content/terms.html", "ui.awin.com/merchant-profile/6776"],
  },
  {
    seller: "Agoda", kind: "seller", hosts: ["agoda.com"],
    api: "Demand API. Needs a signed contract, vendor registration, a feasibility study and Agoda certification. Eligibility for a small company is not publicly stated. Not applied.",
    partner: "Agoda Partners. Not joined. Clause 4.5.2 bars offering the service through a price-comparison site without Agoda's written consent, so consent is needed first.",
    hostedBrowser: "Not permitted without written permission.",
    terms: "Terms of use 1.3.4, 1.3.5 and 1.3.10 bar scraping, robots, browser-operating AI assistants (including to book), framing, mirroring and deep-linking without written permission.",
    deepLink: "Yes for partners (cid in the link).", subId: "Not known.", window: "Not publicly stated by Agoda.", postback: "Partner Center shows bookings within 24 hours.",
    commission: "4% for 1 to 50 departed stays a month, 4.5% for 51 to 300, 5% for 301 or more. The FAQ says up to 7%; which is current is not confirmed.",
    clawback: "Paid only on stays that took place. Later adjustments are netted the next month. US$200 minimum payout.",
    ...STOP, confidence: "none", path: "plain",
    why: "Roam is not an Agoda partner. Agoda prices reach Roam through Trivago, and the link shown is the one Trivago returned, with no tracking.",
    booking: "On Agoda.", revshare: "None today. 4% to 5% as a partner, after Agoda's written consent.",
    sources: ["agoda.com/info/termsofuse.html", "partners.agoda.com/Content/pdf/Agoda_OnlineAffiliateAgreement.pdf", "developer.agoda.com/demand/docs/getting-started"],
  },
  {
    seller: "Travelocity", kind: "seller", hosts: ["travelocity.com"],
    api: "None applied for.", partner: "CJ. Active for Roam. The link format was saved on 19 December 2026 and is to be retested.",
    hostedBrowser: "Not permitted without a contract.", terms: "Not read in full.",
    deepLink: "Yes, with CJ's link format.", subId: "CJ sid.", window: "Not known.", postback: "Through CJ.",
    commission: "As the programme states.", clawback: "Not known.",
    ...STOP, confidence: "low", path: "affiliate",
    why: "The programme is live and CJ's link format is set on the server. Today no seller search gives Roam a Travelocity stay page, so no Travelocity link is shown yet.",
    booking: "On Travelocity.", revshare: "On a tracked link.",
    sources: [],
  },
  {
    seller: "CheapTickets", kind: "seller", hosts: ["cheaptickets.com"],
    api: "None applied for.", partner: "CJ. Active for Roam.",
    hostedBrowser: "Not permitted without a contract.", terms: "Not read in full.",
    deepLink: "Yes, with CJ's link format.", subId: "CJ sid.", window: "Not known.", postback: "Through CJ.",
    commission: "As the programme states.", clawback: "Not known.",
    ...STOP, confidence: "low", path: "affiliate",
    why: "The programme is live and CJ's link format is set on the server. Today no seller search gives Roam a CheapTickets stay page, so no CheapTickets link is shown yet.",
    booking: "On CheapTickets.", revshare: "On a tracked link.",
    sources: [],
  },
  {
    seller: "Priceline", kind: "seller", hosts: ["priceline.com"],
    api: "None applied for.", partner: "CJ. Pending.",
    hostedBrowser: "Not permitted without a contract.", terms: "Not read in full.",
    deepLink: "None on file.", subId: "None.", window: "Not known.", postback: "None.",
    commission: "As the programme states.", clawback: "Not known.",
    ...STOP, confidence: "none", path: "plain",
    why: "The programme is pending, so the link carries no tracking.",
    booking: "On Priceline.", revshare: "None today.",
    sources: [],
  },
  {
    seller: "EaseMyTrip", kind: "seller", hosts: ["easemytrip.com"],
    api: "None applied for.", partner: "None.",
    hostedBrowser: "Not permitted without a contract.", terms: "Not read in full.",
    deepLink: "None on file.", subId: "None.", window: "Not known.", postback: "None.",
    commission: "As the programme states.", clawback: "Not known.",
    ...STOP, confidence: "none", path: "plain",
    why: "Roam has no programme with EaseMyTrip, so the link carries no tracking.",
    booking: "On EaseMyTrip.", revshare: "None.",
    sources: [],
  },
  {
    seller: "Trivago", kind: "comparison", hosts: ["trivago.com"],
    api: "No public booking API. The booking is completed at the advertiser.", partner: "Awin (Trivago USA). Not joined. Paid per click-out.",
    hostedBrowser: "Not permitted.", terms: "Network terms bar bots, iframes and hidden frames.",
    deepLink: "Roam uses the link Trivago's own search returns.", subId: "None.", window: "30 days (network profile).", postback: "Awin, not joined.",
    commission: "Rate not publicly stated.", clawback: "Not known.",
    ...STOP, confidence: "none", path: "plain",
    why: "Trivago passes the traveller to the seller it named. Roam has no programme with Trivago.",
    booking: "On the seller Trivago names.", revshare: "Not known",
    sources: ["ui.awin.com/merchant-profile/66034", "trivago.com/en-US/st/terms-of-service"],
  },
  {
    seller: "Tripadvisor", kind: "comparison", hosts: ["tripadvisor.com"],
    api: "Content API is self-serve for places and reviews only. Hotel pricing is by request. No booking API.", partner: "CJ and Awin (third-party sources). Not joined.",
    hostedBrowser: "Not permitted.", terms: "US terms ban robots, scrapers, AI systems, framing, mirroring and deep-links.",
    deepLink: "Roam uses the link Tripadvisor's own search returns.", subId: "None.", window: "14 days (third-party source).", postback: "Network, not joined.",
    commission: "At least 50% of click-out revenue (third-party source).", clawback: "Not known.",
    ...STOP, confidence: "none", path: "plain",
    why: "Tripadvisor passes the traveller to the seller. Roam has no programme with Tripadvisor.",
    booking: "On the seller Tripadvisor names.", revshare: "Not known",
    sources: ["tripadvisor-content-api.readme.io/reference/faq", "tripadvisor.mediaroom.com/us-terms-of-use"],
  },
  {
    seller: "Airbnb", kind: "seller", hosts: ["airbnb.com"],
    api: "Partner-only, and not accepting new requests (third-party source quoting Airbnb).", partner: "None found.",
    hostedBrowser: "Not permitted.", terms: "Terms 11.1 ban bots, scrapers, and mirroring or framing.",
    deepLink: "Listing link.", subId: "None.", window: "None.", postback: "None.", commission: "None.", clawback: "None.",
    ...STOP, signIn: "Traveller. An Airbnb account is needed to book.", confidence: "none", path: "plain",
    why: "No programme exists and the terms block the site inside Roam.",
    booking: "On Airbnb.", revshare: "None",
    sources: ["airbnb.com/terms"],
  },
  {
    seller: "Marriott", kind: "hotel group", hosts: ["marriott.com"],
    api: "No public booking API found.", partner: "Partnerize. Not joined.",
    hostedBrowser: "Not permitted.", terms: "Site terms ban robots and spiders.",
    deepLink: "Supported by the programme.", subId: "pubref (third-party source).", window: "7 days.", postback: "Dashboard. Stays appear 2 to 4 weeks after check-out.",
    commission: "Shown only after joining.", clawback: "Completed stays only. Cancellations unpaid.",
    ...STOP, confidence: "none", path: "plain",
    why: "Not in Roam's link registry yet, so the member site is a plain link the traveller opens.",
    booking: "On Marriott.", revshare: "Not known",
    sources: ["marriott.com/marriott/affiliateprogramfaq.mi"],
  },
  {
    seller: "Hilton", kind: "hotel group", hosts: ["hilton.com"],
    api: "No public booking API found.", partner: "Awin. Not joined. Whether the profile read is the United States programme is not confirmed.",
    hostedBrowser: "Not permitted.", terms: "Site agreement bans robots, scraping and framing.",
    deepLink: "Not known.", subId: "clickRef on Awin.", window: "30 days.", postback: "Awin transaction notifications.",
    commission: "Up to 6%.", clawback: "Cancellations and no-shows unpaid.",
    ...STOP, confidence: "none", path: "plain",
    why: "Not in Roam's link registry yet, so the member site is a plain link the traveller opens.",
    booking: "On Hilton.", revshare: "None today. Up to 6% if joined.",
    sources: ["ui.awin.com/merchant-profile/3624", "hilton.com/en/p/site-usage-agreement/"],
  },
  {
    seller: "Chase Travel", kind: "card portal", hosts: ["chase.com"],
    api: "None found.", partner: "None found. No partnerships contact is publicly stated.",
    hostedBrowser: "Not permitted.",
    terms: "Site terms bar robots, scripts and AI agents, and framing without written consent. The Digital Services Agreement prohibits sharing sign-in details with third parties, including AI tools.",
    deepLink: "No. A stay cannot be reached without sign-in.", subId: "None.", window: "None.", postback: "None.", commission: "None.", clawback: "None.",
    ...STOP, signIn: "Traveller, on Chase's own site. Roam never sees it.", confidence: "none", path: "blocked",
    why: "Chase's terms block its site inside Roam and bar sharing the sign-in. It opens in a new tab. The traveller brings back the total they saw.",
    booking: "On Chase Travel, with cash or points.", revshare: "None",
    sources: ["chase.com/digital/resources/terms-of-use", "chase.com/travel"],
  },
  {
    seller: "Capital One Travel", kind: "card portal", hosts: ["capitalone.com"],
    api: "None found.", partner: "None found.", hostedBrowser: "Not permitted.",
    terms: "Personal, non-commercial use by eligible cardholders. The user confirms they are not acting for a third party.",
    deepLink: "No. The hotels page redirects to sign-in.", subId: "None.", window: "None.", postback: "None.", commission: "None.", clawback: "None.",
    ...STOP, signIn: "Traveller, on Capital One's own site.", confidence: "none", path: "blocked",
    why: "The portal is for the cardholder alone. It opens in a new tab and the traveller brings back the total.",
    booking: "On Capital One Travel.", revshare: "None",
    sources: ["travel.capitalone.com/terms-of-service/"],
  },
  {
    seller: "Amex Travel", kind: "card portal", hosts: ["americanexpress.com"],
    api: "None found.", partner: "Not confirmed. One aggregator lists an affiliate programme as closed.", hostedBrowser: "Not permitted.",
    terms: "Travel terms section 3 bars commercial use, robots, scraping and framing.",
    deepLink: "The hotel search page loads without sign-in. A link to one stay was not tested.", subId: "None.", window: "None.", postback: "None.", commission: "None.", clawback: "None.",
    ...STOP, signIn: "Traveller, on American Express's own site.", confidence: "none", path: "blocked",
    why: "The terms block the site inside Roam. It opens in a new tab and the traveller brings back the total.",
    booking: "On Amex Travel.", revshare: "None",
    sources: ["americanexpress.com/en-us/company/notice/travel/terms-and-conditions/"],
  },
  {
    seller: "Costco Travel", kind: "card portal", hosts: ["costcotravel.com"],
    api: "None found.", partner: "No travel programme found.", hostedBrowser: "Not permitted.",
    terms: "Terms bar data mining, scraping tools, framing and sharing sign-in details. Software that interacts with the site needs written consent.",
    deepLink: "The hotels page loads without sign-in. Purchase is limited to members.", subId: "None.", window: "None.", postback: "None.", commission: "None.", clawback: "None.",
    ...STOP, signIn: "Traveller, on Costco's own site.", confidence: "none", path: "blocked",
    why: "The terms block the site inside Roam. It opens in a new tab and the traveller brings back the total.",
    booking: "On Costco Travel.", revshare: "None",
    sources: ["costcotravel.com/Info/Terms-and-Conditions", "costco.com/terms-and-conditions-of-use.html"],
  },
  {
    seller: "Nuitee Connect (LiteAPI)", kind: "supplier", hosts: [],
    api: "Self-serve booking API. Sandbox key is free with no card. A production key needs a card and a payout method. Nuitee takes the payment through its payment component, or Roam does on net rates.",
    partner: "Not joined. This is the pilot candidate: the one route read that permits booking inside another product without a negotiated contract.",
    hostedBrowser: "Not needed.", terms: "Developer documents read on 12 December 2026. The full terms page (nuitee.com/terms-and-conditions) did not load and has not been read. Display rule read: public prices must be at or above the supplier's suggested selling price; lower rates only for signed-in or bundled offers.",
    deepLink: "Not needed.", subId: "Roam's own booking reference.", window: "None: the booking is made inside Roam.", postback: "Booking confirmation in the API answer.",
    commission: "The margin Roam sets per booking. Confirmed after check-out, paid weekly. Minimum payout not stated.", clawback: "The effect of a cancellation is not stated on the pages read.",
    signIn: "None at the seller.", otp: "Card issuer's check, by the traveller.", captcha: "None.", payment: "Traveller, in Nuitee's payment component. Roam never holds the card.",
    confidence: "high", path: "api",
    why: "Not live. Proposed pilot only, in the sandbox, after the terms are read in full and the owner approves.",
    booking: "Inside Roam. Nuitee is the merchant of record.", revshare: "Roam's own margin",
    sources: ["docs.nuitee.com/docs/revenue-management-and-commission", "docs.nuitee.com/docs/getting-a-sandbox-key"],
  },
  {
    seller: "Hotel's own site", kind: "seller", hosts: [],
    api: "None.", partner: "None.", hostedBrowser: "Not known. Each hotel has its own terms; none has been read.", terms: "Not read, hotel by hotel.",
    deepLink: "The link the comparison site returns.", subId: "None.", window: "None.", postback: "None.", commission: "None.", clawback: "None.",
    ...STOP, confidence: "none", path: "plain",
    why: "No programme. The hotel's own page opens in a new tab.", booking: "On the hotel's own site.", revshare: "None",
    sources: [],
  },
];

const ALIAS: Record<string, string> = { "Expedia member": "Expedia", "Booking.com Genius": "Booking.com", "Marriott Bonvoy": "Marriott", "Hilton Honors": "Hilton" };
export function ruleFor(name: string): Rule | null {
  const n = ALIAS[name] ?? name;
  return RULES.find((r) => r.seller.toLowerCase() === n.toLowerCase()) ?? null;
}
// The wording shown once beside a booking hand-off, and in What we do.
export const LINKS_NOTE = "Links are based on your preferences, not our affiliations. Roam may earn a commission, and it never affects ranking.";
// The sellers the server has a tracked link for (names only). Null until the server has answered.
let TRACKED: Set<string> | null = null;
export function setTracked(names: string[]) { TRACKED = new Set(names.map((n) => n.toLowerCase())); }
// The routing decision. It runs after the pick and reads only the seller: fit and total were settled before it.
// "site" is where the price was read; "via" is the seller a comparison site passes the traveller to, which is where the booking happens.
export type Route = { path: Path; def: PathDef; seller: string; tracked: boolean; button: string; line: string; pay: string };
export function route(site: string, via?: string | null): Route {
  const own = !!via && /own site/i.test(via);
  const seller = own ? "the stay's own site" : via || (ALIAS[site] ?? site);
  const r = own ? ruleFor("Hotel's own site") : ruleFor(via || site);
  // A rule's path is used only while that path is open. Otherwise the traveller gets the plain link the search returned.
  let path: Path = r && PATHS[r.path].open ? r.path : "plain";
  // A tracked link exists only for a price read at the seller itself. A comparison site's link is that site's own.
  if (path === "affiliate" && via) path = "plain";
  // A link is called tracked only where the server has that seller's link format. Otherwise it is the plain link it is.
  if (path === "affiliate" && TRACKED && !TRACKED.has(seller.toLowerCase())) path = "plain";
  const def = PATHS[path];
  const line = path === "affiliate" ? `Roam's tracked link to ${seller}.`
    : path === "blocked" ? `${cap(seller)} keeps its site outside Roam. You sign in there, then bring back the price you saw.`
    : "A plain link. Roam earns nothing from it.";
  return { path, def, seller, tracked: path === "affiliate", button: `Open ${via ? site : seller}`, line, pay: r?.booking ?? `On ${seller}.` };
}
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
// One line for a card or member site, which is always opened in a new tab by the traveller.
export function handOff(name: string): { path: Path; line: string } {
  const r = ruleFor(name);
  if (r?.kind === "card portal") return { path: "blocked", line: `${r.seller} opens in a new tab. Its terms keep it outside Roam. You sign in on its own site.` };
  return { path: r?.path ?? "plain", line: `${name} opens in a new tab.` };
}
// The request Roam would pass to an assistant, built only from what the traveller approved. Shown to the traveller before anything is passed.
export function approvedRequest(x: { stay: string; place: string; dates: string; guests: string; room: string; total: string; seller: string }) {
  return `Book this stay for me on ${x.seller}. Stay: ${x.stay}, ${x.place}. Dates: ${x.dates}. Guests: ${x.guests}. Room: ${x.room}. Total I approved: ${x.total}. If the total or the room is different, stop and tell me. Do not sign in for me and do not pay: ask me to sign in and to approve the payment.`;
}

// Where a member or card price is checked. Plain addresses of each site's own front page: no tracking, no deep link.
export const PORTALS: Record<string, { url: string; points: boolean; short: string }> = {
  "Chase Travel": { url: "https://www.chase.com/travel", points: true, short: "Chase" },
  "Capital One Travel": { url: "https://travel.capitalone.com/", points: true, short: "Capital One" },
  "Amex Travel": { url: "https://www.americanexpress.com/en-us/travel/", points: true, short: "Amex" },
  "Costco Travel": { url: "https://www.costcotravel.com/", points: false, short: "Costco" },
  "Expedia member": { url: "https://www.expedia.com/", points: true, short: "Expedia member" },
  "Booking.com Genius": { url: "https://www.booking.com/", points: false, short: "Genius" },
  "Marriott Bonvoy": { url: "https://www.marriott.com/", points: true, short: "Marriott" },
  "Hilton Honors": { url: "https://www.hilton.com/", points: true, short: "Hilton" },
  "AAA or CAA": { url: "", points: false, short: "AAA or CAA" },
};

// The attribution contract: every event the agent writes, and what may never be in it.
export const EVENTS: { event: string; when: string; fields: string; state: string }[] = [
  { event: "roam_click", when: "The traveller opens a seller from Roam.", fields: "time, result, token id, seller, path, network, programme status, affiliate yes or no, sub-ID, stay, room, trip", state: "Live today in /go" },
  { event: "roam_return", when: "The traveller comes back and answers Did you book.", fields: "time, sub-ID, answer (booked, not yet, booked elsewhere)", state: "Designed, shown on the booking page" },
  { event: "roam_confirmation", when: "The traveller adds a confirmation.", fields: "time, sub-ID, seller, total, currency, check-in, check-out. The confirmation number stays with the traveller's trip, not in this log.", state: "Designed" },
  { event: "network_postback", when: "The network reports a booking against the sub-ID.", fields: "time, network, sub-ID, booking value, commission, status (pending, approved, rejected)", state: "Designed. Needs a network that sends postbacks or a report Roam reads daily." },
  { event: "reconciliation", when: "Daily, and again after each check-out date plus the network's delay.", fields: "sub-ID, expected commission, reported commission, state (matched, missing, reversed), confidence", state: "Designed" },
];
export const NEVER = ["Password", "One-time code", "CAPTCHA answer", "Card number", "Points balance", "Visitor address or browser details"];
