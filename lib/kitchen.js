'use strict';
// What a seller says about a kitchen. Only a seller's own words or its own filter count: nothing is guessed from
// the kind of stay. "Kitchenware" is not a kitchen, and a shared kitchen is named as shared.

// One list of a seller's words (room facilities, stay amenities). Returns { state: 'own' | 'shared', words } or null.
function inWords(list) {
  let own = null, shared = null;
  (Array.isArray(list) ? list : []).forEach(function (f) {
    const t = String(f == null ? '' : f).trim().slice(0, 60);
    if (!/\bkitchen(ette)?\b/i.test(t) || /\b(no|without)\s+kitchen/i.test(t)) return;
    if (/\b(shared|communal|common)\b/i.test(t)) { if (!shared) shared = t; } else if (!own) own = t;
  });
  return own ? { state: 'own', words: own } : shared ? { state: 'shared', words: shared } : null;
}

// An Airbnb listing page states each amenity as offered or not. Returns true, false, or null when it names no kitchen.
function inAirbnb(root) {
  let yes = false, no = false, seen = 0;
  (function walk(n, depth) {
    if (!n || typeof n !== 'object' || depth > 24 || seen > 200000) return;
    seen++;
    if (Array.isArray(n)) { n.forEach(function (x) { walk(x, depth + 1); }); return; }
    if (n.__typename === 'AmenityItem' && /^kitchen(ette)?$/i.test(String(n.title || '').trim())) { if (n.available === false) no = true; else if (n.available === true) yes = true; return; }
    Object.keys(n).forEach(function (k) { walk(n[k], depth + 1); });
  })(root, 0);
  return yes ? true : no ? false : null;
}

module.exports = { inWords: inWords, inAirbnb: inAirbnb };
