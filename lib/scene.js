'use strict';
// The room illustration for a place and a time of year, made once with Meta's Muse Image through the Meta Model API.
// The room itself never changes: the neutral room is sent as the image to edit, and only the window view and the wall map are redrawn.
// Sent to the image service: the room image, the place name and the months. Nothing about the traveller or the search.
// Terms read 12 December 2026 (dev.meta.ai): the account holder owns the outputs and commercial use is intended; any provenance mark
// the service puts in a file must be kept, so the bytes are passed on exactly as they arrive.
const fs = require('fs');
const path = require('path');
const { places } = require('./places');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Four spans of the year, the same split the fixed library uses. No season name is assumed: the same months are winter in one place and summer in another.
const SPANS = [[12, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]];
function spanOf(month) { return SPANS.findIndex(function (s) { return s.indexOf(month) >= 0; }); }
function spanWords(i) { const s = SPANS[i]; return MONTHS[s[0] - 1] + ' to ' + MONTHS[s[2] - 1]; }

// The season these months are at this place: by hemisphere, and none close to the equator, where the four seasons do not apply.
function seasonOf(place, span) {
  const lat = Number(place.latitude);
  if (!isFinite(lat) || Math.abs(lat) < 12) return '';
  return ['winter', 'spring', 'summer', 'autumn'][lat >= 0 ? span : (span + 2) % 4];
}

function plain(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
// The key as saved on the host. If the whole line from Meta's page was pasted, only the key inside it is used.
function keyOf() { const v = String(process.env.META_MODEL_API_KEY || '').trim(); const m = /LLM_[A-Za-z0-9_-]+/.exec(v); return m ? m[0] : v.replace(/^["']|["']$/g, ''); }
function connected() { return !!keyOf(); }

// The service address can be pointed at a stand-in for a test. It is Meta's own address unless that is set.
const BASE = String(process.env.META_MODEL_API_BASE || 'https://api.meta.ai/v1').replace(/\/+$/, '');

let room = null;
function roomUrl() {
  if (!room) room = 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, 'scene-room.webp')).toString('base64');
  return room;
}

// Only a town, city or island that the place lookup knows by this name gets an image. Half-typed text and free text do not.
async function known(text) {
  const q = String(text || '').replace(/[^\p{L}\p{M} ,.'-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  const name = plain(q.split(',')[0]);
  if (name.length < 2) return null;
  const list = await places(q);
  return list.find(function (p) { return plain(p.name) === name; }) || null;
}

function promptFor(place, span) {
  return 'Edit this image. Keep the room exactly as it is: the bed, the linen, the lamp, the curtains, the suitcase, the camera, the wall, the floor, the framing and the soft dusk light. '
    + 'Change only two things. First, the view through the window: it now shows ' + place.label + ' as it typically looks from ' + spanWords(span)
    + ', at dusk, with the weather, sky, trees and plants true to that place at that time of year, in the same soft realistic style. '
    + 'Second, the wall map: a thin red route with a small red plane ends where ' + place.name + ' is, with the handwritten name "' + place.name + '" beside it. '
    + 'No people, no logos, no brand names and no other text.';
}

function fail(code, message) { const e = new Error(message || code); e.code = code; return e; }

async function make(place, span) {
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, 52000);
  let r;
  try {
    r = await fetch(BASE + '/images/edits', {
      method: 'POST', signal: ctl.signal,
      headers: { 'Authorization': 'Bearer ' + keyOf(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'muse-image-1.0', prompt: promptFor(place, span), images: [{ image_url: roomUrl() }], n: 1, size: '1536x1024', output_format: 'webp' }),
    });
  } catch (e) { throw fail(e && e.name === 'AbortError' ? 'timeout' : 'network', 'The image service did not answer.'); } finally { clearTimeout(timer); }
  let j = null; try { j = await r.json(); } catch (e) { j = null; }
  if (!r.ok) {
    const code = j && j.error && (j.error.code || j.error.type);
    if (code === 'content_policy_violation') throw fail('refused', 'The image service would not draw this place.');
    if (r.status === 401 || r.status === 403) throw fail('key', 'The image service did not accept the key.');
    const e = fail(r.status === 429 || r.status === 503 ? 'busy' : 'failed', 'The image service could not make this image.');
    // What the service said, for the person running the site. No key and no traveller detail is in it.
    const er = (j && j.error) || {};
    e.detail = { status: r.status, type: String(er.type || '').slice(0, 60), code: String(er.code || '').slice(0, 60), param: String(er.param || '').slice(0, 40), message: String(er.message || '').replace(/LLM_[A-Za-z0-9_-]+/g, 'key').slice(0, 300) };
    throw e;
  }
  const b64 = j && j.data && j.data[0] && j.data[0].b64_json;
  if (!b64) throw fail('failed', 'The image service sent no image.');
  return Buffer.from(b64, 'base64');
}

module.exports = { seasonOf: seasonOf, connected: connected, known: known, make: make, spanOf: spanOf, roomUrl: roomUrl, promptFor: promptFor };
