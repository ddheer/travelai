'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');
const { locate } = require('../lib/locate');

module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const body = await readJson(req);
  const city = String((body && body.city) || '').trim().slice(0, 80);
  const near = String((body && body.near) || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  if (!city) return sendError(res, 400, 'bad_request', 'A city is needed.');
  const place = await locate(city, near);
  if (!place) return send(res, 200, { error: 'The place could not be found on the map.' });
  send(res, 200, place);
};
