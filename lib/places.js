'use strict';
// Place suggestions for the "where" question, as the visitor types. Only the typed text is sent.
// Source: Open-Meteo's geocoding search (place names from GeoNames). It is free for test use; a licensed source is needed before public use.
function plain(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }

async function places(q) {
  q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  // The part before a comma is the place name. What follows narrows it ("Lisbon, Ohio").
  const parts = q.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  const name = parts[0] || '', rest = plain(parts.slice(1).join(' '));
  if (name.length < 2) return [];
  const url = 'https://geocoding-api.open-meteo.com/v1/search?count=' + (rest ? 20 : 8) + '&language=en&format=json&name=' + encodeURIComponent(name);
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, 5000);
  let list = [];
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'roam-stays/1.0', 'Accept': 'application/json' }, signal: ctl.signal });
    if (r.ok) { const d = await r.json(); list = Array.isArray(d && d.results) ? d.results : []; }
  } catch (e) { list = []; } finally { clearTimeout(timer); }
  const seen = {}, typed = plain(name);
  let out = [];
  list.forEach(function (x) {
    const code = String(x.feature_code || ''), lat = Number(x.latitude), lng = Number(x.longitude);
    // Towns, cities and islands: places a person stays in. Districts of a city, airports and the like are left out.
    if (!/^(PPL|ISL)/.test(code) || /^PPL[XHQW]$/.test(code) || !isFinite(lat) || !isFinite(lng) || !x.name) return;
    // The source also matches other names a place has had. Only a place whose own name holds the typed text is offered.
    const own = plain(x.name);
    if (own.indexOf(typed) !== 0 && (' ' + own).indexOf(' ' + typed) < 0) return;
    const region = String(x.admin1 || '').slice(0, 60), country = String(x.country || '').slice(0, 60), nm = String(x.name).slice(0, 60);
    if (rest && plain(region + ' ' + country).indexOf(rest) < 0 && !plain(region + ' ' + country).split(' ').some(function (w) { return w.indexOf(rest) === 0; })) return;
    // "Québec, Quebec, Canada" repeats itself: the region is left out of the label when it is the place's own name.
    const sameName = plain(region).indexOf(plain(nm)) === 0;
    const label = [nm, sameName ? '' : region, country].filter(Boolean).join(', ');
    if (seen[label]) return; seen[label] = true;
    out.push({ name: nm, region: region, country: country, label: label, latitude: lat, longitude: lng, population: Number(x.population) || 0 });
  });
  // A place named exactly as typed comes first, then the larger place. Where any match has a known population, the ones with none are left out.
  if (out.some(function (p) { return p.population > 0; })) out = out.filter(function (p) { return p.population > 0; });
  out.sort(function (a, b) { return ((plain(b.name) === typed) - (plain(a.name) === typed)) || (b.population - a.population); });
  return out.slice(0, 5);
}

module.exports = { places: places };
