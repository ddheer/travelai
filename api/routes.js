'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');
const { routes } = require('../lib/routes');

const DATE = /^\d{4}-\d{2}-\d{2}$/;
function point(v) {
  const lat = Number(v && v.latitude), lng = Number(v && v.longitude);
  return isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat: lat, lng: lng } : null;
}

// Travel times from each stay to one place: on foot, by car and by public transport. See API.md.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const b = (await readJson(req)) || {};
  const to = point(b.to);
  if (!to) return sendError(res, 400, 'bad_request', 'to is needed, with latitude and longitude.');
  const from = (Array.isArray(b.from) ? b.from : []).slice(0, 250).map(function (v) {
    const p = point(v); if (!p) return null;
    p.id = String(v.id || '').slice(0, 20); return p;
  }).filter(Boolean);
  if (!from.length) return sendError(res, 400, 'bad_request', 'from is needed: a list of stays, each with id, latitude and longitude.');
  const date = DATE.test(String(b.date || '')) ? String(b.date) : new Date().toISOString().slice(0, 10);
  try {
    send(res, 200, await routes({ to: to, from: from, date: date, transit: b.transit !== false }));
  } catch (e) {
    sendError(res, 502, 'failed', 'The travel times could not be worked out.');
  }
};
