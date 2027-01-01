'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');
const { readParty } = require('../lib/party');
const { search } = require('../lib/search');
const { sellerOf } = require('../lib/links');
const click = require('../lib/click');

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const NAMES = ['Expedia', 'Booking.com', 'Trivago', 'Tripadvisor', 'Airbnb'];

// One request, every connected source, one list of stays with live prices. See API.md.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const b = (await readJson(req)) || {};
  const q = {
    city: String(b.city || '').trim().slice(0, 80),
    near: String(b.near || '').replace(/\s+/g, ' ').trim().slice(0, 160),
    check_in: String(b.check_in || ''),
    check_out: String(b.check_out || ''),
    within_miles: Number(b.within_miles) > 0 ? Math.min(50, Number(b.within_miles)) : 0,
    limit: Number(b.limit) > 0 ? Math.min(200, Math.round(Number(b.limit))) : 0,
    sources: Array.isArray(b.sources) ? b.sources.filter(function (n) { return NAMES.indexOf(n) >= 0; }) : [],
    kitchen: b.kitchen === true
  };
  // A place the visitor chose from the suggestions arrives with its coordinates, so it is not looked up again.
  const c = b.centre || {}, clat = Number(c.latitude), clng = Number(c.longitude);
  if (b.centre && isFinite(clat) && isFinite(clng) && Math.abs(clat) <= 90 && Math.abs(clng) <= 180) q.centre = { lat: clat, lng: clng };
  // The point to measure to, when the visitor confirmed a match or gave coordinates for the place they typed.
  const a = b.anchor_point || {}, alat = Number(a.latitude), alng = Number(a.longitude);
  if (b.anchor_point && isFinite(alat) && isFinite(alng) && Math.abs(alat) <= 90 && Math.abs(alng) <= 180) q.point = { lat: alat, lng: alng, label: String(a.label || '').trim().slice(0, 80) };
  if (!q.city) return sendError(res, 400, 'bad_request', 'city is needed.');
  if (!DATE.test(q.check_in) || !DATE.test(q.check_out)) return sendError(res, 400, 'bad_request', 'check_in and check_out are needed as YYYY-MM-DD.');
  const n = Math.round((Date.parse(q.check_out + 'T00:00:00Z') - Date.parse(q.check_in + 'T00:00:00Z')) / 86400000);
  if (!(n >= 1 && n <= 30)) return sendError(res, 400, 'bad_request', 'check_out must be 1 to 30 nights after check_in.');
  // The party: adults, the age of each child, and rooms. "guests" alone is still read, as adults in one room.
  const who = readParty(b);
  if (who.error) return sendError(res, 400, 'bad_request', who.error);
  Object.assign(q, who);
  if (Array.isArray(b.sources) && b.sources.length && !q.sources.length) return sendError(res, 400, 'bad_request', 'sources may hold: ' + NAMES.join(', ') + '.');
  try {
    // Each seller link in the answer gets Roam's click token beside it, sealed for this place, these dates and this party.
    send(res, 200, click.stamp(await search(q), { place: q.city, check_in: q.check_in, check_out: q.check_out, adults: q.adults, ages: q.ages, rooms: q.rooms }, sellerOf));
  } catch (e) {
    sendError(res, 502, 'failed', 'The search could not be completed.');
  }
};
