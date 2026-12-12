'use strict';
// Circle Matcher. Recommendations from people the traveller trusts, matched to the stays a search returns.
//
// Rules, in plain words:
// - The recommendations are private. They are read from the ROAM_CIRCLE_SEED environment variable, never from a file in
//   this repository, and the browser is sent only the recommendation for a stay that the search itself returned.
// - A stay is matched by its name and its position together, never by its name alone.
//   Precision "p": the recommended stay has a point. The same name must be within 0.35 miles of it. A shorter form of the
//   name must be within 0.1 miles, since two hotels of one brand can stand close together.
//   Precision "t": only the town is known. The names must be the same after tidying, and the stay must be within 15 miles
//   of the town's centre.
// - Matching adds a label. It never changes a price, a rating, the order of the stays or whether a stay fits.
//
// The seed is one JSON object: { "v": 1, "by": "Name", "stays": [ [name, latitude, longitude, "YYYY-MM", nights, with, precision], ... ] }

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NEAR_MILES = 0.35, SHORT_NAME_MILES = 0.1, TOWN_MILES = 15;
let cache = null, cachedFrom = null;

function nameKey(n) {
  return String(n || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|hotel|hotels|and)\b/g, ' ').replace(/\s+/g, ' ').trim();
}
// 2: the same name. 1: every word of the shorter name is in the longer one, and the shorter name has at least two words. 0: different.
function nameMatch(a, b) {
  a = nameKey(a); b = nameKey(b); if (!a || !b) return 0; if (a === b) return 2;
  const A = a.split(' '), B = b.split(' '), short = A.length <= B.length ? A : B, long = A.length <= B.length ? B : A;
  return short.length >= 2 && short.every(function (w) { return long.indexOf(w) >= 0; }) ? 1 : 0;
}
function nameSame(a, b) { return nameMatch(a, b) > 0; }
function milesBetween(a1, o1, a2, o2) {
  const r = Math.PI / 180, x = (o2 - o1) * r * Math.cos((a1 + a2) / 2 * r), y = (a2 - a1) * r;
  return Math.sqrt(x * x + y * y) * 3958.8;
}
function monthText(ym) { const m = /^(\d{4})-(\d{2})$/.exec(String(ym || '')); return m && +m[2] >= 1 && +m[2] <= 12 ? MONTHS[+m[2] - 1] + ' ' + m[1] : ''; }

function parse(raw) {
  let v; try { v = JSON.parse(raw); } catch (e) { return []; }
  if (!v || !Array.isArray(v.stays)) return [];
  const by = String(v.by || '').replace(/\s+/g, ' ').trim().slice(0, 40); if (!by) return [];
  return v.stays.slice(0, 600).map(function (x) {
    if (!Array.isArray(x)) return null;
    const name = String(x[0] || '').replace(/\s+/g, ' ').trim().slice(0, 120), lat = Number(x[1]), lng = Number(x[2]);
    if (!name || !isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { by: by, name: name, key: nameKey(name), lat: lat, lng: lng, when: /^\d{4}-\d{2}$/.test(x[3]) ? x[3] : '', nights: Number(x[4]) > 0 ? Math.round(Number(x[4])) : 0, with: String(x[5] || '').slice(0, 30), town: x[6] === 't' };
  }).filter(Boolean);
}
function seed(raw) {
  const from = raw == null ? process.env.ROAM_CIRCLE_SEED || '' : raw;
  if (cache && cachedFrom === from) return cache;
  cachedFrom = from; cache = from ? parse(from) : [];
  return cache;
}
function matches(entry, stay) {
  if (!isFinite(stay.latitude) || !isFinite(stay.longitude) || stay.latitude == null || stay.longitude == null) return false;
  const miles = milesBetween(entry.lat, entry.lng, stay.latitude, stay.longitude);
  if (entry.town) return miles <= TOWN_MILES && entry.key === nameKey(stay.name);
  const k = nameMatch(entry.name, stay.name);
  return k > 0 && miles <= (k === 2 ? NEAR_MILES : SHORT_NAME_MILES);
}
// Whether the host holds a readable seed, and how many stays it lists. No stay is named.
function state() {
  const raw = process.env.ROAM_CIRCLE_SEED || '';
  if (!raw) return { seed: 'not set', entries: 0 };
  const n = seed().length;
  return { seed: n ? 'loaded' : 'unreadable', entries: n };
}
// Adds a recommendation to each stay that a seed entry matches. Returns how many stays were labelled.
function attach(stays, raw) {
  const S = seed(raw); if (!S.length || !Array.isArray(stays)) return 0;
  let n = 0;
  stays.forEach(function (stay) {
    const hits = S.filter(function (e) { return matches(e, stay); }).sort(function (a, b) { return a.when < b.when ? 1 : a.when > b.when ? -1 : 0; });
    if (!hits.length) return;
    const names = hits.map(function (h) { return h.by; }).filter(function (b, i, a) { return a.indexOf(b) === i; });
    stay.recommendation = {
      by: names.join(' and '), network: false, times: hits.length, latest: monthText(hits[0].when),
      lines: hits.slice(0, 6).map(function (h) { return { by: h.by, when: monthText(h.when), nights: h.nights, with: h.with, why: '' }; })
    };
    n++;
  });
  return n;
}
module.exports = { attach: attach, state: state, nameKey: nameKey, nameSame: nameSame, nameMatch: nameMatch };
