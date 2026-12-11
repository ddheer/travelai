'use strict';
// Finds map coordinates for the place to stay near, using OpenStreetMap's public search.
async function lookup(q, cityOnly) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=en' + (cityOnly ? '&featureType=city' : '') + '&q=' + encodeURIComponent(q);
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, 8000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'roam-stays/1.0', 'Accept': 'application/json' }, signal: ctl.signal });
    if (!r.ok) return null;
    const list = await r.json();
    const hit = Array.isArray(list) ? list[0] : null;
    const lat = hit ? Number(hit.lat) : NaN, lng = hit ? Number(hit.lon) : NaN;
    if (!isFinite(lat) || !isFinite(lng)) return null;
    // The box that holds the place, as [south, north, west, east].
    const box = (Array.isArray(hit.boundingbox) ? hit.boundingbox : []).map(Number);
    const name = String(hit.name || String(hit.display_name || '').split(',')[0] || '').trim().slice(0, 80);
    return { lat: lat, lng: lng, kind: String(hit.addresstype || hit.type || ''), name: name, box: box.length === 4 && box.every(isFinite) ? box : null };
  } catch (e) { return null; } finally { clearTimeout(timer); }
}

function km(a, b) {
  const R = 6371, t = Math.PI / 180, dLat = (b.lat - a.lat) * t, dLng = (b.lng - a.lng) * t;
  const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

// A name such as "Quebec" or "Washington" is both a region and a city. A stay search needs the city:
// the centre of a region is often far from any stay. When the first match is a region, the city of that name inside it is preferred.
// A town of the same name elsewhere is a different place ("Goa" is the Indian state, not the town of Goa in the Philippines), so it is not used.
const REGION = /^(state|province|region|country|county|state_district)$/;
async function lookupCity(city) {
  const first = await lookup(city);
  if (first && !REGION.test(first.kind)) return first;
  const town = await lookup(city, true);
  const inside = town && first && first.box && town.lat >= first.box[0] && town.lat <= first.box[1] && town.lng >= first.box[2] && town.lng <= first.box[3];
  return town && /^(city|town|municipality|village)$/.test(town.kind) && (!first || inside) ? town : first;
}

// A match that is an area and not a point: a walk measured to it says little.
const AREA = /^(suburb|neighbourhood|neighborhood|quarter|city_district|district|borough|postcode|county|state_district)$/;
const WHOLE = /^(city|town|village|municipality|state|province|region|country)$/;

// Returns the place and what distances are measured to, or null when the destination itself cannot be found on the map.
//
// anchor_state says how the place to stay near was resolved:
//   'centre'   no place was typed, so the centre of the destination is the reference
//   'exact'    the typed place was found as written
//   'chosen'   the traveller gave the point (a match they confirmed, or coordinates)
//   'part'     only a part of what was typed was found ("Mirza Ghalib Street" out of a full address): the point is approximate
//   'missing'  nothing that was typed was found. lat and lng are then the centre, for the search area only:
//              no distance to the typed place is ever worked out from them.
// A match far from the destination is a different place of the same name, so it is not used.
// A centre chosen from the place suggestions is used as given, so the place is not looked up a second time.
async function locate(city, near, given, point) {
  const centre = given && isFinite(given.lat) && isFinite(given.lng) ? { lat: given.lat, lng: given.lng, kind: 'city' } : await lookupCity(city);
  const c = centre ? { lat: centre.lat, lng: centre.lng } : null;
  near = String(near || '').trim();
  const base = { destination: city, anchor_typed: near, anchor_label: '', anchor_kind: '', centre: c, candidates: [] };
  if (point && isFinite(point.lat) && isFinite(point.lng)) {
    return Object.assign(base, { anchor: near || point.label || city, lat: point.lat, lng: point.lng, anchorFound: true, anchor_state: 'chosen', anchor_label: String(point.label || '').slice(0, 80) });
  }
  if (!near) return centre ? Object.assign(base, { anchor: city, lat: centre.lat, lng: centre.lng, anchorFound: false, anchor_state: 'centre' }) : null;
  const usable = function (hit) { return !!hit && !WHOLE.test(hit.kind) && (!centre || km(hit, centre) <= 150); };

  const whole = await lookup(near + ', ' + city);
  if (usable(whole)) return Object.assign(base, { anchor: near, lat: whole.lat, lng: whole.lng, anchorFound: true, anchor_state: 'exact', anchor_label: whole.name, anchor_kind: whole.kind });

  // The text as written was not found. Each part of it is tried: an address is often known to the map by its street and not by its building.
  const parts = near.split(/\s+(?:and|&)\s+|\s*[,;/]\s*/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 1; });
  const tries = [];
  for (let i = 1; i < parts.length - 1; i++) tries.push(parts.slice(i).join(', '));
  if (parts.length > 1) parts.forEach(function (x) { tries.push(x); });
  const found = [];
  for (let i = 0; i < tries.length && i < 6; i++) {
    const hit = await lookup(tries[i] + ', ' + city);
    if (!usable(hit)) continue;
    if (found.some(function (f) { return km(f, hit) < 0.05; })) continue;
    found.push({ lat: hit.lat, lng: hit.lng, label: hit.name || tries[i], part: tries[i], kind: hit.kind, area: AREA.test(hit.kind) });
  }
  base.candidates = found.slice(0, 4).map(function (f) { return { label: f.label, kind: f.kind, area: f.area, latitude: f.lat, longitude: f.lng }; });
  const best = found.filter(function (f) { return !f.area; })[0] || found[0];
  if (best) return Object.assign(base, { anchor: near, lat: best.lat, lng: best.lng, anchorFound: true, anchor_state: 'part', anchor_label: best.label, anchor_kind: best.kind });
  if (!centre) return null;
  return Object.assign(base, { anchor: city, lat: centre.lat, lng: centre.lng, anchorFound: false, anchor_state: 'missing' });
}

module.exports = { locate: locate };
