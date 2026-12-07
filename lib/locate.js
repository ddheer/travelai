'use strict';
// Finds map coordinates for the place to stay near, using OpenStreetMap's public search.
async function lookup(q) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=en&q=' + encodeURIComponent(q);
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, 8000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'roam-stays/1.0', 'Accept': 'application/json' }, signal: ctl.signal });
    if (!r.ok) return null;
    const list = await r.json();
    const hit = Array.isArray(list) ? list[0] : null;
    const lat = hit ? Number(hit.lat) : NaN, lng = hit ? Number(hit.lon) : NaN;
    if (!isFinite(lat) || !isFinite(lng)) return null;
    return { lat: lat, lng: lng };
  } catch (e) { return null; } finally { clearTimeout(timer); }
}

// Returns the place and its coordinates, or null when the place cannot be found on the map.
async function locate(city, near) {
  let at = near ? await lookup(near + ', ' + city) : null;
  let anchor = near;
  if (!at) { at = await lookup(city); anchor = near && at ? '' : near; }
  if (!at) return null;
  return { destination: city, anchor: anchor || city, lat: at.lat, lng: at.lng, anchorFound: !!(near && anchor) };
}

module.exports = { locate: locate };
