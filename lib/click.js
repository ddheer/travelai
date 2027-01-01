'use strict';
// Roam's click link: /go/{token}.
//
// A traveller never receives a tracked link, and the page never sends an address to open. When the server answers
// a search or a stay read, it puts a token beside each seller link it returned. The token is that seller link and
// the trip it belongs to, sealed with a key only the server holds. /go opens a token, checks it, writes the click
// log and only then builds the tracked link. So a link can be opened only if this server issued it.
//
// What is sealed inside one token: a random id, the time it ends, the seller page exactly as the seller returned it,
// the seller, the stay, the room, the dates, the guests, the rooms and the currency. None of it can be read or
// changed without the key. No affiliate id is inside: those are added at the moment of the click.
//
// The key comes from the server setting ROAM_CLICK_SECRET. It is never in this repository. With no setting, no
// token is made, nothing is tracked, and the page opens the seller's own link as it is.
const crypto = require('crypto');
const zlib = require('zlib');

const LIFE = 2 * 60 * 60;   // seconds a token can be opened. After that the price is read again, which gives a new one.
const LONGEST = 2000;       // a seller link longer than this gets no token
const TOKEN = /^[A-Za-z0-9_-]{40,4000}$/;

function key() {
  const s = String(process.env.ROAM_CLICK_SECRET || '').trim();
  return s.length >= 32 ? crypto.createHmac('sha256', s).update('roam-click-v1').digest() : null;
}
// True when this server can make and open click links.
function ready() { return !!key(); }

function text(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }

// Seals one seller link with its trip. Returns { go, until } or null.
function mint(url, about, now) {
  const k = key();
  url = String(url || '');
  if (!k || !/^https:\/\//i.test(url) || url.length > LONGEST) return null;
  const until = Math.floor((now || Date.now()) / 1000) + LIFE;
  const a = about || {};
  const claims = {
    i: crypto.randomBytes(6).toString('hex'), e: until, u: url,
    s: text(a.seller, 40), n: text(a.stay, 120), r: text(a.room, 120), p: text(a.place, 80),
    a: text(a.check_in, 10), b: text(a.check_out, 10),
    g: Number(a.adults) || 0, c: Array.isArray(a.ages) ? a.ages.slice(0, 16).map(Number) : [], m: Number(a.rooms) || 0, y: text(a.currency || 'USD', 3)
  };
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', k, iv);
  const body = Buffer.concat([c.update(zlib.deflateRawSync(Buffer.from(JSON.stringify(claims), 'utf8'))), c.final()]);
  return { go: Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url'), until: until };
}

// Opens a token. Returns { claims } or { error: 'malformed' | 'expired' }. A token that was changed, or made with
// another key, is malformed: it cannot be opened at all.
function read(token, now) {
  const k = key();
  token = String(token || '');
  if (!k || !TOKEN.test(token)) return { error: 'malformed' };
  let claims;
  try {
    const raw = Buffer.from(token, 'base64url');
    const d = crypto.createDecipheriv('aes-256-gcm', k, raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    claims = JSON.parse(zlib.inflateRawSync(Buffer.concat([d.update(raw.subarray(28)), d.final()]), { maxOutputLength: 20000 }).toString('utf8'));
  } catch (e) { return { error: 'malformed' }; }
  if (!claims || typeof claims.u !== 'string' || typeof claims.e !== 'number' || typeof claims.i !== 'string') return { error: 'malformed' };
  if (claims.e * 1000 < (now || Date.now())) return { error: 'expired', claims: claims };
  return { claims: claims };
}

// Puts a token beside every priced seller link in a search or stay-read answer. `trip` is what the traveller asked:
// place, dates, guests, rooms. `sellerOf` names the seller a link belongs to, or returns '' for a site Roam does not list.
function stamp(answer, trip, sellerOf, now) {
  if (!ready() || !answer || typeof answer !== 'object') return answer;
  const t = trip || {};
  const walk = function (node, stay, room) {
    if (Array.isArray(node)) { node.forEach(function (x) { walk(x, stay, room); }); return; }
    if (!node || typeof node !== 'object') return;
    if (typeof node.name === 'string' && (Array.isArray(node.prices) || Array.isArray(node.offers))) stay = node.name;
    if (typeof node.room === 'string' && node.room) room = node.room;
    if (typeof node.url === 'string' && node.url && typeof node.total_usd === 'number') {
      const seller = sellerOf(node.url);
      const m = seller ? mint(node.url, { seller: seller, stay: stay || t.stay, room: room, place: t.place, check_in: t.check_in, check_out: t.check_out, adults: t.adults, ages: t.ages, rooms: t.rooms, currency: 'USD' }, now) : null;
      if (m) { node.go = m.go; node.go_until = m.until; }
    }
    Object.keys(node).forEach(function (k) { if (node[k] && typeof node[k] === 'object') walk(node[k], stay, room); });
  };
  walk(answer, '', '');
  return answer;
}

module.exports = { ready: ready, mint: mint, read: read, stamp: stamp, LIFE: LIFE };
