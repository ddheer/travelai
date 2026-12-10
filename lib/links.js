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
//   status      'active', 'pending', 'declined' or 'none'
//   ids         the values a template needs. Only values that appear in every outgoing link are kept here.
//   template    the affiliate link, with {url} for the encoded seller page, {sub} for the sub-tracking value and one {name} for each id.
//               Empty means a plain link.
//   commission  what the programme pays
//   terms       cookie or session terms that the design must respect
//
// An affiliate link is built only when status is 'active' and a template is present. Every other row gives a plain link.
// To add a programme later (a CJ deep link, for one), fill in that row's status, ids and template. No other code changes.
const crypto = require('crypto');

const REGISTRY = [
  { seller: 'Expedia', hosts: ['expedia.com'], network: 'Expedia Creator', status: 'active',
    ids: { siteid: '1', camref: '1110laBkL', creativeref: '1100l68075' },
    template: 'https://expedia.com/affiliate?siteid={siteid}&landingPage={url}&camref={camref}&creativeref={creativeref}&adref={sub}',
    commission: 'Hotels 4%, vacation rentals 2%, on completed stays', terms: 'Booking window of 7 days.' },
  { seller: 'Hotels.com', hosts: ['hotels.com'], network: 'Expedia Creator', status: 'active', ids: {}, template: '',
    commission: 'Hotels 4%, on completed stays', terms: 'Plain link until the link format for this brand is supplied.' },
  { seller: 'Vrbo', hosts: ['vrbo.com'], network: 'Expedia Creator', status: 'active', ids: {}, template: '',
    commission: 'Vacation rentals 2%, on completed stays', terms: 'Plain link until the link format for this brand is supplied.' },
  { seller: 'Booking.com', hosts: ['booking.com'], network: 'CJ', status: 'pending', ids: {}, template: '',
    commission: 'Hotels 4%', terms: 'Session-only tracking, no cookie: the link lands on the exact room and the booking is completed in the same session. No iframes.' },
  { seller: 'Trivago', hosts: ['trivago.com'], network: 'none', status: 'none', ids: {}, template: '',
    commission: 'None', terms: 'A comparison layer: its links lead on to the seller.' },
  { seller: 'Tripadvisor', hosts: ['tripadvisor.com'], network: 'none', status: 'none', ids: {}, template: '',
    commission: 'None', terms: 'A comparison layer. No programme.' },
  { seller: 'Airbnb', hosts: ['airbnb.com'], network: 'none', status: 'none', ids: {}, template: '',
    commission: 'None', terms: 'No programme: a plain link.' }
];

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
function build(target, sub) {
  let u;
  try { u = new URL(String(target || '')); } catch (e) { return null; }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  const row = rowFor(u.hostname);
  if (!row) return null;
  const affiliate = row.status === 'active' && !!row.template;
  let url = u.toString();
  if (affiliate) {
    url = row.template.replace(/\{([a-z_]+)\}/g, function (m, k) {
      if (k === 'url') return encodeURIComponent(u.toString());
      if (k === 'sub') return encodeURIComponent(sub || '');
      return encodeURIComponent(row.ids[k] == null ? '' : row.ids[k]);
    });
  }
  return { url: url, seller: row.seller, network: row.network, status: row.status, affiliate: affiliate };
}

module.exports = { REGISTRY: REGISTRY, hosts: hosts, subId: subId, build: build };
