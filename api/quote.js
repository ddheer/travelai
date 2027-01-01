'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');
const { readParty } = require('../lib/party');
const { quote } = require('../lib/quote');
const { sellerOf } = require('../lib/links');
const click = require('../lib/click');

const DATE = /^\d{4}-\d{2}-\d{2}$/;
function point(lat, lng) { lat = lat == null ? NaN : Number(lat); lng = lng == null ? NaN : Number(lng); return isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat: lat, lng: lng } : null; }
const STATUS = { not_connected: 503, rate_limited: 429, timeout: 504 };

// Rechecks one stay across its sellers: each seller's price, and the room, bathroom, cancellation deadline and booking link where stated. See API.md.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const b = (await readJson(req)) || {};
  const q = {
    name: String(b.name || '').trim().slice(0, 120),
    city: String(b.city || '').trim().slice(0, 80),
    check_in: String(b.check_in || ''),
    check_out: String(b.check_out || ''),
    // True when the search listed this stay as a whole place (a vacation rental). Its price is then asked for the whole party, never for one room.
    whole_place: b.whole_place === true,
    sellers: Array.isArray(b.sellers) ? b.sellers.map(function (x) { return String(x).slice(0, 30); }).slice(0, 6) : null,
    // Booking.com's own number for the property, as the search returned it. The rooms are opened by this number, never by name.
    booking_id: Number.isInteger(b.booking_property_id) && b.booking_property_id > 0 ? b.booking_property_id : 0,
    // The price Booking.com's search gave for that property, these dates and guests. It is compared with the room totals to say whether they include tax.
    booking_listed: typeof b.booking_search_usd === 'number' && b.booking_search_usd > 0 && b.booking_search_usd < 1e6 ? b.booking_search_usd : 0,
    // Airbnb's own number for the listing, as the search returned it. The listing is opened by this number, never by name.
    airbnb_id: /^\d{1,24}$/.test(String(b.airbnb_listing_id || '')) ? String(b.airbnb_listing_id) : '',
    // True when the traveller asked for a bed size. Booking.com's answer service is then asked for the beds, which costs one more call.
    beds: b.bed_details === true,
    // Where the stay stands, and the place the search was made around. A property found by name is accepted only when it stands there.
    at: point(b.latitude, b.longitude),
    anchor: point(b.anchor_latitude, b.anchor_longitude)
  };
  if (!q.name) return sendError(res, 400, 'bad_request', 'name is needed: the stay to recheck.');
  if (!DATE.test(q.check_in) || !DATE.test(q.check_out)) return sendError(res, 400, 'bad_request', 'check_in and check_out are needed as YYYY-MM-DD.');
  const n = Math.round((Date.parse(q.check_out + 'T00:00:00Z') - Date.parse(q.check_in + 'T00:00:00Z')) / 86400000);
  if (!(n >= 1 && n <= 30)) return sendError(res, 400, 'bad_request', 'check_out must be 1 to 30 nights after check_in.');
  // The party: adults, the age of each child, and rooms. "guests" alone is still read, as adults in one room.
  const who = readParty(b);
  if (who.error) return sendError(res, 400, 'bad_request', who.error);
  Object.assign(q, who);
  try {
    // Each seller link in the answer gets Roam's click token beside it, sealed for this stay, these dates and this party.
    send(res, 200, click.stamp(await quote(q), { stay: q.name, place: q.city, check_in: q.check_in, check_out: q.check_out, adults: q.adults, ages: q.ages, rooms: q.rooms }, sellerOf));
  } catch (e) {
    const code = (e && e.code) || 'failed';
    sendError(res, STATUS[code] || 502, code, (e && e.message) || 'The quote could not be completed.');
  }
};
