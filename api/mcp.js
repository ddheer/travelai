'use strict';
const { send, sendError, readJson, passcodeOk } = require('../lib/http');
const { callTool } = require('../lib/mcp');

const STATUS = { server_not_connected: 404, not_in_manifest: 403, rate_limited: 429, timeout: 504 };

// Runs one search on one source and returns the source's own result, unchanged.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  const body = await readJson(req);
  if (!body || typeof body.server !== 'string' || typeof body.tool !== 'string' || !body.input || typeof body.input !== 'object') {
    return sendError(res, 400, 'bad_request', 'The search request was not complete.');
  }
  if (JSON.stringify(body.input).length > 6000) return sendError(res, 400, 'bad_request', 'The search request was too large.');
  try {
    const payload = await callTool(body.server, body.tool, body.input, 50000);
    send(res, 200, { payload: payload });
  } catch (e) {
    const code = e && e.code ? e.code : 'failed';
    sendError(res, STATUS[code] || 502, code, e && e.message);
  }
};
