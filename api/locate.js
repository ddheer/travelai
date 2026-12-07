'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');

// Finds map coordinates for the place to stay near, using OpenStreetMap's public search.
async function lookup(q) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=en&q=' + encodeURIComponent(q);
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, 12000);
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

module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const body = await readJson(req);
  const city = String((body && body.city) || '').trim().slice(0, 80);
  const near = String((body && body.near) || '').trim().slice(0, 80);
  if (!city) return sendError(res, 400, 'bad_request', 'A city is needed.');
  let at = near ? await lookup(near + ', ' + city) : null;
  let anchor = near;
  if (!at) { at = await lookup(city); anchor = near && at ? '' : near; }
  if (!at) return send(res, 200, { error: 'The place could not be found on the map.' });
  send(res, 200, { destination: city, anchor: anchor || city, lat: at.lat, lng: at.lng, anchorFound: !!(near && anchor) });
};
