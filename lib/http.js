'use strict';
const crypto = require('crypto');

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function sendError(res, status, code, message) { send(res, status, { error: { code: code, message: message || code } }); }

// Works on the host (body already parsed) and on the local server (raw stream).
function readJson(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') { try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve(null); } }
  return new Promise(function (resolve) {
    let size = 0; const chunks = [];
    req.on('data', function (c) { size += c.length; if (size > 200000) { resolve(null); req.destroy(); return; } chunks.push(c); });
    req.on('end', function () { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (e) { resolve(null); } });
    req.on('error', function () { resolve(null); });
  });
}

// The shared passcode is set on the host as ROAM_PASSCODE. It is never stored in the code.
function passcodeSet() { return !!String(process.env.ROAM_PASSCODE || '').trim(); }
// On the web host the app stays locked until a passcode is set. On a local computer it is open.
function onHost() { return !!process.env.VERCEL; }
function needsSetup() { return onHost() && !passcodeSet(); }
function passcodeOk(req) {
  const want = String(process.env.ROAM_PASSCODE || '').trim();
  if (!want) return !onHost();
  const got = String(req.headers['x-roam-pass'] || '');
  const a = crypto.createHash('sha256').update(want).digest();
  const b = crypto.createHash('sha256').update(got).digest();
  return crypto.timingSafeEqual(a, b);
}

module.exports = { send: send, sendError: sendError, readJson: readJson, passcodeSet: passcodeSet, passcodeOk: passcodeOk, needsSetup: needsSetup };
