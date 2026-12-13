'use strict';
// Makes the reduced copy of a saved Airbnb listing page that the tests read.
// A full page carries photos, the host, reviews and the description. None of that belongs in a public repository,
// and none of it is read by Roam. The reduced copy keeps the page's own structure and only these facts:
// the listing number, its title, what kind of place it is, how many guests it holds, its summary lines,
// its beds space by space, the short lines beside the calendar, and its approximate position.
//
//   node evals/tools/trim-airbnb.js            reduce every page in evals/raw
//
// evals/raw is not committed. When a full page is there, the test run also checks that Roam reads the same
// facts from the full page and from its reduced copy.
const fs = require('fs'), path = require('path');
const RAW = path.join(__dirname, '..', 'raw'), OUT = path.join(__dirname, '..', 'fixtures', 'airbnb');

function nodeOf(html) {
  const m = /<script[^>]*id="data-deferred-state-0"[^>]*>([\s\S]*?)<\/script>/.exec(String(html || ''));
  if (!m) return null;
  let state; try { state = JSON.parse(m[1]); } catch (e) { return null; }
  let node = null;
  (Array.isArray(state.niobeClientData) ? state.niobeClientData : []).forEach(function (c) { const n = c && c[1] && c[1].data && c[1].data.node; if (!node && n && n.pdpPresentation) node = n; });
  return node;
}
// Every short line anywhere on the page that names the bathroom in the seller's words, with where it was found.
function bathroomLines(node) {
  const out = [];
  (function walk(v, at) {
    if (typeof v === 'string') { if (/^(private attached|dedicated|shared|private)[a-z ]{0,12}bathroom$/i.test(v.trim())) out.push({ at: at, text: v.trim() }); return; }
    if (Array.isArray(v)) { v.forEach(function (x, i) { walk(x, at + '[' + i + ']'); }); return; }
    if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k], at ? at + '.' + k : k); });
  })(node, '');
  return out;
}
function reduce(node) {
  const pp = node.pdpPresentation || {}, ov = pp.overview || {}, sa = pp.sleepingArrangements || {};
  const name = node.description && node.description.name;
  const title = typeof name === 'string' ? name : (name && name.localizedStringWithTranslationPreference) || '';
  const c = (node.location && node.location.coordinate) || {};
  return {
    id: node.id, personCapacity: node.personCapacity, spaceType: node.spaceType,
    description: { name: { localizedStringWithTranslationPreference: title } },
    location: { coordinate: { latitude: c.latitude, longitude: c.longitude } },
    pdpPresentation: {
      personCapacity: pp.personCapacity,
      overview: { title: ov.title, items: Array.isArray(ov.items) ? ov.items : [] },
      // The short lines Airbnb shows beside the calendar. On a hotel room listing these are the only lines that name the bathroom.
      availabilityCalendarDescriptionItems: (Array.isArray(pp.availabilityCalendarDescriptionItems) ? pp.availabilityCalendarDescriptionItems : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 8),
      sharingConfig: { propertyType: pp.sharingConfig && pp.sharingConfig.propertyType },
      sleepingArrangements: { stops: (Array.isArray(sa.stops) ? sa.stops : []).map(function (s) { return { name: s && s.name, description: { descriptions: ((s && s.description && s.description.descriptions) || []).map(function (d) { return { text: d && d.text }; }) } }; }) }
    },
  };
}

if (require.main === module) {
  if (!fs.existsSync(RAW)) { console.log('No evals/raw folder here. Nothing to reduce.'); process.exit(0); }
  fs.readdirSync(RAW).filter(function (f) { return /^airbnb-\d+\.html$/.test(f); }).forEach(function (f) {
    const node = nodeOf(fs.readFileSync(path.join(RAW, f), 'utf8'));
    if (!node) { console.log(f + ': not a listing page Roam can read. Skipped.'); return; }
    const small = reduce(node), id = /(\d+)/.exec(f)[1];
    const html = '<!-- Reduced copy of a public Airbnb listing page. Only the facts Roam reads are kept. Made by evals/tools/trim-airbnb.js. -->\n'
      + '<script id="data-deferred-state-0" type="application/json">' + JSON.stringify({ niobeClientData: [['StaysPdpSections:reduced', { data: { node: small } }]] }) + '</script>\n';
    fs.writeFileSync(path.join(OUT, id + '.html'), html);
    console.log(id + ': ' + html.length + ' bytes. Summary ' + JSON.stringify(small.pdpPresentation.overview.items) + ' Calendar lines ' + JSON.stringify(small.pdpPresentation.availabilityCalendarDescriptionItems));
  });
}
module.exports = { nodeOf: nodeOf, reduce: reduce, bathroomLines: bathroomLines };
