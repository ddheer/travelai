'use strict';
// Travel times from each stay to one place: on foot, by car and by public transport.
// Walking and driving are routed on OpenStreetMap data by two public routing servers. Public transport comes from the Transitous router,
// on the operators' published schedules. Only coordinates and a date are sent. These are free public services for test use:
// a paid routing source replaces this file before the app is opened to the public.

const UA = 'roam-stays/1.0';
const DRIVE = process.env.ROUTE_DRIVE_URL || 'https://router.project-osrm.org/table/v1/driving/';
const WALK = process.env.ROUTE_WALK_URL || 'https://routing.openstreetmap.de/routed-foot/table/v1/driving/';
const TRANSIT = process.env.ROUTE_TRANSIT_URL || 'https://api.transitous.org/api/v1/plan';
const METRES_PER_MILE = 1609.344;

function getJson(url, ms) {
  const c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms);
  return fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: c.signal })
    .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
    .finally(function () { clearTimeout(t); });
}
function ll(p) { return p.lng.toFixed(5) + ',' + p.lat.toFixed(5); }

// One request for every stay: the time and distance from each stay to the place.
// It stays one request on purpose: the public walking server answers one long list in about ten seconds, and delays each request that follows another closely.
function table(base, to, from) {
  const url = base + [to].concat(from).map(ll).join(';') + '?destinations=0&annotations=duration,distance';
  return getJson(url, 25000).then(function (d) {
    const dur = Array.isArray(d.durations) ? d.durations : [], dist = Array.isArray(d.distances) ? d.distances : [];
    return from.map(function (p, i) {
      const s = dur[i + 1] && dur[i + 1][0], m = dist[i + 1] && dist[i + 1][0];
      return typeof s === 'number' ? { min: Math.max(1, Math.round(s / 60)), miles: typeof m === 'number' ? Math.round(m / METRES_PER_MILE * 10) / 10 : null } : null;
    });
  });
}

// The quickest public transport trip, door to door. Null when the router found none.
function transit(from, to, time) {
  const url = TRANSIT + '?fromPlace=' + from.lat.toFixed(5) + ',' + from.lng.toFixed(5) + '&toPlace=' + to.lat.toFixed(5) + ',' + to.lng.toFixed(5) + '&time=' + encodeURIComponent(time);
  return getJson(url, 9000).then(function (d) {
    const rides = (Array.isArray(d.itineraries) ? d.itineraries : []).filter(function (i) {
      return typeof i.duration === 'number' && Array.isArray(i.legs) && i.legs.some(function (l) { return l && l.mode && l.mode !== 'WALK'; });
    }).sort(function (a, b) { return a.duration - b.duration; });
    if (!rides.length) return { min: null, lines: [], modes: [] };
    const legs = rides[0].legs.filter(function (l) { return l && l.mode && l.mode !== 'WALK'; });
    return {
      min: Math.max(1, Math.round(rides[0].duration / 60)),
      lines: legs.map(function (l) { return String(l.routeShortName || '').slice(0, 12); }).filter(Boolean).slice(0, 4),
      modes: legs.map(function (l) { return String(l.mode).slice(0, 20); }).filter(function (m, i, a) { return a.indexOf(m) === i; }).slice(0, 4)
    };
  });
}

// Runs the transit requests a few at a time, and stops starting new ones when the time allowed has passed.
function pooled(items, size, deadline, fn) {
  const out = new Array(items.length).fill(undefined); let next = 0;
  function run() {
    if (next >= items.length || Date.now() > deadline) return Promise.resolve();
    const i = next++;
    return fn(items[i]).then(function (v) { out[i] = v; }, function () { out[i] = undefined; }).then(run);
  }
  return Promise.all(Array.from({ length: Math.min(size, items.length) }, run)).then(function () { return out; });
}

// About 10 in the morning at the place, worked out from its longitude. Exact to within an hour or so, which is enough for a daytime schedule.
function morning(date, lng) {
  const hour = 10 - Math.round(lng / 15), t = Date.parse(date + 'T00:00:00Z') + hour * 3600000;
  return new Date(t).toISOString().slice(0, 19) + 'Z';
}

async function routes(q) {
  const started = Date.now();
  const [walk, drive] = await Promise.all([
    table(WALK, q.to, q.from).catch(function () { return null; }),
    table(DRIVE, q.to, q.from).catch(function () { return null; })
  ]);
  // Public transport is asked only for stays beyond a short walk and within reach of a city network.
  const want = q.transit ? q.from.map(function (p, i) {
    const w = walk && walk[i], d = drive && drive[i];
    return (!w || w.min > 12) && (!d || d.miles == null || d.miles <= 30);
  }) : q.from.map(function () { return false; });
  const idx = want.map(function (w, i) { return w ? i : -1; }).filter(function (i) { return i >= 0; });
  const time = morning(q.date, q.to.lng);
  const rides = await pooled(idx, 5, started + 38000, function (i) { return transit(q.from[i], q.to, time); });
  const byIndex = {}; idx.forEach(function (i, k) { byIndex[i] = rides[k]; });
  return {
    to: { latitude: q.to.lat, longitude: q.to.lng },
    transit_departs: time,
    sources: { walk: !!walk, drive: !!drive, transit: q.transit ? idx.length === 0 || rides.some(function (r) { return r !== undefined; }) : false },
    routes: q.from.map(function (p, i) {
      const w = walk && walk[i], d = drive && drive[i], r = byIndex[i];
      const o = { id: p.id, walk_min: w ? w.min : null, walk_miles: w ? w.miles : null, drive_min: d ? d.min : null, drive_miles: d ? d.miles : null };
      // transit: "found" with a time, "none" when the router found no trip, "short_walk" when it was not asked, "not_checked" when the request failed or was not made.
      if (!want[i]) { o.transit = q.transit ? 'short_walk' : 'not_checked'; o.transit_min = null; o.transit_lines = []; }
      else if (r === undefined) { o.transit = 'not_checked'; o.transit_min = null; o.transit_lines = []; }
      else if (r.min == null) { o.transit = 'none'; o.transit_min = null; o.transit_lines = []; }
      else { o.transit = 'found'; o.transit_min = r.min; o.transit_lines = r.lines; o.transit_modes = r.modes; }
      return o;
    })
  };
}

module.exports = { routes: routes };
