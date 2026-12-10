'use strict';
const { build, subId } = require('../lib/links');

// Roam's own link to a seller: /go?u=<seller page>&stay=<name>&trip=<place and dates>&room=<room>
// It writes one line to the click log (stay, seller, trip, time), then sends the browser on to the seller in the same session.
// The address must be https and belong to a seller in the registry, so this link cannot be used to reach any other site.
// The log holds no personal detail: no address of the visitor, no browser details, no passcode.
function clean(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }

module.exports = function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end('Use GET.'); return; }
  let q;
  try { q = new URL(req.url, 'http://localhost').searchParams; } catch (e) { q = new URLSearchParams(); }
  const target = String(q.get('u') || '').slice(0, 2000);
  const stay = clean(q.get('stay'), 120), trip = clean(q.get('trip'), 120), room = clean(q.get('room'), 120);
  const sub = subId(trip, stay);
  const link = build(target, sub);
  if (!link) {
    res.statusCode = 400; res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('This link does not lead to a seller that Roam lists, so it was not opened.');
    return;
  }
  if (req.method === 'GET') {
    console.log(JSON.stringify({ event: 'roam_click', at: new Date().toISOString(), seller: link.seller, network: link.network, programme: link.status, affiliate: link.affiliate, sub: link.affiliate ? sub : '', stay: stay, room: room, trip: trip }));
  }
  res.statusCode = 302;
  res.setHeader('Location', link.url);
  res.end();
};
