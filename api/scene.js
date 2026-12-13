'use strict';
const { send, sendError, passcodeOk } = require('../lib/http');
const scene = require('../lib/scene');

// One room illustration for a place and a span of the year: GET /api/scene?place=Hyderabad&m=1
// The answer is the image itself. It is marked to be kept by the host's cache and the browser, so a place and span is paid for once per version of the site.
module.exports = async function (req, res) {
  if (req.method !== 'GET') return sendError(res, 405, 'method', 'Use GET.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const url = new URL(req.url, 'http://localhost');
  const month = Number(url.searchParams.get('m'));
  if (!(month >= 1 && month <= 12)) return sendError(res, 400, 'month', 'Give the month as a number from 1 to 12.');
  try { scene.roomUrl(); } catch (e) { return sendError(res, 500, 'no_room', 'The room image is missing on the server.'); }
  if (!scene.connected()) return sendError(res, 503, 'not_connected', 'The image service is not connected in this version.');
  const place = await scene.known(url.searchParams.get('place'));
  if (!place) return sendError(res, 404, 'unknown_place', 'No town, city or island is known by this name.');
  try {
    const bytes = await scene.make(place, scene.spanOf(month));
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=2592000, s-maxage=31536000');
    res.setHeader('X-Roam-Place', encodeURIComponent(place.name));
    res.end(bytes);
  } catch (e) {
    if (e.detail) return send(res, 502, { error: { code: e.code || 'failed', message: e.message, detail: e.detail } });
    sendError(res, e.code === 'refused' ? 422 : 502, e.code || 'failed', e.message);
  }
};
