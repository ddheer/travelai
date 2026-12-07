'use strict';
// The quote step: recheck one stay room by room before the traveller decides.
// The search gives each site's headline price, which is the cheapest room of any kind.
// A quote names the room each price buys, its bathroom, its cancellation deadline and its booking link.
const { callTool, available } = require('./mcp');
const makeCore = require('./core');

function text(v, max) { return String(v == null ? '' : v).slice(0, max || 200); }

// What the room's own name says about the bed, when it says anything.
function bedFromName(name) {
  const m = /\b(king|queen|double|full|twin|single|bunk|sofa bed)\b/i.exec(name);
  return m ? m[1].toLowerCase() : null;
}
// True, false, or null when the facility list does not say.
function privateBathroom(facilities) {
  const all = facilities.join(' | ').toLowerCase();
  if (/shared bathroom|shared toilet/.test(all)) return false;
  if (/private bathroom|ensuite bathroom|en suite/.test(all)) return true;
  return null;
}

async function quote(q) {
  const core = makeCore({ checkin: q.check_in, checkout: q.check_out, guests: q.guests });
  const out = {
    mode: 'test',
    query: { name: q.name, city: q.city, check_in: q.check_in, check_out: q.check_out, nights: core.nights(), guests: q.guests },
    source: 'Booking.com',
    quoted_at: new Date().toISOString(),
    matched_name: '',
    name_matches: false,
    property_url: '',
    rooms: [],
    lowest: null,
    notes: []
  };
  if (available().indexOf('Booking.com') < 0) { const e = new Error('Booking.com is not connected in this version yet.'); e.code = 'not_connected'; throw e; }
  const payload = await callTool('Booking.com', 'accommodations_room_search', {
    accommodation_name: q.city ? q.name + ', ' + q.city : q.name,
    checkin_date: q.check_in, checkout_date: q.check_out,
    number_of_adults: q.guests, number_of_rooms: 1,
    user_country_code: 'us', user_locale: 'en-us', currency: 'USD'
  }, 45000);

  out.matched_name = text(payload && payload.property_name, 120);
  const a = core.normName(q.name), b = core.normName(out.matched_name);
  out.name_matches = !!a && !!b && (a === b || a.indexOf(b) >= 0 || b.indexOf(a) >= 0);
  const url = text(payload && payload.property_url, 600);
  out.property_url = url.indexOf('https://') === 0 ? url : '';

  (Array.isArray(payload && payload.rooms) ? payload.rooms : []).forEach(function (r) {
    r = r || {};
    const facilities = (Array.isArray(r.facilities) ? r.facilities : []).map(function (f) { return text(f, 60); }).filter(Boolean).slice(0, 40);
    const rates = (Array.isArray(r.rates) ? r.rates : []).map(function (x) {
      x = x || {};
      if (x.currency && x.currency !== 'USD') return null;
      const total = Number(x.price_total);
      if (!(total > 0)) return null;
      const free = x.cancellation_type === 'free_cancellation';
      const link = text(x.checkout_url, 700);
      return {
        total_usd: Math.round(total * 100) / 100,
        tax_included: null,
        free_cancellation: free,
        free_cancellation_until: free && x.free_cancellation_until ? text(x.free_cancellation_until, 40) : null,
        meal_plan: text(x.meal_plan, 60) || null,
        rooms_left: Number(x.availability_count) > 0 ? Number(x.availability_count) : null,
        url: link.indexOf('https://') === 0 ? link : ''
      };
    }).filter(Boolean).sort(function (m, n) { return m.total_usd - n.total_usd; });
    if (!rates.length) return;
    const name = text(r.name, 120);
    out.rooms.push({
      room: name,
      bed_from_name: bedFromName(name),
      private_bathroom: privateBathroom(facilities),
      size_sqm: Number(r.size_sqm) > 0 ? Number(r.size_sqm) : null,
      max_occupancy: Number(r.max_occupancy) > 0 ? Number(r.max_occupancy) : null,
      facilities: facilities,
      rates: rates
    });
  });
  out.rooms.sort(function (m, n) { return m.rates[0].total_usd - n.rates[0].total_usd; });
  if (out.rooms.length) out.lowest = { room: out.rooms[0].room, total_usd: out.rooms[0].rates[0].total_usd, free_cancellation: out.rooms[0].rates[0].free_cancellation, url: out.rooms[0].rates[0].url };
  if (!out.matched_name) out.notes.push('Booking.com did not find a property with this name.');
  else if (!out.name_matches) out.notes.push('Booking.com matched a property with a different name. Confirm it is the same stay before relying on these prices.');
  if (out.matched_name && !out.rooms.length) out.notes.push('Booking.com returned no room available for these dates and guests.');
  out.notes.push('Booking.com does not say in this answer whether tax is included in a total. Treat each total as before tax until the checkout page confirms it.');
  out.notes.push('This quote covers Booking.com only. Other sellers of the same stay are not rechecked room by room yet.');
  return out;
}

module.exports = { quote: quote };
