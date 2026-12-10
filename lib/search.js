'use strict';
// One search across every connected source. Returns one list of stays, each with its prices by source.
const { callTool, available } = require('./mcp');
const { locate } = require('./locate');
const makeCore = require('./core');

const SHOWN = { Apify: 'Airbnb' };
function shown(server) { return SHOWN[server] || server; }

// The lowest price to rank a stay on: a tax-included price when there is one,
// unless a before-tax price is lower by more than 20 percent.
function lowest(prices) {
  const live = prices.filter(function (p) { return p.total > 0; });
  const incl = live.filter(function (p) { return p.tax; }).sort(function (a, b) { return a.total - b.total; });
  const pre = live.filter(function (p) { return !p.tax; }).sort(function (a, b) { return a.total - b.total; });
  const pool = incl.length && !(pre.length && pre[0].total * 1.2 < incl[0].total) ? incl : (pre.length ? pre : incl);
  return pool[0] || null;
}
function price(p) {
  return { source: p.source, total_usd: p.total, tax_included: !!p.tax, url: p.url || '', notes: p.attrs || [] };
}

function jobsFor(q, loc, geo) {
  const lim = q.within_miles;
  const exBase = { destination: loc.destination, check_in_date: q.check_in, check_out_date: q.check_out, adult_count: q.guests, limit: 25, query_text: 'hotels in ' + loc.destination, user_locale: 'en-US', user_location: { country: 'US' }, client_device_info: { device_type: 'desktop', agent_name: 'ClaudeAI' } };
  const exCheap = Object.assign({}, exBase, { sort_type: 'CHEAPEST', search_radius: lim ? Math.max(1, Math.ceil(lim)) : 8 });
  const exVr = Object.assign({}, exBase, { property_types: ['VR'], query_text: 'vacation rentals in ' + loc.destination });
  const bk = { checkin_date: q.check_in, checkout_date: q.check_out, number_of_adults: q.guests, number_of_rooms: 1, user_country_code: 'us', user_locale: 'en-us', currency: 'USD', user_query: 'Places to stay in ' + loc.destination };
  if (geo) bk.coordinates = { latitude: loc.lat, longitude: loc.lng, radius: lim ? Math.max(1, Math.ceil(lim * 1.61)) : 8 }; else bk.destination = loc.destination;
  const near = loc.anchor && loc.anchor !== loc.destination;
  const jobs = [
    { server: 'Expedia', tool: 'search_hotels', input: exBase, parse: 'parseExpedia' },
    { server: 'Expedia', tool: 'search_hotels', input: exCheap, parse: 'parseExpedia' },
    { server: 'Expedia', tool: 'search_hotels', input: exVr, parse: 'parseExpedia', arg: 'Vacation rental on Expedia' },
    { server: 'Booking.com', tool: 'accommodations_search', input: bk, parse: 'parseBooking' },
    { server: 'Tripadvisor', tool: 'search_hotels', input: { location: near ? loc.anchor + ', ' + loc.destination : loc.destination, checkIn: q.check_in, checkOut: q.check_out, guests: q.guests, rooms: 1, limit: 20, sortBy: near ? 'DISTANCE' : 'BEST_VALUE', pricingMode: 'QUICK', mcpServerVersion: { version: 'V2026_0327' }, requestContext: { clientType: 'DESKTOP', userAgent: 'roam-stays/1.0' } }, parse: 'parseTripadvisor' }
  ];
  if (geo) {
    jobs.push({ server: 'Trivago', tool: 'trivago-accommodation-radius-search', input: { latitude: loc.lat, longitude: loc.lng, arrival: q.check_in, departure: q.check_out, adults: q.guests, rooms: 1, country: 'US', currency: 'USD', language: 'EN_US' }, parse: 'parseTrivago' });
    const abR = lim ? Math.min(lim, 15) : 2, abH = abR / Math.SQRT2, dLat = abH / 69, dLng = abH / (69.17 * Math.cos(loc.lat * Math.PI / 180));
    const abBase = 'https://www.airbnb.com/s/' + encodeURIComponent(loc.destination) + '/homes?checkin=' + q.check_in + '&checkout=' + q.check_out + '&adults=' + q.guests + '&currency=USD&ne_lat=' + (loc.lat + dLat).toFixed(5) + '&ne_lng=' + (loc.lng + dLng).toFixed(5) + '&sw_lat=' + (loc.lat - dLat).toFixed(5) + '&sw_lng=' + (loc.lng - dLng).toFixed(5) + '&zoom=' + (abR <= 1.5 ? 14 : abR <= 3 ? 13 : abR <= 6 ? 12 : 11) + '&search_by_map=true';
    ['', '&cursor=' + encodeURIComponent(Buffer.from('{"section_offset":0,"items_offset":18,"version":1}').toString('base64'))].forEach(function (cur) {
      jobs.push({ server: 'Apify', tool: 'apify--web-fetch', input: { method: 'GET', path: '/', query: { url: abBase + cur, formats: ['markdown'], wait: 8000 } }, parse: 'parseAirbnbPage', arg: abR });
    });
  }
  return jobs;
}

async function search(q) {
  const core = makeCore({ checkin: q.check_in, checkout: q.check_out, guests: q.guests });
  const found = await locate(q.city, q.near, q.centre);
  const loc = found || { destination: q.city, anchor: q.near || q.city, lat: NaN, lng: NaN, anchorFound: false };
  const geo = isFinite(loc.lat) && isFinite(loc.lng);
  const on = available();
  const wanted = q.sources && q.sources.length ? q.sources : null;
  const all = jobsFor(q, loc, geo);
  const jobs = all.filter(function (j) { return on.indexOf(j.server) >= 0 && (!wanted || wanted.indexOf(shown(j.server)) >= 0); });

  const out = await Promise.all(jobs.map(function (j) {
    return callTool(j.server, j.tool, j.input, 42000).then(function (payload) {
      let rows = [];
      try { rows = core[j.parse](payload, j.arg); } catch (e) { rows = []; }
      return { name: shown(j.server), ok: true, rows: rows };
    }, function (e) { return { name: shown(j.server), ok: false, code: (e && e.code) || 'failed', message: (e && e.message) || '' }; });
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
      miles_to_anchor: miles == null ? null : Math.round(miles * 10) / 10,
      within_miles_of_anchor: miles == null && o.within ? o.within : null,
      facilities: o.amen || [],
      image: o.img || '',
      lowest: low ? price(low) : null,
      prices: o.prices.filter(function (p) { return p.total > 0; }).sort(function (a, b) { return a.total - b.total; }).map(price)
    };
  }).filter(function (s) { return s.lowest; });
  if (q.within_miles) stays = stays.filter(function (s) { return s.miles_to_anchor == null || s.miles_to_anchor <= q.within_miles; });
  stays.sort(function (a, b) { return a.lowest.total_usd - b.lowest.total_usd; });
  const total = stays.length;
  if (q.limit) stays = stays.slice(0, q.limit);
  stays.forEach(function (s, i) { s.id = 's' + (i + 1); });

  return {
    mode: 'test',
    query: { city: q.city, near: q.near || '', check_in: q.check_in, check_out: q.check_out, nights: core.nights(), guests: q.guests, within_miles: q.within_miles || null },
    place: { destination: loc.destination, anchor: loc.anchor, latitude: geo ? loc.lat : null, longitude: geo ? loc.lng : null, located: geo },
    searched_at: new Date().toISOString(),
    sources: sources,
    stays_found: total,
    stays: stays
  };
}

module.exports = { search: search };
