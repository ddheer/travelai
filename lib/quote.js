'use strict';
// The quote step: recheck one stay across its sellers before the traveller decides.
// The search gives each site's headline price, which is the cheapest room of any kind.
// A quote lists every seller's price for the stay, and names the room, its bathroom, its cancellation
// deadline and its booking link wherever the seller states them. Each seller is checked on its own:
// one that fails is reported and the others still answer.
const { callTool, available } = require('./mcp');
const { locate } = require('./locate');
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

function link(v) { const u = text(v, 900); return u.indexOf('https://') === 0 ? u : ''; }
function money(n) { return Math.round(Number(n) * 100) / 100; }
function fail(code, message) { const e = new Error(message); e.code = code; return e; }

// Booking.com: the only seller that answers room by room.
async function fromBooking(q, core, same) {
  const ask = function (name, ms) {
    return callTool('Booking.com', 'accommodations_room_search', {
      accommodation_name: name,
      checkin_date: q.check_in, checkout_date: q.check_out,
      number_of_adults: q.guests, number_of_rooms: 1,
      user_country_code: 'us', user_locale: 'en-us', currency: 'USD'
    }, ms);
  };
  // Booking.com matches on the wording of the name. When one wording finds nothing, the next is tried:
  // the name with the city, the name without a leading article, then the name alone.
  const missing = function (e) { return e && e.code === 'tool_error' && /404|not found|no result/i.test(String(e.message)); };
  const bare = q.name.replace(/^(?:(?:les|le|la|the)\s+|l['\u2019]\s*)/i, '').trim();
  const tries = [];
  [q.city ? q.name + ', ' + q.city : q.name, bare && bare !== q.name ? (q.city ? bare + ', ' + q.city : bare) : '', q.name].forEach(function (t) { if (t && tries.indexOf(t) < 0) tries.push(t); });
  let payload = null;
  for (let i = 0; i < tries.length && !payload; i++) {
    try { payload = await ask(tries[i], 15000); } catch (e) { if (!missing(e)) throw e; }
  }
  const out = { matched_name: text(payload && payload.property_name, 120), name_matches: false, property_url: link(payload && payload.property_url), rooms: [], offers: [], notes: [] };
  out.name_matches = same(out.matched_name);

  (Array.isArray(payload && payload.rooms) ? payload.rooms : []).forEach(function (r) {
    r = r || {};
    const facilities = (Array.isArray(r.facilities) ? r.facilities : []).map(function (f) { return text(f, 60); }).filter(Boolean).slice(0, 40);
    const rates = (Array.isArray(r.rates) ? r.rates : []).map(function (x) {
      x = x || {};
      if (x.currency && x.currency !== 'USD') return null;
      const total = Number(x.price_total);
      if (!(total > 0)) return null;
      const free = x.cancellation_type === 'free_cancellation';
      return {
        total_usd: money(total),
        tax_included: null,
        free_cancellation: free,
        free_cancellation_until: free && x.free_cancellation_until ? text(x.free_cancellation_until, 40) : null,
        meal_plan: text(x.meal_plan, 60) || null,
        rooms_left: Number(x.availability_count) > 0 ? Number(x.availability_count) : null,
        url: link(x.checkout_url)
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
  out.rooms.forEach(function (r) {
    const x = r.rates[0];
    out.offers.push({ seller: 'Booking.com', found_on: 'Booking.com', level: 'room', room: r.room, bed_from_name: r.bed_from_name, private_bathroom: r.private_bathroom, total_usd: x.total_usd, tax_included: null, free_cancellation: x.free_cancellation, free_cancellation_until: x.free_cancellation_until, meal_plan: x.meal_plan, terms: [], url: x.url });
  });
  if (!out.matched_name) out.notes.push('Booking.com did not find a property with this name.');
  else if (!out.name_matches) out.notes.push('Booking.com matched a property with a different name (' + out.matched_name + '). Confirm it is the same stay before relying on its prices.');
  if (out.matched_name && !out.rooms.length) out.notes.push('Booking.com returned no room available for these dates and guests.');
  return out;
}

// Trivago: one line per seller it lists for the stay. It names the seller and the terms, not the room.
async function fromTrivago(q, core, same, place) {
  const payload = await callTool('Trivago', 'trivago-accommodation-search', {
    query: q.name, arrival: q.check_in, departure: q.check_out,
    adults: q.guests, rooms: 1, country: 'US', currency: 'USD', language: 'EN_US'
  }, 30000);
  const out = { matched_name: '', name_matches: false, property_url: '', offers: [], notes: [] };
  place = await place;
  const list = (Array.isArray(payload && payload.accommodations) ? payload.accommodations : []).filter(function (x) {
    if (!x || !same(x.accommodation_name)) return false;
    if (!place) return true;
    const d = core.milesBetween(place.lat, place.lng, Number(x.latitude), Number(x.longitude));
    return d == null || d <= 40;
  });
  const hit = list[0];
  if (!hit) { out.notes.push('Trivago did not return a stay with this name' + (place ? ' near ' + q.city : '') + '.'); return out; }
  out.matched_name = text(hit.accommodation_name, 120);
  out.name_matches = true;
  out.property_url = link(hit.accommodation_url);
  const best = {};
  (Array.isArray(hit.deals) ? hit.deals : []).slice(0, 12).forEach(function (d) {
    d = d || {};
    if (d.currency && d.currency !== 'USD') return;
    const total = Number(String(d.price_per_stay == null ? '' : d.price_per_stay).replace(/[^0-9.]/g, ''));
    const adv = text(d.advertiser, 40);
    if (!(total > 0) || !adv) return;
    const terms = (Array.isArray(d.price_attributes) ? d.price_attributes : []).slice(0, 6).map(function (a) { return text(a && a.name, 40); }).filter(Boolean);
    const all = terms.join(' | ').toLowerCase();
    const own = /^hotel site$/i.test(adv);
    const o = {
      seller: own ? 'The stay’s own site' : adv, found_on: 'Trivago', level: 'stay', room: null, bed_from_name: null, private_bathroom: null,
      total_usd: money(total), tax_included: null,
      free_cancellation: /non-?refundable/.test(all) ? false : (/free cancellation/.test(all) ? true : null),
      free_cancellation_until: null,
      meal_plan: /breakfast not included/.test(all) ? 'Breakfast not included' : (/breakfast included/.test(all) ? 'Breakfast included' : null),
      terms: terms, url: link(d.deal_url)
    };
    if (!best[o.seller] || o.total_usd < best[o.seller].total_usd) best[o.seller] = o;
  });
  out.offers = Object.keys(best).map(function (k) { return best[k]; });
  if (!out.offers.length) out.notes.push('Trivago lists this stay but no seller with a price for these dates and guests.');
  return out;
}

// Expedia: one total for the stay with taxes and fees. It does not name the room.
async function fromExpedia(q, core, same) {
  if (!q.city) throw fail('needs_city', 'Expedia needs the city to find a stay by name.');
  const payload = await callTool('Expedia', 'search_hotels', {
    destination: q.city, check_in_date: q.check_in, check_out_date: q.check_out, adult_count: q.guests, limit: 8,
    query_text: q.name, user_locale: 'en-US', user_location: { country: 'US' },
    client_device_info: { device_type: 'desktop', agent_name: 'ClaudeAI' }
  }, 40000);
  const out = { matched_name: '', name_matches: false, property_url: '', offers: [], notes: [] };
  const hit = (Array.isArray(payload && payload.data) ? payload.data : []).filter(function (x) { return x && same(x.hotel_name) && (!x.currency || x.currency === 'USD'); })[0];
  if (!hit) { out.notes.push('Expedia did not return a stay with this name in ' + q.city + ' for these dates.'); return out; }
  out.matched_name = text(hit.hotel_name, 120);
  out.name_matches = true;
  out.property_url = link(hit.url);
  const total = Number(hit.total_price);
  if (total > 0) {
    const said = String(hit.tax_and_fee_clarify_message || '');
    out.offers.push({ seller: 'Expedia', found_on: 'Expedia', level: 'stay', room: null, bed_from_name: null, private_bathroom: null, total_usd: money(total), tax_included: /tax/i.test(said) ? true : null, free_cancellation: null, free_cancellation_until: null, meal_plan: null, terms: said ? [text(said, 60)] : [], url: out.property_url });
  } else out.notes.push('Expedia lists this stay but gave no price for these dates and guests.');
  return out;
}

const CHECKS = [
  { name: 'Booking.com', run: fromBooking },
  { name: 'Trivago', run: fromTrivago },
  { name: 'Expedia', run: fromExpedia }
];

// The same rule as the search: a tax-included price when there is one,
// unless a price without tax stated is lower by more than 20 percent.
function lowestOf(offers) {
  const incl = offers.filter(function (o) { return o.tax_included === true; });
  const pre = offers.filter(function (o) { return o.tax_included !== true; });
  const pool = incl.length && !(pre.length && pre[0].total_usd * 1.2 < incl[0].total_usd) ? incl : (pre.length ? pre : incl);
  return pool[0] || null;
}
function brief(o) {
  return o ? { seller: o.seller, found_on: o.found_on, room: o.room, total_usd: o.total_usd, tax_included: o.tax_included, free_cancellation: o.free_cancellation, url: o.url } : null;
}

async function quote(q) {
  const core = makeCore({ checkin: q.check_in, checkout: q.check_out, guests: q.guests });
  const want = core.normName(q.name);
  const same = function (other) {
    const b = core.normName(other);
    return !!want && !!b && (want === b || want.indexOf(b) >= 0 || b.indexOf(want) >= 0);
  };
  const on = available();
  const wanted = Array.isArray(q.sellers) && q.sellers.length ? q.sellers : null;
  const checks = CHECKS.filter(function (c) { return !wanted || wanted.indexOf(c.name) >= 0; });
  const ready = checks.filter(function (c) { return on.indexOf(c.name) >= 0; });
  if (!ready.length) throw fail('not_connected', 'None of the sellers asked for is connected in this version yet.');

  // Where the city is, so a stay of the same name in another city is not taken for this one.
  // The lookup runs alongside the seller checks, and only Trivago waits for it.
  const place = q.city ? locate(q.city, '').then(function (l) { return l && isFinite(l.lat) && isFinite(l.lng) ? l : null; }, function () { return null; }) : Promise.resolve(null);

  const done = await Promise.all(ready.map(function (c) {
    return c.run(q, core, same, place).then(function (r) { return { name: c.name, r: r }; }, function (e) { return { name: c.name, e: e }; });
  }));

  const out = {
    mode: 'test',
    query: { name: q.name, city: q.city, check_in: q.check_in, check_out: q.check_out, nights: core.nights(), guests: q.guests },
    quoted_at: new Date().toISOString(),
    sources: [],
    offers: [],
    lowest: null,
    lowest_with_tax: null,
    rooms_source: 'Booking.com',
    rooms: [],
    notes: []
  };
  checks.forEach(function (c) {
    const d = done.filter(function (x) { return x.name === c.name; })[0];
    if (!d) { out.sources.push({ name: c.name, ok: false, matched_name: '', name_matches: false, property_url: '', offers: 0, error: { code: 'not_connected', message: c.name + ' is not connected in this version yet.' } }); return; }
    if (d.e) { out.sources.push({ name: c.name, ok: false, matched_name: '', name_matches: false, property_url: '', offers: 0, error: { code: d.e.code || 'failed', message: text(d.e.message, 200) || 'The check failed.' } }); return; }
    out.sources.push({ name: c.name, ok: true, matched_name: d.r.matched_name, name_matches: d.r.name_matches, property_url: d.r.property_url, offers: d.r.offers.length });
    out.offers = out.offers.concat(d.r.offers);
    if (d.r.rooms) out.rooms = d.r.rooms;
    out.notes = out.notes.concat(d.r.notes);
  });
  out.offers.sort(function (m, n) { return m.total_usd - n.total_usd; });
  out.lowest = brief(lowestOf(out.offers));
  out.lowest_with_tax = brief(out.offers.filter(function (o) { return o.tax_included === true; })[0]);

  // Sellers that disagree widely are usually pricing different rooms or terms.
  // Compared on each seller's cheapest price, so a suite at one seller does not count as a disagreement.
  const firstOf = {};
  out.offers.forEach(function (o) { const k = o.seller + ' | ' + o.found_on; if (!firstOf[k]) firstOf[k] = o; });
  const cheapest = Object.keys(firstOf).map(function (k) { return firstOf[k]; });
  if (cheapest.length >= 2) {
    const lo = cheapest[0], hi = cheapest[cheapest.length - 1];
    if (lo.total_usd * 1.4 < hi.total_usd) out.notes.push('The sellers disagree widely on this stay: US$' + lo.total_usd + ' at ' + lo.seller + ' and US$' + hi.total_usd + ' at ' + hi.seller + '. A gap this large usually means a different room, meal plan or cancellation rule, so open the seller’s page and confirm the room before relying on the lowest price.');
  }
  const twice = {};
  out.offers.forEach(function (o) { if (o.level === 'stay') (twice[o.seller] = twice[o.seller] || []).push(o); });
  Object.keys(twice).forEach(function (k) {
    const l = twice[k];
    if (l.length > 1 && l[0].total_usd * 1.15 < l[l.length - 1].total_usd) out.notes.push(k + ' shows US$' + l[0].total_usd + ' through ' + l[0].found_on + ' and US$' + l[l.length - 1].total_usd + ' through ' + l[l.length - 1].found_on + '. The two prices may be for different rooms, or one may leave out tax.');
  });
  if (out.offers.some(function (o) { return o.tax_included === null; })) out.notes.push('Booking.com and the sellers listed by Trivago do not say whether tax is in the total. Treat those totals as before tax until the checkout page confirms it.');
  if (out.offers.some(function (o) { return o.level === 'stay'; })) out.notes.push('Only Booking.com names the room. The other sellers give one price for the stay, which is their cheapest room of any kind.');
  out.notes.push('Tripadvisor is not rechecked here: it returns one price without naming the seller. The stay’s own website is listed only when Trivago carries it.');
  return out;
}

module.exports = { quote: quote };
