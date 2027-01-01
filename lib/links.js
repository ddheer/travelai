'use strict';
// Link Engine v1: the registry of sellers and the one place an outgoing link is built.
//
// The order is fixed: search, judge and rank happen first, on fit and total price only. Nothing in this file is read by
// the search, the quote or the page's ranking. A link is built here only when a traveller selects a seller, after the pick is made.
//
// One row per seller:
//   seller      the name shown and logged
//   hosts       the web addresses that belong to the seller. A link to any other address is refused.
//   network     'Expedia Creator', 'CJ' or 'none'
//   status      'active' or 'none'
//   label       whether the programme is known to report Roam's click label ({sub}). Where it is not, the starter label is sent.
//   commission  what the programme pays
//   terms       cookie or session terms that the design must respect
//
// The link formats and Roam's affiliate ids are NOT in this file, because this repository is public. They are read
// from the server setting ROAM_AFFILIATE_LINKS: one JSON object, seller name to link format. In a format, {url} is
// the encoded seller page exactly as the seller returned it, and {sub} is Roam's click label. A seller with no
// format on the server gets a plain link. Roam never writes a format of its own: each one is copied from the
// programme's own link builder.
const crypto = require('crypto');
const click = require('./click');

const REGISTRY = [
  { seller: 'Expedia', hosts: ['expedia.com'], network: 'Expedia Creator', status: 'active', label: false,
    commission: 'Hotels 4%, vacation rentals 2%, on completed stays', terms: 'Booking window of 7 days. The adref in the format is one the link builder made; Roam does not write its own.' },
  { seller: 'Hotels.com', hosts: ['hotels.com'], network: 'Expedia Creator', status: 'active', label: false,
    commission: 'Hotels 4%, on completed stays', terms: 'Booking window of 7 days.' },
  { seller: 'Vrbo', hosts: ['vrbo.com'], network: 'Expedia Creator', status: 'active', label: false,
    commission: 'Vacation rentals 2%, on completed stays', terms: 'Booking window of 7 days.' },
  { seller: 'Booking.com', hosts: ['booking.com'], network: 'CJ', status: 'active', label: true,
    commission: 'Hotels 4%', terms: 'Session-only tracking, no cookie: the link lands on the exact stay and the booking is completed in the same session. No iframes.' },
  { seller: 'Travelocity', hosts: ['travelocity.com'], network: 'CJ', status: 'active', label: false,
    commission: 'As the programme states', terms: 'Click label support not checked for this programme.' },
  { seller: 'CheapTickets', hosts: ['cheaptickets.com'], network: 'CJ', status: 'active', label: true,
    commission: 'As the programme states', terms: '' },
  { seller: 'Trivago', hosts: ['trivago.com'], network: 'none', status: 'none',
    commission: 'None', terms: 'A comparison layer: its links lead on to the seller.' },
  { seller: 'Tripadvisor', hosts: ['tripadvisor.com'], network: 'none', status: 'none',
    commission: 'None', terms: 'A comparison layer. No programme.' },
  { seller: 'Airbnb', hosts: ['airbnb.com'], network: 'none', status: 'none',
    commission: 'None', terms: 'No programme: a plain link.' },
  { seller: 'Agoda', hosts: ['agoda.com'], network: 'none', status: 'none', commission: 'None', terms: 'Not a partner: a plain link.' },
  { seller: 'Priceline', hosts: ['priceline.com'], network: 'none', status: 'none', commission: 'None', terms: 'Programme pending: a plain link.' },
  { seller: 'EaseMyTrip', hosts: ['easemytrip.com'], network: 'none', status: 'none', commission: 'None', terms: 'No programme: a plain link.' }
];

// The addresses an affiliate link itself may start at: the networks' click servers and the Expedia Group brands.
// A format on the server that starts anywhere else is ignored, so a wrong setting cannot send a traveller elsewhere.
const LINK_HOSTS = ['dpbolvw.net', 'tkqlhce.com', 'kqzyfj.com', 'anrdoezrs.net', 'jdoqocy.com', 'expedia.com', 'hotels.com', 'vrbo.com'];
const STARTER = 'roam-stays';   // the label used where a programme's support for Roam's click label is not checked

function under(host, list) { host = String(host || '').toLowerCase(); return list.some(function (h) { return host === h || host.slice(-h.length - 1) === '.' + h; }); }

// The formats set on the server, read once per value. A format must be https, start at a known address, carry {url}
// exactly once and use no other placeholder than {sub}.
let cacheRaw = null, cacheMap = {};
function formats() {
  const raw = String(process.env.ROAM_AFFILIATE_LINKS || '');
  if (raw === cacheRaw) return cacheMap;
  const map = {};
  let j = null;
  try { j = raw ? JSON.parse(raw) : null; } catch (e) { j = null; }
  if (j && typeof j === 'object' && !Array.isArray(j)) {
    REGISTRY.forEach(function (r) {
      const t = j[r.seller];
      if (r.status !== 'active' || typeof t !== 'string' || t.length > 600) return;
      let u; try { u = new URL(t.replace(/\{(url|sub)\}/g, 'x')); } catch (e) { return; }
      if (u.protocol !== 'https:' || u.username || u.password || !under(u.hostname, LINK_HOSTS)) return;
      if (t.split('{url}').length !== 2 || /\{(?!url\}|sub\})/.test(t)) return;
      map[r.seller] = t;
    });
  }
  cacheRaw = raw; cacheMap = map;
  return map;
}
// The sellers that have a tracked link on this server. Names only: the page never sees a format or an id.
// A tracked link is reached only through Roam's click link, so with no click key on the server nothing is tracked.
function tracked() { return click.ready() ? Object.keys(formats()) : []; }
// The seller a page belongs to, or '' when it is not https or not a seller in the registry.
function sellerOf(url) {
  let u; try { u = new URL(String(url || '')); } catch (e) { return ''; }
  if (u.protocol !== 'https:' || u.username || u.password) return '';
  const row = rowFor(u.hostname);
  return row ? row.seller : '';
}

function rowFor(host) {
  host = String(host || '').toLowerCase();
  for (let i = 0; i < REGISTRY.length; i++) {
    const r = REGISTRY[i];
    if (r.hosts.some(function (h) { return host === h || host.slice(-h.length - 1) === '.' + h; })) return r;
  }
  return null;
}

// Every web address a link may lead to. The page asks for this list, and learns nothing else from the registry.
function hosts() { return REGISTRY.reduce(function (a, r) { return a.concat(r.hosts); }, []); }

// A short value that names one stay on one trip, for the seller's own reports. It holds no personal detail.
function subId(trip, stay) {
  const n = BigInt('0x' + crypto.createHash('sha256').update(String(trip) + '|' + String(stay)).digest('hex').slice(0, 16));
  return n.toString(36).toUpperCase().padStart(10, '0').slice(0, 10);
}

// The link for one selected seller page. Returns null when the address is not https or is not a seller in the registry.
// Called only by /go, after it has opened a click token that this server issued. No answer to the page carries its result.
function build(target, sub) {
  let u;
  try { u = new URL(String(target || '')); } catch (e) { return null; }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  const row = rowFor(u.hostname);
  if (!row) return null;
  const format = row.status === 'active' ? formats()[row.seller] : '';
  const affiliate = !!format;
  let url = u.toString();
  // The seller page goes inside the tracked link whole, exactly as the seller returned it: its stay, dates, guests and rooms.
  if (affiliate) url = format.replace('{url}', encodeURIComponent(u.toString())).replace(/\{sub\}/g, encodeURIComponent(row.label && sub ? sub : STARTER));
  return { url: url, seller: row.seller, network: row.network, status: row.status, affiliate: affiliate };
}

module.exports = { REGISTRY: REGISTRY, hosts: hosts, subId: subId, build: build, tracked: tracked, sellerOf: sellerOf };
