'use strict';
// The quote step: recheck one stay across its sellers before the traveller decides.
// The search gives each site's headline price, which is the cheapest room of any kind.
// A quote lists every seller's price for the stay, and names the room, its bathroom, its cancellation
// deadline and its booking link wherever the seller states them. Each seller is checked on its own:
// one that fails is reported and the others still answer.
const { callTool, available } = require('./mcp');
const party = require('./party');
const kitchen = require('./kitchen');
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

// How far apart two sellers may place one stay and still mean the same building, and how far from the
// place searched a property may be and still belong to this search. Both in miles.
const SAME_PLACE_MILES = 0.6;
const SEARCH_AREA_MILES = 15;

// Whether a property a seller returned stands where this stay stands. A name is never enough.
//   ok: true   the seller's position agrees with the stay's own position, or lies inside the area searched.
//   ok: false  the seller's property is somewhere else, so it is another property with the same name.
//   ok: null   there is no position to compare, so the match is not confirmed.
function placed(q, core, lat, lng) {
  lat = Number(lat); lng = Number(lng);
  if (!isFinite(lat) || !isFinite(lng)) return { ok: null, basis: 'none', miles: null };
  if (q.at) {
    const m = core.milesBetween(q.at.lat, q.at.lng, lat, lng);
    if (m != null) return { ok: m <= SAME_PLACE_MILES, basis: 'stay', miles: Math.round(m * 10) / 10 };
  }
  if (q.anchor) {
    const m = core.milesBetween(q.anchor.lat, q.anchor.lng, lat, lng);
    if (m != null) return { ok: m <= SEARCH_AREA_MILES, basis: 'anchor', miles: Math.round(m * 10) / 10 };
  }
  return { ok: null, basis: 'none', miles: null };
}

// How many guests a Booking.com rate is priced for. Booking.com gives one room at several prices, one for each
// number of guests, and marks each with a block code: room, policy, guests, meal plan. Null when the code is absent.
function guestCode(url) {
  const m = /[?&]highlighted_blocks=\d+_\d+_(\d+)_/.exec(String(url || ''));
  return m ? Number(m[1]) : null;
}
function pricedFor(url) {
  const n = guestCode(url);
  return n > 0 && n <= 30 ? n : null;
}
// A code of 0 in the guests position marks the room's own rate: on Booking.com's page it is sold for as many
// guests as the room holds ("Max. people" equals the room's limit). Read on the pages of three properties,
// not taken from Booking.com's documentation. It is kept apart from a stated guest count for that reason.
function fullRoom(url) { return guestCode(url) === 0; }
// One bed sold in a room shared with other guests. A bathroom inside that room is shared with them,
// whatever the facility list calls it.
function dormBed(name) { return /^\s*bed in\b/i.test(name) && /\bdorm/i.test(name); }

// Booking.com's room list names each room but carries no bed line. Its answer service does state the beds, one
// question for the whole property. It is asked only when the traveller wants a bed size.
// The answer is written text. A room's beds are taken from it only when a line names that room exactly and every
// word of the line is a count and a bed kind. A line that hedges, offers a choice, or holds anything else is not used.
// The answer service names beds one size above Booking.com's own US page: its "king" is the page's "queen",
// its "super king" is the page's "king", its "single" is the page's "twin". Seen on four properties. The page's words are shown.
const BED_QUESTION = 'For each room type at this property, what beds does the room have (bed type and number of beds)? List every room type by its name.';
const BED_AS_ON_PAGE = { 'super king': 'king', king: 'queen', queen: 'queen', double: 'double', single: 'twin', twin: 'twin', bunk: 'bunk', sofa: 'sofa' };
function plainName(v) { return String(v == null ? '' : v).toLowerCase().replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim(); }
function bedsInLine(value) {
  const v = String(value || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (!v || v.length > 120) return null;
  if (/\bor\b|\bnot\b|n['’]t\b|unknown|unclear|\bmay\b|\bvar(?:y|ies)\b|request|extra|\?/.test(v)) return null;
  const items = [];
  const rest = v.replace(/(\d{1,2})\s+(super[- ]?king|king|queen|double|single|twin|bunk|sofa)(?:[- ]sized?)?\s+beds?/g, function (all, n, kind) {
    items.push({ count: Number(n), kind: BED_AS_ON_PAGE[kind.replace('-', ' ')] });
    return ' ';
  }).replace(/\band\b|[,.;&+]/g, ' ').trim();
  if (rest || !items.length || items.some(function (x) { return !(x.count >= 1 && x.count <= 12); })) return null;
  const kinds = items.map(function (x) { return x.kind; });
  return {
    beds: items.map(function (x) { return x.count + ' ' + x.kind + (x.count === 1 ? ' bed' : ' beds'); }),
    queen_or_larger: kinds.some(function (k) { return k === 'king' || k === 'queen'; }) ? true : (kinds.some(function (k) { return k === 'double'; }) ? null : false)
  };
}
function bedsFromAnswer(answer, names) {
  const wanted = {}, out = {};
  names.forEach(function (n) { const k = plainName(n); if (k) wanted[k] = (wanted[k] || 0) + 1; });
  const seen = {};
  String(answer || '').slice(0, 8000).split(/\r?\n/).forEach(function (raw) {
    const line = raw.replace(/\*\*/g, '').replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '').trim();
    if (!line) return;
    let label = '', value = '';
    if (line.indexOf('|') >= 0) {
      const cells = line.split('|').map(function (c) { return c.trim(); }).filter(Boolean);
      if (cells.length !== 2) return;
      label = plainName(cells[0]); value = cells[1];
    } else {
      const low = plainName(line);
      Object.keys(wanted).forEach(function (k) { if (low.indexOf(k + ':') === 0 && k.length > label.length) { label = k; value = low.slice(k.length + 1); } });
    }
    if (!label || wanted[label] !== 1) return;   // a name that two rooms share cannot be told apart
    seen[label] = (seen[label] || 0) + 1;
    const beds = bedsInLine(value);
    if (beds) out[label] = beds;
  });
  Object.keys(seen).forEach(function (k) { if (seen[k] !== 1) delete out[k]; });   // a room answered twice is not used
  return out;
}

// Booking.com: the only seller that answers room by room.
// The rooms are opened by Booking.com's own property number, never by name. The number comes from the search,
// where Booking.com gave it together with the position the stay is measured from. When the search did not give
// one, the property is looked up by name and accepted only when Booking.com places it where the stay stands.
// Booking.com's three cancellation terms, in the words its own page uses. Its page shows a rate marked special_conditions
// as "Non-refundable" on some properties and "Partially refundable" on others, and nothing in the answer says which,
// so both are named. One is never chosen for the traveller.
const CANCEL = { free_cancellation: 'Free cancellation', non_refundable: 'Non-refundable', special_conditions: 'Non-refundable or partially refundable' };
// Tax is never estimated. Booking.com's search gives the price it shows before the charges added at payment, and its
// room totals are the full amount. Where the lowest room total for these guests stands above that search price, both
// figures are the seller's own, and the room totals are marked as including tax, with the two figures given.
// A gap wider than this is more likely a different room than tax, and is left unstated.
const TAX_GAP_MAX = 1.6;
async function fromBooking(q, core, same) {
  const base = Object.assign(party.booking(q), { checkin_date: q.check_in, checkout_date: q.check_out, user_country_code: 'us', user_locale: 'en-us', currency: 'USD' });
  const missing = function (e) { return e && e.code === 'tool_error' && /404|not found|no result/i.test(String(e.message)); };
  // Booking.com answers a search by name with an error when nothing under that name has a room for the dates.
  const soldOut = function (e) { return e && e.code === 'tool_error' && /no[_ ]availability/i.test(String(e.message)); };
  const identity = { seller: 'Booking.com', state: 'not_found', by: '', property_id: null, miles_apart: null, basis: '', found_in: '' };
  const empty = function (note) { return { matched_name: '', name_matches: false, property_url: '', rooms: [], offers: [], notes: note ? [note] : [], identity: identity }; };
  let id = q.booking_id > 0 ? q.booking_id : 0;
  let listed = id && q.booking_listed > 0 ? q.booking_listed : 0;   // Booking.com's search price for this property, these dates and guests
  if (id) { identity.state = 'confirmed'; identity.by = 'seller_id'; identity.property_id = id; }
  else {
    // Looked up by name, with the city. Every property Booking.com returns is then checked for where it stands.
    const bare = q.name.replace(/^(?:(?:les|le|la|the)\s+|l['’]\s*)/i, '').trim();
    const names = [q.name]; if (bare && bare !== q.name) names.push(bare);
    let found = [];
    try {
      const p = await callTool('Booking.com', 'accommodations_search', Object.assign({ hotel_names: names.map(function (n) { return n.slice(0, 100); }) }, q.city ? { destination: q.city } : {}, base), 15000);
      found = (Array.isArray(p && p.accommodations) ? p.accommodations : []).filter(function (x) { return x && Number(x.id) > 0 && same(x.name); });
    } catch (e) {
      if (soldOut(e)) { identity.state = 'none_available'; return empty('Booking.com shows no available room under this name for these dates, so its room is not checked.'); }
      if (!missing(e)) throw e;
    }
    if (!found.length) return empty('Booking.com does not list a property with this name, so its room is not checked.');
    const seen = found.map(function (x) {
      const l = x.location || {}, c = l.coordinates || {};
      const pr = x.price || {};
      return { id: Number(x.id), city: text(l.city_name, 60), where: placed(q, core, c.latitude, c.longitude), listed: (!pr.currency || pr.currency === 'USD') && Number(pr.book) > 0 ? Number(pr.book) : 0 };
    });
    const here = seen.filter(function (x) { return x.where.ok === true; }).sort(function (a, b) { return a.where.miles - b.where.miles; })[0];
    const unsure = seen.filter(function (x) { return x.where.ok === null; })[0];
    const away = seen.filter(function (x) { return x.where.ok === false; }).sort(function (a, b) { return a.where.miles - b.where.miles; })[0];
    if (here) { id = here.id; identity.state = 'confirmed'; identity.by = 'name_and_position'; identity.property_id = id; identity.miles_apart = here.where.miles; identity.basis = here.where.basis; identity.found_in = here.city; listed = here.listed; }
    else if (unsure) { id = unsure.id; listed = unsure.listed; identity.state = 'unconfirmed'; identity.by = 'name'; identity.property_id = id; identity.found_in = unsure.city; }
    else {
      // A property with this name, somewhere else. Its rooms and prices belong to another building and are not used.
      identity.state = 'elsewhere'; identity.by = 'name'; identity.miles_apart = away.where.miles; identity.basis = away.where.basis; identity.found_in = away.city;
      return empty('Booking.com lists a property with this name' + (away.city ? ' in ' + away.city : '') + ', ' + Math.round(away.where.miles) + ' miles from ' + (away.where.basis === 'stay' ? 'this stay' : 'the place searched') + '. It is a different property, so its rooms and prices are not used.');
    }
  }
  let payload = null;
  // The beds are asked for at the same moment as the rooms, so the traveller does not wait twice. A failure here never loses the rooms.
  // A failure is kept apart from an answer that does not state the beds: not reached is not the same as not stated.
  const bedsAsked = q.beds ? callTool('Booking.com', 'answer_property_qa_by_ids_v2', { hotel_ids: [id], user_locale: 'en-us', user_question: BED_QUESTION }, 15000).then(function (p) { return { answer: text(p && p.answer, 8000), error: '' }; }, function (e) { return { answer: '', error: text((e && e.code) || 'failed', 40), detail: text(e && e.message, 160) }; }) : Promise.resolve(null);
  try { payload = await callTool('Booking.com', 'accommodations_room_search', Object.assign({ accommodation_id: id }, base), 15000); } catch (e) { if (!missing(e) && !soldOut(e)) throw e; }
  const out = { matched_name: text(payload && payload.property_name, 120), name_matches: false, property_url: link(payload && payload.property_url), rooms: [], offers: [], notes: [], identity: identity };
  out.name_matches = same(out.matched_name);

  (Array.isArray(payload && payload.rooms) ? payload.rooms : []).forEach(function (r) {
    r = r || {};
    const facilities = (Array.isArray(r.facilities) ? r.facilities : []).map(function (f) { return text(f, 60); }).filter(Boolean).slice(0, 40);
    const all = (Array.isArray(r.rates) ? r.rates : []).map(function (x) {
      x = x || {};
      if (x.currency && x.currency !== 'USD') return null;
      const total = Number(x.price_total);
      if (!(total > 0)) return null;
      const said = CANCEL[x.cancellation_type] || null, free = x.cancellation_type === 'free_cancellation';
      return {
        total_usd: money(total),
        tax_included: null,
        cancellation: said,
        free_cancellation: said ? free : null,
        free_cancellation_until: free && x.free_cancellation_until ? text(x.free_cancellation_until, 40) : null,
        meal_plan: text(x.meal_plan, 60) || null,
        rooms_left: Number(x.availability_count) > 0 ? Number(x.availability_count) : null,
        priced_for_guests: pricedFor(x.checkout_url),
        full_room: fullRoom(x.checkout_url),
        url: link(x.checkout_url)
      };
    }).filter(Boolean).sort(function (m, n) { return m.total_usd - n.total_usd; });
    if (!all.length) return;
    // A rate priced for fewer guests than are travelling is not the price of this stay. Where Booking.com
    // prices the room for everyone, only those rates are kept. Where it does not, the rates stay and say so.
    // A full-room rate counts as priced for everyone when the room itself holds everyone.
    const cap = Number(r.max_occupancy) > 0 ? Number(r.max_occupancy) : null;
    const whole = all.filter(function (x) { return (x.priced_for_guests != null && x.priced_for_guests >= q.guests) || (x.full_room && cap != null && cap >= q.guests); });
    const rates = whole.length ? whole : all;
    const name = text(r.name, 120);
    const bath = privateBathroom(facilities);
    out.rooms.push({
      room: name,
      bed_from_name: bedFromName(name),
      private_bathroom: bath === true && dormBed(name) ? false : bath,
      size_sqm: Number(r.size_sqm) > 0 ? Number(r.size_sqm) : null,
      max_occupancy: cap,
      facilities: facilities,
      // Booking.com's own room facilities: 'own', 'shared', or null when it names no kitchen for this room.
      kitchen: (kitchen.inWords(facilities) || {}).state || null,
      kitchen_words: (kitchen.inWords(facilities) || {}).words || null,
      rates: rates
    });
  });
  const asked = await bedsAsked;
  const stated = bedsFromAnswer(asked ? asked.answer : '', out.rooms.map(function (r) { return r.room; }));
  out.rooms.forEach(function (r) {
    const b = stated[plainName(r.room)] || null;
    r.beds = b ? b.beds : null;
    r.queen_or_larger = b ? b.queen_or_larger : null;
    r.bed_source = b ? 'booking_answers' : (r.bed_from_name ? 'room_name' : null);
  });
  if (asked && out.rooms.length) {
    const n = out.rooms.filter(function (r) { return r.beds; }).length;
    // What became of the question, for the record: read, not reached, or answered without a usable line.
    out.beds_answer = { state: asked.error ? 'not_reached' : n ? 'read' : 'not_stated', rooms_with_beds: n, error: asked.error || null, detail: asked.error ? asked.detail : null, answer_start: !asked.error && !n ? asked.answer.slice(0, 240) : null };
    out.notes.push(asked.error ? 'Booking.com’s answer service could not be reached this time, so a bed is given only where the room name says it.'
      : n ? 'The beds for ' + (n === out.rooms.length ? 'these rooms' : n + ' of these ' + out.rooms.length + ' rooms') + ' come from Booking.com’s answers about this property. Its room list names the room but not the bed.'
      : 'Booking.com’s answers about this property did not state the beds, so a bed is given only where the room name says it.');
  }
  out.rooms.sort(function (m, n) { return m.rates[0].total_usd - n.rates[0].total_usd; });
  const forAll = [];
  out.rooms.forEach(function (r) { r.rates.forEach(function (x) { if (x.priced_for_guests != null && x.priced_for_guests >= q.guests) forAll.push(x.total_usd); }); });
  const lowTotal = forAll.length ? Math.min.apply(null, forAll) : 0;
  // With more than one room the search price is for all the rooms and each room total is for one, so the two are not
  // compared and nothing is said about tax.
  if (q.rooms > 1) {
    listed = 0;
    out.per_room = true;
    out.rooms.forEach(function (r) { r.rates.forEach(function (x) { x.per_room = true; }); });
    out.notes.push('Booking.com’s room list prices one room at a time. Each total here is for one room for ' + q.guests + ' guest' + (q.guests === 1 ? '' : 's') + '; you asked for ' + q.rooms + ' rooms.');
  }
  if (listed > 0 && lowTotal > listed * 1.005 && lowTotal - listed >= 1 && lowTotal <= listed * TAX_GAP_MAX) {
    out.tax = { seller: 'Booking.com', basis: 'calculated', before_tax_usd: money(listed), with_tax_usd: lowTotal };
    out.rooms.forEach(function (r) { r.rates.forEach(function (x) { x.tax_included = true; }); });
    out.notes.push('Booking.com’s room totals here include tax: its search shows US$' + money(listed) + ' before tax, and its lowest room total for these guests is US$' + lowTotal + '.');
  }
  out.rooms.forEach(function (r) {
    const x = r.rates[0];
    out.offers.push({ seller: 'Booking.com', found_on: 'Booking.com', level: 'room', room: r.room, bed_from_name: r.bed_from_name, private_bathroom: r.private_bathroom, total_usd: x.total_usd, tax_included: x.tax_included, cancellation: x.cancellation, free_cancellation: x.free_cancellation, free_cancellation_until: x.free_cancellation_until, meal_plan: x.meal_plan, terms: [], url: x.url, per_room: q.rooms > 1 ? true : undefined, rooms_left: x.rooms_left == null ? null : x.rooms_left });
  });
  if (!out.matched_name) out.notes.push('Booking.com returned no rooms for this property.');
  if (identity.state === 'unconfirmed') out.notes.push('Booking.com gave no position for this property, so it is matched by name only. Its position is not confirmed.');
  if (out.matched_name && !out.rooms.length) out.notes.push('Booking.com returned no room available for these dates and guests.');
  return out;
}

// Trivago: one line per seller it lists for the stay. It names the seller and the terms, not the room.
async function fromTrivago(q, core, same, place) {
  // Trivago is asked for the whole party and every room, so its price and its link are for all of them.
  const payload = await callTool('Trivago', 'trivago-accommodation-search', Object.assign({
    query: q.name, arrival: q.check_in, departure: q.check_out,
    country: 'US', currency: 'USD', language: 'EN_US'
  }, party.trivago(q)), 30000);
  const out = { matched_name: '', name_matches: false, property_url: '', offers: [], notes: [] };
  place = await place;
  const list = (Array.isArray(payload && payload.accommodations) ? payload.accommodations : []).filter(function (x) {
    if (!x || !same(x.accommodation_name)) return false;
    const w = placed(q, core, x.latitude, x.longitude);
    if (w.ok !== null) return w.ok;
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
      cancellation: /non-?refundable/.test(all) ? 'Non-refundable' : (/free cancellation/.test(all) ? 'Free cancellation' : null),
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
  // Expedia has no rooms field. With more than one room it is asked for one room, and its price is marked as one room's.
  // A whole place (a vacation rental) is one place for everyone: it is asked for the whole party, as the search asked, and its price is the stay's.
  const place = q.whole_place === true;
  const payload = await callTool('Expedia', 'search_hotels', Object.assign({
    destination: q.city, check_in_date: q.check_in, check_out_date: q.check_out, limit: 8,
    query_text: q.name, user_locale: 'en-US', user_location: { country: 'US' },
    client_device_info: { device_type: 'desktop', agent_name: 'ClaudeAI' }
  }, place ? Object.assign(party.expediaPlace(q), { property_types: ['VR'] }) : party.expediaRoom(q)), 40000);
  const out = { matched_name: '', name_matches: false, property_url: '', offers: [], notes: [] };
  // The same name in another place is another property: where Expedia gives a position, it has to agree.
  const hit = (Array.isArray(payload && payload.data) ? payload.data : []).filter(function (x) { return x && same(x.hotel_name) && (!x.currency || x.currency === 'USD') && placed(q, core, (x.geo_location || {}).latitude, (x.geo_location || {}).longitude).ok !== false; })[0];
  if (!hit) { out.notes.push('Expedia did not return a stay with this name in ' + q.city + ' for these dates.'); return out; }
  out.matched_name = text(hit.hotel_name, 120);
  out.name_matches = true;
  out.property_url = link(hit.url);
  const total = Number(hit.total_price);
  if (total > 0) {
    const said = String(hit.tax_and_fee_clarify_message || '');
    out.offers.push({ seller: 'Expedia', found_on: 'Expedia', level: 'stay', room: null, bed_from_name: null, private_bathroom: null, total_usd: money(total), tax_included: /tax/i.test(said) ? true : null, free_cancellation: null, free_cancellation_until: null, meal_plan: null, terms: said ? [text(said, 60)] : [], url: out.property_url });
    if (q.rooms > 1 && !place) { out.offers[0].per_room = true; out.notes.push('Expedia prices one room at a time. Its total here is for one room for ' + q.guests + ' guests; you asked for ' + q.rooms + ' rooms.'); }
  } else out.notes.push('Expedia lists this stay but gave no price for these dates and guests.');
  return out;
}

// Airbnb: one listing is one place to stay, so the listing is the room. It is opened by Airbnb's own listing number,
// which the search gave. What it holds, its beds and its bathroom are read from the listing page. The price is not
// read again here: the listing page does not carry it in the same form, so the search's total stands.
async function fromAirbnb(q, core) {
  const url = 'https://www.airbnb.com/rooms/' + q.airbnb_id + '?check_in=' + q.check_in + '&check_out=' + q.check_out + '&' + party.airbnb(q);
  const payload = await callTool('Apify', 'apify--web-fetch', { method: 'GET', path: '/', query: { url: url, formats: ['raw'] } }, 30000);
  const l = payload && payload.airbnb_listing;
  const out = { matched_name: '', name_matches: false, property_url: url, offers: [], notes: [], airbnb: null };
  if (!l || l.rid !== q.airbnb_id) { out.notes.push('Airbnb returned a different listing from the one asked for, so its room is not checked.'); return out; }
  // The listing is the one the search returned, by number. Its position is still compared, and a listing somewhere else is not used.
  const where = placed(q, core, l.lat, l.lng);
  if (where.ok === false) { out.notes.push('Airbnb places this listing ' + Math.round(where.miles) + ' miles from ' + (where.basis === 'stay' ? 'this stay' : 'the place searched') + ', so its room is not checked.'); return out; }
  out.matched_name = text(l.title, 120);
  out.name_matches = true;
  out.airbnb = {
    listing_id: l.rid, url: url, title: text(l.title, 140), kind: text(l.kind, 60), space: l.space,
    max_guests: l.max_guests, holds_party: l.max_guests == null ? null : l.max_guests >= q.party,
    bedrooms: l.bedrooms, bathrooms: l.bathrooms, private_bathroom: l.private_bathroom, bathroom_basis: l.bathroom_basis,
    kitchen: l.kitchen === true ? true : l.kitchen === false ? false : null,
    beds: l.beds, bed_kinds: l.bed_kinds, queen_or_larger: l.queen_or_larger, sleeping: l.sleeping, overview: l.overview
  };
  if (l.max_guests != null && l.max_guests < q.party) out.notes.push('This Airbnb listing holds ' + l.max_guests + ' guest' + (l.max_guests === 1 ? '' : 's') + ', fewer than the ' + q.party + ' travelling.');
  if (!l.beds.length) out.notes.push('This Airbnb listing does not state its beds.');
  out.notes.push('Airbnb’s cancellation terms are not on the listing page Roam reads. They are shown at Airbnb before payment.');
  return out;
}

// Each check names the seller. `server` is the connection it needs, where that has another name, and `when` says
// whether the check applies to this stay at all.
const CHECKS = [
  { name: 'Booking.com', run: fromBooking },
  { name: 'Trivago', run: fromTrivago },
  { name: 'Expedia', run: fromExpedia },
  { name: 'Airbnb', server: 'Apify', run: fromAirbnb, when: function (q) { return !!q.airbnb_id; } }
];
// Why a seller's room cannot be checked, in the seller's own terms. These are limits of what each seller answers, not faults.
const ROOM_LIMITS = {
  'Expedia': 'Expedia gives one total for the stay and does not name the room behind it.',
  'Trivago': 'Trivago names the seller and its terms for each price, and does not name the room.',
  'Tripadvisor': 'Tripadvisor gives one price for the stay and names neither the room nor, in most cases, the seller.'
};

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
  q = party.fill(q);
  const core = makeCore({ checkin: q.check_in, checkout: q.check_out, guests: q.party, airbnb: party.airbnb(q) });
  const want = core.normName(q.name);
  const same = function (other) {
    const b = core.normName(other);
    return !!want && !!b && (want === b || want.indexOf(b) >= 0 || b.indexOf(want) >= 0);
  };
  const on = available();
  const wanted = Array.isArray(q.sellers) && q.sellers.length ? q.sellers : null;
  const checks = CHECKS.filter(function (c) { return (!wanted || wanted.indexOf(c.name) >= 0) && (!c.when || c.when(q)); });
  const ready = checks.filter(function (c) { return on.indexOf(c.server || c.name) >= 0; });
  if (!ready.length) throw fail('not_connected', 'None of the sellers asked for is connected in this version yet.');

  // Where the city is, so a stay of the same name in another city is not taken for this one.
  // The lookup runs alongside the seller checks, and only Trivago waits for it.
  const place = q.city ? locate(q.city, '').then(function (l) { return l && isFinite(l.lat) && isFinite(l.lng) ? l : null; }, function () { return null; }) : Promise.resolve(null);

  const done = await Promise.all(ready.map(function (c) {
    return c.run(q, core, same, place).then(function (r) { return { name: c.name, r: r }; }, function (e) { return { name: c.name, e: e }; });
  }));

  const out = {
    mode: 'test',
    query: { name: q.name, city: q.city, check_in: q.check_in, check_out: q.check_out, nights: core.nights(), guests: q.party, party: party.stated(q) },
    quoted_at: new Date().toISOString(),
    sources: [],
    offers: [],
    lowest: null,
    lowest_with_tax: null,
    rooms_source: 'Booking.com',
    rooms: [],
    airbnb: null,
    room_limits: ROOM_LIMITS,
    identity: null,
    notes: []
  };
  checks.forEach(function (c) {
    const d = done.filter(function (x) { return x.name === c.name; })[0];
    if (!d) { out.sources.push({ name: c.name, ok: false, matched_name: '', name_matches: false, property_url: '', offers: 0, error: { code: 'not_connected', message: c.name + ' is not connected in this version yet.' } }); return; }
    if (d.e) { out.sources.push({ name: c.name, ok: false, matched_name: '', name_matches: false, property_url: '', offers: 0, error: { code: d.e.code || 'failed', message: text(d.e.message, 200) || 'The check failed.' } }); return; }
    out.sources.push({ name: c.name, ok: true, matched_name: d.r.matched_name, name_matches: d.r.name_matches, property_url: d.r.property_url, offers: d.r.offers.length });
    out.offers = out.offers.concat(d.r.offers);
    if (d.r.rooms) out.rooms = d.r.rooms;
    if (d.r.identity) out.identity = d.r.identity;
    if (d.r.tax) out.tax = d.r.tax;
    if (d.r.beds_answer) out.beds_answer = d.r.beds_answer;
    if (d.r.airbnb) out.airbnb = d.r.airbnb;
    out.notes = out.notes.concat(d.r.notes);
  });
  // A price for one room is ordered as the price of all the rooms asked for, and carries that figure beside the seller's own.
  out.offers.forEach(function (o) { if (o.per_room) o.stay_total_usd = money(o.total_usd * q.rooms); });
  out.rooms.forEach(function (r) { (r.rates || []).forEach(function (x) { if (x.per_room) x.stay_total_usd = money(x.total_usd * q.rooms); }); });
  out.offers.sort(function (m, n) { return (m.stay_total_usd || m.total_usd) - (n.stay_total_usd || n.total_usd); });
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
  const silent = out.offers.filter(function (o) { return o.tax_included === null; }).map(function (o) { return o.seller; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
  if (silent.length) out.notes.push((silent.length > 4 ? silent.slice(0, 4).join(', ') + ' and others' : silent.join(', ')) + (silent.length === 1 ? ' does' : ' do') + ' not say whether tax is in the total. Treat those totals as before tax until the checkout page confirms it.');
  if (out.offers.some(function (o) { return o.level === 'stay'; })) out.notes.push('Only Booking.com names the room' + (out.airbnb ? ', and the Airbnb listing is one place read on its own page' : '') + '. The other sellers give one price for the stay, which is their cheapest room of any kind.');
  out.notes.push('Tripadvisor is not rechecked here: it returns one price without naming the seller. The stay’s own website is listed only when Trivago carries it.');
  return out;
}

module.exports = { quote: quote };
