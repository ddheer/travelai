'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');
const { places } = require('../lib/places');

// Place suggestions while the visitor types the destination.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const body = await readJson(req);
  const q = String((body && body.q) || '').trim().slice(0, 60);
  if (q.length < 2) return send(res, 200, { places: [] });
  send(res, 200, { places: await places(q) });
};
