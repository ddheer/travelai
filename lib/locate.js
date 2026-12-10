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
    return { lat: lat, lng: lng, kind: String(hit.addresstype || hit.type || ''), box: box.length === 4 && box.every(isFinite) ? box : null };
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

// Returns the place and its coordinates, or null when the place cannot be found on the map.
// The anchor is tried as written, then by its first named place ("A and B" is two places, and the map knows them one at a time).
// An anchor match far from the destination is a different place of the same name, so it is not used.
// A centre chosen from the place suggestions is used as given, so the place is not looked up a second time.
async function locate(city, near, given) {
  const centre = given && isFinite(given.lat) && isFinite(given.lng) ? { lat: given.lat, lng: given.lng, kind: 'city' } : await lookupCity(city);
  let at = null;
  if (near) {
    const first = String(near).split(/\s+(?:and|&)\s+|\s*[,;/]\s*/)[0].trim();
    const tries = [near].concat(first && first !== near ? [first] : []);
    for (let i = 0; i < tries.length && !at; i++) {
      const hit = await lookup(tries[i] + ', ' + city);
      if (hit && (!centre || km(hit, centre) <= 150)) at = hit;
    }
  }
  if (!at && !centre) return null;
  const use = at || centre;
  return { destination: city, anchor: at ? near : city, lat: use.lat, lng: use.lng, anchorFound: !!at };
}

module.exports = { locate: locate };
