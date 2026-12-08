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

module.exports = { readSearch: readSearch };
