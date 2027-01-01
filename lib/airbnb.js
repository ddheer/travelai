'use strict';
// Reads the rentals out of an Airbnb search page. The page carries its results as data inside the HTML,
// so the page does not need to be opened in a browser, which keeps the search fast.

function text(v) { return typeof v === 'string' ? v : (v && typeof v.localizedStringWithTranslationPreference === 'string' ? v.localizedStringWithTranslationPreference : ''); }

function roomId(encoded) {
  try { const m = /:(\d+)$/.exec(Buffer.from(String(encoded || ''), 'base64').toString('utf8')); return m ? m[1] : ''; } catch (e) { return ''; }
}

function bodies(list) {
  return (Array.isArray(list) ? list : []).map(function (x) { return x && typeof x.body === 'string' ? x.body.trim() : ''; }).filter(Boolean);
}

function readSearch(html) {
  const m = /<script[^>]*id="data-deferred-state-0"[^>]*>([\s\S]*?)<\/script>/.exec(String(html || ''));
  if (!m) return null;
  let state;
  try { state = JSON.parse(m[1]); } catch (e) { return null; }
  const clients = Array.isArray(state && state.niobeClientData) ? state.niobeClientData : [];
  let results = null;
  clients.forEach(function (c) {
    const s = c && c[1] && c[1].data && c[1].data.presentation && c[1].data.presentation.staysSearch;
    if (!results && s && s.results && Array.isArray(s.results.searchResults)) results = s.results.searchResults;
  });
  if (!results) return null;
  const out = [], seen = {};
  results.forEach(function (r) {
    if (!r || r.__typename !== 'StaySearchResult') return;
    const d = r.demandStayListing || {}, rid = roomId(d.id);
    if (!rid || seen[rid]) return;
    const price = r.structuredDisplayPrice || {}, line = price.primaryLine || {}, label = String(line.accessibilityLabel || '');
    const pm = /\$([\d,]+(?:\.\d+)?)[^$]*? for (\d+) nights?/.exec(label);
    const rt = /([\d.]+) out of 5 average rating,\s*([\d,]+) reviews?/.exec(String(r.avgRatingA11yLabel || ''));
    const c = (d.location && d.location.coordinate) || {}, sc = r.structuredContent || {};
    const beds = bodies(sc.primaryLine).concat(bodies(sc.mapPrimaryLine)).filter(function (x, i, a) { return a.indexOf(x) === i; });
    const pics = Array.isArray(r.contextualPictures) ? r.contextualPictures : [], pic = pics.length && pics[0] && typeof pics[0].picture === 'string' ? pics[0].picture : '';
    seen[rid] = 1;
    out.push({
      img: /^https:\/\/[^\s"'<>]{8,400}$/.test(pic) ? pic : '',
      rid: rid,
      title: String(r.title || '').slice(0, 100),
      subtitle: String(r.subtitle || '').slice(0, 120),
      name: text(d.description && d.description.name).slice(0, 140),
      lat: typeof c.latitude === 'number' ? c.latitude : null,
      lng: typeof c.longitude === 'number' ? c.longitude : null,
      rating: rt ? Number(rt[1]) : 0,
      reviews: rt ? Number(rt[2].replace(/,/g, '')) : 0,
      total: pm ? Math.round(Number(pm[1].replace(/,/g, ''))) : 0,
      nights: pm ? Number(pm[2]) : 0,
      discounted: /originally/i.test(label),
      beds: beds.slice(0, 6),
      badges: (Array.isArray(r.badges) ? r.badges : []).map(function (b) { return b && typeof b.text === 'string' ? b.text : ''; }).filter(Boolean).slice(0, 4),
      free_cancellation: bodies(sc.secondaryLine).concat(bodies(sc.tertiaryLine)).some(function (x) { return /free cancellation/i.test(x); })
    });
  });
  return out;
}

// What one line of an Airbnb listing says about its beds and bathroom, for example "1 queen bed" or "1 shared bath".
// Only what the line states is kept. A count without a kind ("2 beds") gives no bed size.
const BED_KINDS = ['king', 'queen', 'double', 'single', 'twin', 'bunk', 'sofa bed', 'sofa', 'couch', 'floor mattress', 'air mattress', 'crib', 'toddler bed', 'hammock', 'water bed'];
function bedKind(line) {
  const t = String(line || '').toLowerCase();
  if (!/\bbeds?\b|mattress|crib|hammock|couch|sofa/.test(t)) return null;
  for (let i = 0; i < BED_KINDS.length; i++) if (t.indexOf(BED_KINDS[i]) >= 0) return BED_KINDS[i] === 'sofa' || BED_KINDS[i] === 'couch' ? 'sofa bed' : BED_KINDS[i];
  return null;
}
// True for a queen bed or larger, false for a smaller bed, null when the size is not stated.
// A double is left unstated: hosts use the word for more than one width.
function queenOrLarger(kinds) {
  if (!kinds.length) return null;
  if (kinds.some(function (k) { return k === 'king' || k === 'queen'; })) return true;
  if (kinds.some(function (k) { return k === 'double' || k === null; })) return null;
  return false;
}
function countOf(lines, word) {
  for (let i = 0; i < lines.length; i++) { const m = new RegExp('^([\\d.]+)\\s+(?:[a-z-]+\\s+)?' + word + 's?\\b', 'i').exec(lines[i]); if (m) return Number(m[1]); }
  return null;
}
// The facts in a listing's short lines, as the search page and the listing page both give them.
function readLines(list) {
  const lines = (Array.isArray(list) ? list : []).map(function (x) { return String(x || '').trim().slice(0, 60); }).filter(Boolean).slice(0, 8);
  const bedLines = lines.filter(function (l) { return /\bbeds?\b/i.test(l) && !/bedroom/i.test(l); });
  const bathLine = lines.filter(function (l) { return /\bbath(?:room)?s?\b|half-bath/i.test(l); })[0] || '';
  const kinds = bedLines.map(bedKind);
  const named = kinds.length > 0 && kinds.every(function (k) { return k !== null; });
  const guests = countOf(lines, 'guest');
  return {
    lines: lines,
    beds: bedLines,
    bed_kinds: named ? kinds : [],
    queen_or_larger: named ? queenOrLarger(kinds) : null,
    bedrooms: /\bstudio\b/i.test(lines.join(' ')) ? 0 : countOf(lines, 'bedroom'),
    bathrooms: countOf(lines, 'bath'),
    private_bathroom: /shared/i.test(bathLine) ? false : (/private|dedicated/i.test(bathLine) ? true : null),
    max_guests: guests && guests > 0 && guests <= 50 ? guests : null
  };
}

// Reads one Airbnb listing page: what kind of place it is, how many guests it holds, and the beds room by room.
// Like the search page, the listing page carries its facts as data inside the HTML.
function readListing(html) {
  const m = /<script[^>]*id="data-deferred-state-0"[^>]*>([\s\S]*?)<\/script>/.exec(String(html || ''));
  if (!m) return null;
  let state;
  try { state = JSON.parse(m[1]); } catch (e) { return null; }
  const clients = Array.isArray(state && state.niobeClientData) ? state.niobeClientData : [];
  let node = null;
  clients.forEach(function (c) { const n = c && c[1] && c[1].data && c[1].data.node; if (!node && n && n.pdpPresentation) node = n; });
  if (!node) return null;
  const pp = node.pdpPresentation || {}, ov = pp.overview || {}, loc = (node.location && node.location.coordinate) || {};
  const facts = readLines(ov.items);
  // Hotel rooms and some private rooms carry no summary line. Their bathroom is stated in the short lines beside the calendar.
  const beside = readLines(pp.availabilityCalendarDescriptionItems);
  const statedBath = facts.private_bathroom !== null ? facts.private_bathroom : beside.private_bathroom;
  const cap = Number(node.personCapacity || pp.personCapacity);
  const spaces = (Array.isArray(pp.sleepingArrangements && pp.sleepingArrangements.stops) ? pp.sleepingArrangements.stops : []).map(function (st) {
    const d = (Array.isArray(st && st.description && st.description.descriptions) ? st.description.descriptions : []).map(function (x) { return String((x && x.text) || '').trim().slice(0, 60); }).filter(Boolean);
    return { space: String((st && st.name) || '').slice(0, 40), beds: d.slice(0, 4) };
  }).filter(function (x) { return x.space && x.beds.length; }).slice(0, 12);
  // Where the listing names each bed, those names are the bed facts. Several beds may share one line: "1 queen bed, 1 sofa bed".
  const each = [];
  spaces.forEach(function (sp) { sp.beds.forEach(function (b) { b.split(/,| and /).forEach(function (one) { if (one.trim()) each.push(one.trim()); }); }); });
  const kinds = each.map(bedKind);
  const named = kinds.length > 0 && kinds.every(function (k) { return k !== null; });
  const space = String(node.spaceType || '').toUpperCase();
  const entire = space === 'ENTIRE_HOME';
  return {
    rid: roomId(node.id),
    title: text(node.description && node.description.name).slice(0, 140),
    kind: String((pp.sharingConfig && pp.sharingConfig.propertyType) || '').slice(0, 60),
    space: entire ? 'entire_place' : space === 'PRIVATE_ROOM' ? 'private_room' : space === 'SHARED_ROOM' ? 'shared_room' : space === 'HOTEL_ROOM' ? 'hotel_room' : '',
    max_guests: cap > 0 && cap <= 50 ? cap : facts.max_guests,
    bedrooms: facts.bedrooms,
    bathrooms: facts.bathrooms,
    // A bathroom is private where the listing says so, or where the guests have the whole place. Otherwise it is as stated, or not stated.
    private_bathroom: statedBath !== null ? statedBath : (entire && facts.bathrooms > 0 ? true : null),
    bathroom_basis: statedBath !== null ? 'stated' : (entire && facts.bathrooms > 0 ? 'entire_place' : ''),
    beds: named ? each.slice(0, 12) : facts.beds,
    bed_kinds: named ? kinds.slice(0, 12) : facts.bed_kinds,
    queen_or_larger: named ? queenOrLarger(kinds) : facts.queen_or_larger,
    sleeping: spaces,
    // The listing page names each amenity as offered or not: true, false, or null when it names no kitchen.
    kitchen: require('./kitchen').inAirbnb(pp),
    overview: facts.lines,
    lat: typeof loc.latitude === 'number' ? loc.latitude : null,
    lng: typeof loc.longitude === 'number' ? loc.longitude : null
  };
}

module.exports = { readSearch: readSearch, readListing: readListing, readLines: readLines };
