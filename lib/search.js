'use strict';
// One search across every connected source. Returns one list of stays, each with its prices by source.
const { callTool, available } = require('./mcp');
const { locate } = require('./locate');
const makeCore = require('./core');

const SHOWN = { Apify: 'Airbnb' };
function shown(server) { return SHOWN[server] || server; }

// The lowest price to rank a stay on: a tax-included price when there is one,
// unless a before-tax price is lower by more than 20 percent.
// A price for one room is compared as the price of all the rooms asked for.
function whole(p) { return p.total * (p.perRoom > 1 ? p.perRoom : 1); }
function lowest(prices) {
  const live = prices.filter(function (p) { return p.total > 0; });
  const incl = live.filter(function (p) { return p.tax; }).sort(function (a, b) { return whole(a) - whole(b); });
  const pre = live.filter(function (p) { return !p.tax; }).sort(function (a, b) { return whole(a) - whole(b); });
  const pool = incl.length && !(pre.length && whole(pre[0]) * 1.2 < whole(incl[0])) ? incl : (pre.length ? pre : incl);
  return pool[0] || null;
}
const { readLines } = require('./airbnb');
const party = require('./party');
const kitchen = require('./kitchen');
function price(p) {
  const out = { source: p.source, total_usd: p.total, tax_included: !!p.tax, url: p.url || '', notes: p.attrs || [] };
  // The seller priced one room. The page multiplies it by the rooms asked for and says so; the link opens one room.
  if (p.perRoom > 1) { out.per_room = true; out.stay_total_usd = Math.round(whole(p) * 100) / 100; }
  // An Airbnb price is for one listing. Its own listing number goes with it, and what the search page states about its beds and bathroom.
  if (p.ab && p.ab.id) {
    const f = readLines(p.ab.lines);
    out.airbnb = { listing_id: p.ab.id, lines: f.lines, beds: f.beds, queen_or_larger: f.queen_or_larger, bedrooms: f.bedrooms, bathrooms: f.bathrooms, private_bathroom: f.private_bathroom, free_cancellation: p.ab.free ? true : null };
  }
  return out;
}

// The seller's own number for a property, kept so that its rooms are opened by that number and never by name.
// It is passed on only when the seller's position for that number agrees with the position this stay is measured from.
const SAME_PLACE_MILES = 0.6;
function sellerId(core, o, source) {
  const p = o.prices.filter(function (x) { return x.source === source && x.pid > 0 && x.at; })[0];
  if (!p) return null;
  if (!isFinite(o.lat) || !isFinite(o.lng)) return null;
  const m = core.milesBetween(o.lat, o.lng, p.at[0], p.at[1]);
  return m != null && m <= SAME_PLACE_MILES ? p.pid : null;
}

// Booking.com's search price for the property that number belongs to. It is the price shown before the charges added at payment.
function sellerListed(core, o, source) {
  const id = sellerId(core, o, source);
  const p = id ? o.prices.filter(function (x) { return x.source === source && x.pid === id; })[0] : null;
  return p && p.exact > 0 ? p.exact : null;   // to the cent: the search's own totals are rounded to the dollar
}

function round1(m) { return m == null ? null : Math.round(m * 10) / 10; }
// The widest gap, in miles, between the positions the sellers give for one stay. Null when fewer than two gave one.
function spread(core, pos) {
  pos = Array.isArray(pos) ? pos : [];
  if (pos.length < 2) return null;
  let max = 0;
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) { const m = core.milesBetween(pos[i][0], pos[i][1], pos[j][0], pos[j][1]); if (m != null && m > max) max = m; }
  return Math.round(max * 100) / 100;
}

function jobsFor(q, loc, geo) {
  const lim = q.within_miles;
  const exBase = { destination: loc.destination, check_in_date: q.check_in, check_out_date: q.check_out, limit: 25, query_text: 'hotels in ' + loc.destination, user_locale: 'en-US', user_location: { country: 'US' }, client_device_info: { device_type: 'desktop', agent_name: 'ClaudeAI' } };
  const exRoom = Object.assign({}, exBase, party.expediaRoom(q));
  const exCheap = Object.assign({}, exRoom, { sort_type: 'CHEAPEST', search_radius: lim ? Math.max(1, Math.ceil(lim)) : 8 });
  const exVr = Object.assign({}, exBase, party.expediaPlace(q), { property_types: ['VR'], query_text: 'vacation rentals in ' + loc.destination });
  const oneRoom = q.rooms > 1 ? q.rooms : 0;   // Expedia has no rooms field: with more than one room its hotel price is for one room
  const bk = Object.assign(party.booking(q), { checkin_date: q.check_in, checkout_date: q.check_out, user_country_code: 'us', user_locale: 'en-us', currency: 'USD', user_query: 'Places to stay in ' + loc.destination });
  if (geo) bk.coordinates = { latitude: loc.lat, longitude: loc.lng, radius: lim ? Math.max(1, Math.ceil(lim * 1.61)) : 8 }; else bk.destination = loc.destination;
  // The place handed to a seller that searches by name is the place the map found, so that seller and the map agree on the point.
  const nearText = loc.anchor_state === 'part' || (loc.anchor_state === 'chosen' && loc.anchor_label) ? loc.anchor_label : loc.anchor;
  const near = loc.anchorFound && nearText && nearText !== loc.destination;
  const jobs = [
    { server: 'Expedia', tool: 'search_hotels', input: exRoom, parse: 'parseExpedia', perRoom: oneRoom },
    { server: 'Expedia', tool: 'search_hotels', input: exCheap, parse: 'parseExpedia', perRoom: oneRoom },
    { server: 'Expedia', tool: 'search_hotels', input: exVr, parse: 'parseExpedia', arg: 'Vacation rental on Expedia' },
    { server: 'Booking.com', tool: 'accommodations_search', input: bk, parse: 'parseBooking' },
    (function () {
      // Tripadvisor finds a place by name. When it does not know the place the map found, it returns nothing, so the destination alone is asked next.
      const ta = function (byPlace) { return Object.assign({ location: byPlace ? nearText + ', ' + loc.destination : loc.destination, checkIn: q.check_in, checkOut: q.check_out, limit: 20, sortBy: byPlace ? 'DISTANCE' : 'BEST_VALUE', pricingMode: 'QUICK', mcpServerVersion: { version: 'V2026_0327' }, requestContext: { clientType: 'DESKTOP', userAgent: 'roam-stays/1.0' } }, party.tripadvisor(q)); };
      return { server: 'Tripadvisor', tool: 'search_hotels', input: ta(near), retry: near ? ta(false) : null, parse: 'parseTripadvisor' };
    })()
  ];
  // Expedia is asked the same way, through its kitchen amenity, for hotels and for vacation rentals.
  if (q.kitchen) {
    jobs.push({ server: 'Expedia', tool: 'search_hotels', input: Object.assign({}, exRoom, { amenities: ['KITCHEN'] }), parse: 'parseExpedia', perRoom: oneRoom, kit: 'Expedia' });
    jobs.push({ server: 'Expedia', tool: 'search_hotels', input: Object.assign({}, exVr, { amenities: ['KITCHEN'] }), parse: 'parseExpedia', arg: 'Vacation rental on Expedia', kit: 'Expedia' });
  }
  if (geo) {
    const trv = Object.assign({ latitude: loc.lat, longitude: loc.lng, arrival: q.check_in, departure: q.check_out, country: 'US', currency: 'USD', language: 'EN_US' }, party.trivago(q));
    jobs.push({ server: 'Trivago', tool: 'trivago-accommodation-radius-search', input: trv, parse: 'parseTrivago' });
    // A kitchen is asked of Trivago through its own filter. The stays it returns are the ones it lists with a kitchen.
    if (q.kitchen) jobs.push({ server: 'Trivago', tool: 'trivago-accommodation-radius-search', input: Object.assign({}, trv, { filters: { kitchen: true } }), parse: 'parseTrivago', kit: 'Trivago' });
    const abR = lim ? Math.min(lim, 15) : 2, abH = abR / Math.SQRT2, dLat = abH / 69, dLng = abH / (69.17 * Math.cos(loc.lat * Math.PI / 180));
    const abBase = 'https://www.airbnb.com/s/' + encodeURIComponent(loc.destination) + '/homes?checkin=' + q.check_in + '&checkout=' + q.check_out + '&' + party.airbnb(q) + '&currency=USD&ne_lat=' + (loc.lat + dLat).toFixed(5) + '&ne_lng=' + (loc.lng + dLng).toFixed(5) + '&sw_lat=' + (loc.lat - dLat).toFixed(5) + '&sw_lng=' + (loc.lng - dLng).toFixed(5) + '&zoom=' + (abR <= 1.5 ? 14 : abR <= 3 ? 13 : abR <= 6 ? 12 : 11) + '&search_by_map=true';
    ['', '&cursor=' + encodeURIComponent(Buffer.from('{"section_offset":0,"items_offset":18,"version":1}').toString('base64'))].forEach(function (cur) {
      jobs.push({ server: 'Apify', tool: 'apify--web-fetch', input: { method: 'GET', path: '/', query: { url: abBase + cur, formats: ['markdown'], wait: 8000 } }, parse: 'parseAirbnbPage', arg: abR });
    });
  }
  return jobs;
}

async function search(q) {
  q = party.fill(q);
  const core = makeCore({ checkin: q.check_in, checkout: q.check_out, guests: q.party, airbnb: party.airbnb(q) });
  const found = await locate(q.city, q.near, q.centre, q.point);
  const loc = found || { destination: q.city, anchor: q.near || q.city, lat: NaN, lng: NaN, anchorFound: false, anchor_state: q.near ? 'missing' : 'centre', anchor_typed: q.near || '', anchor_label: '', anchor_kind: '', centre: null, candidates: [] };
  // A typed place that was not found is never replaced by the centre: the search still covers the destination, and no distance to the place is given.
  const measured = loc.anchor_state !== 'missing';
  const mid = loc.centre || null;
  const geo = isFinite(loc.lat) && isFinite(loc.lng);
  const on = available();
  const wanted = q.sources && q.sources.length ? q.sources : null;
  const all = jobsFor(q, loc, geo);
  const jobs = all.filter(function (j) { return on.indexOf(j.server) >= 0 && (!wanted || wanted.indexOf(shown(j.server)) >= 0); });

  const out = await Promise.all(jobs.map(function (j) {
    const read = function (payload) { try { const rows = core[j.parse](payload, j.arg); rows.forEach(function (o) { const w = j.kit ? { state: 'own' } : (j.server === 'Booking.com' || j.server === 'Trivago') ? kitchen.inWords(o.amen) : null; if (w && w.state === 'own') o.kit = [shown(j.server)]; }); if (j.perRoom > 1) rows.forEach(function (o) { if (!o.rental) o.prices.forEach(function (p) { p.perRoom = j.perRoom; }); }); return rows; } catch (e) { return []; } };
    const failed = function (e) { return { name: shown(j.server), ok: false, code: (e && e.code) || 'failed', message: (e && e.message) || '' }; };
    const again = function (first) { return callTool(j.server, j.tool, j.retry, 30000).then(function (payload) { return { name: shown(j.server), ok: true, rows: read(payload) }; }, function () { return first; }); };
    return callTool(j.server, j.tool, j.input, 42000).then(function (payload) {
      const first = { name: shown(j.server), ok: true, rows: read(payload) };
      return first.rows.length || !j.retry ? first : again(first);
    }, function (e) { return j.retry ? again(failed(e)) : failed(e); });
  }));

  const list = [], by = {};
  out.forEach(function (r) {
    const s = by[r.name] || (by[r.name] = { name: r.name, ok: false, count: 0, seen: {} });
    if (!r.ok) { if (!s.ok) s.error = { code: r.code, message: r.message }; return; }
    let rows = r.rows;
    if (geo) rows = rows.filter(function (x) { const m = core.milesBetween(loc.lat, loc.lng, x.lat, x.lng); return m == null || m <= 15; });
    s.ok = true; delete s.error;
    rows.forEach(function (x) { const k = core.normName(x.name); if (!s.seen[k]) { s.seen[k] = 1; s.count++; } });
    core.mergeInto(list, rows);
  });
  const sources = Object.keys(by).map(function (k) { const s = by[k]; delete s.seen; return s; });
  ['Expedia', 'Booking.com', 'Trivago', 'Tripadvisor', 'Airbnb'].forEach(function (n) {
    if (by[n] || (wanted && wanted.indexOf(n) < 0)) return;
    const server = n === 'Airbnb' ? 'Apify' : n;
    if (on.indexOf(server) < 0) sources.push({ name: n, ok: false, count: 0, error: { code: 'not_connected', message: n + ' is not connected in this version yet.' } });
    else sources.push({ name: n, ok: false, count: 0, error: { code: 'not_located', message: n + ' was skipped because the place could not be located on a map.' } });
  });

  let stays = list.map(function (o) {
    const miles = geo ? core.milesBetween(loc.lat, loc.lng, o.lat, o.lng) : null;
    const low = lowest(o.prices);
    return {
      name: o.name,
      type: o.kind || (o.rental ? 'Rental' : 'Hotel'),
      rental: !!o.rental,
      guest_rating: o.rating || null,
      rating_scale: o.scale === 5 ? 5 : 10,
      reviews: o.reviews || null,
      district: o.district || '',
      latitude: isFinite(o.lat) ? o.lat : null,
      longitude: isFinite(o.lng) ? o.lng : null,
      miles_to_anchor: miles == null || !measured ? null : Math.round(miles * 10) / 10,
      miles_to_centre: mid ? round1(core.milesBetween(mid.lat, mid.lng, o.lat, o.lng)) : null,
      // Sellers that place one stay in different spots: its position is then not relied on.
      position_spread_miles: spread(core, o.pos),
      position_disputed: (spread(core, o.pos) || 0) > 0.3,
      booking_property_id: sellerId(core, o, 'Booking.com'),
      booking_search_usd: sellerListed(core, o, 'Booking.com'),
      within_miles_of_anchor: miles == null && o.within ? o.within : null,
      facilities: o.amen || [],
      // The sellers that list a kitchen at this stay, by their own filter or their own words. It says nothing about one room.
      kitchen_listed_by: o.kit || [],
      image: o.img || '',
      lowest: low ? price(low) : null,
      prices: o.prices.filter(function (p) { return p.total > 0; }).sort(function (a, b) { return whole(a) - whole(b); }).map(price)
    };
  }).filter(function (s) { return s.lowest; });
  if (q.within_miles) stays = stays.filter(function (s) { return s.miles_to_anchor == null || s.miles_to_anchor <= q.within_miles; });
  stays.sort(function (a, b) { return (a.lowest.stay_total_usd || a.lowest.total_usd) - (b.lowest.stay_total_usd || b.lowest.total_usd); });
  const total = stays.length;
  if (q.limit) stays = stays.slice(0, q.limit);
  stays.forEach(function (s, i) { s.id = 's' + (i + 1); });
  // A recommendation from the traveller's circle is a label on the stay. It is added after the order is set, so it cannot change it.
  const circle = require('./circle'), labelled = circle.attach(stays), circleState = circle.state();

  return {
    mode: 'test',
    query: { city: q.city, near: q.near || '', check_in: q.check_in, check_out: q.check_out, nights: core.nights(), guests: q.party, party: party.stated(q), kitchen: !!q.kitchen, within_miles: q.within_miles || null },
    place: {
      destination: loc.destination, anchor: loc.anchor, latitude: geo ? loc.lat : null, longitude: geo ? loc.lng : null, located: geo,
      anchor_typed: loc.anchor_typed || '', anchor_state: loc.anchor_state || 'centre', anchor_label: loc.anchor_label || '', anchor_kind: loc.anchor_kind || '',
      anchor_candidates: loc.candidates || [], centre: mid ? { latitude: mid.lat, longitude: mid.lng } : null
    },
    searched_at: new Date().toISOString(),
    sources: sources,
    stays_found: total,
    recommendations: Object.assign({}, circleState, { labelled: labelled }),
    stays: stays
  };
}

module.exports = { search: search };
