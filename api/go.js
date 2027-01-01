'use strict';
const crypto = require('crypto');
const { build, subId } = require('../lib/links');
const click = require('../lib/click');

// Roam's own link to a seller: /go/{token}
//
// The token is one this server issued with a search or stay-read answer (lib/click.js). This endpoint takes nothing
// else: no address, no seller, no stay. It opens the token, checks that it has not ended, checks that the sealed
// address is a seller in the registry, writes one line to the click log, and sends the browser on to the seller in
// the same session. The tracked link is built here, at the moment of the click, and is never sent to the page.
//
// Refused: a token that is malformed, changed or ended; an address outside the registry; automated readers; and
// too many requests in a minute. Every refusal is logged with its reason.
// The log holds no personal detail: no address of the visitor, no browser details, no passcode.

// Limits held in this server's memory. They slow a scraper on one running copy of the server. They are not shared
// between copies, so the firm limit belongs in the host's firewall.
const WINDOW = 60000, PER_VISITOR = 20, PER_TOKEN = 5;
const seenVisitor = new Map(), seenToken = new Map();
const salt = crypto.randomBytes(16);
function over(map, k, max, now) {
  if (map.size > 5000) map.forEach(function (v, key) { if (now - v.at > WINDOW) map.delete(key); });
  const v = map.get(k);
  if (!v || now - v.at > WINDOW) { map.set(k, { at: now, n: 1 }); return false; }
  v.n++;
  return v.n > max;
}
const ROBOT = /\bbot\b|bot[\/-]|slackbot|crawl|spider|slurp|preview|scrape|headless|curl\/|wget|python|httpclient|okhttp|facebookexternalhit|whatsapp/i;

function say(res, status, words) { res.statusCode = status; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end(words); }

module.exports = function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const now = Date.now();
  const log = function (result, more) { console.log(JSON.stringify(Object.assign({ event: 'roam_click', at: new Date(now).toISOString(), result: result }, more || {}))); };
  if (req.method !== 'GET') return say(res, 405, 'Use GET.');

  let url; try { url = new URL(req.url, 'http://localhost'); } catch (e) { url = new URL('http://localhost/'); }
  const inPath = /\/go\/([^/?#]+)/.exec(url.pathname);
  const token = String((inPath && inPath[1]) || url.searchParams.get('t') || '');

  // A browser opening a link says so. A script fetching it, or a known automated reader, is turned away.
  const agent = String(req.headers['user-agent'] || ''), mode = String(req.headers['sec-fetch-mode'] || '');
  if (!agent || ROBOT.test(agent) || (mode && mode !== 'navigate')) { log('automated'); return say(res, 403, 'This link opens in a browser only.'); }
  const visitor = crypto.createHash('sha256').update(salt).update(String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim()).digest('hex');
  if (over(seenVisitor, visitor, PER_VISITOR, now)) { log('rate_limited'); res.setHeader('Retry-After', '60'); return say(res, 429, 'Too many links were opened in a short time. Wait a minute and try again.'); }

  if (!click.ready()) { log('not_set_up'); return say(res, 404, 'This link is not in use here.'); }
  const got = click.read(token, now);
  if (got.error === 'expired') {
    log('expired', { token: got.claims.i, seller: got.claims.s, stay: got.claims.n });
    return say(res, 410, 'This link has ended, because the price was read some time ago. Go back to Roam and read the price again.');
  }
  if (got.error) { log('malformed'); return say(res, 400, 'This is not a link that Roam issued, so it was not opened.'); }
  const c = got.claims;
  if (over(seenToken, c.i, PER_TOKEN, now)) { log('reused', { token: c.i, seller: c.s, stay: c.n }); return say(res, 429, 'This link was opened several times in a short time. Go back to Roam and read the price again.'); }

  const trip = [c.p, c.a, c.b].filter(Boolean).join(' ');
  const sub = subId(trip, c.n);
  const link = build(c.u, sub);
  if (!link) { log('refused_address', { token: c.i, stay: c.n }); return say(res, 400, 'This link does not lead to a seller that Roam lists, so it was not opened.'); }

  log('opened', { token: c.i, seller: link.seller, network: link.network, programme: link.status, affiliate: link.affiliate, sub: link.affiliate ? sub : '', stay: c.n, room: c.r, trip: trip, rooms: c.m, currency: c.y });
  res.statusCode = 302;
  res.setHeader('Location', link.url);
  res.end();
};
