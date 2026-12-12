/* Roam shell prototypes: shared script. Fixture data only. No search runs, no price is live, and nothing is saved.
   Icons: Lucide (ISC licence). Map: MapLibre GL JS (BSD-3-Clause) with the OpenFreeMap Positron style (OpenStreetMap data).
   Walking routes: read once from the OSRM foot service at routing.openstreetmap.de on 2026-12-12 for these sample points, and stored here. No route is fetched when a page is used. */
(function () {
  'use strict';
  var I = {"search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","cal":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/>","people":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><path d=\"M16 3.128a4 4 0 0 1 0 7.744\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","list":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","bookmarked":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/><path d=\"m9 10 2 2 4-4\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","minus":"<path d=\"M5 12h14\"/>","plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\"/>","shield":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","upload":"<path d=\"M12 3v12\"/><path d=\"m17 8-5-5-5 5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>","note":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","walk":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","bed":"<path d=\"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8\"/><path d=\"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\"/><path d=\"M12 4v6\"/><path d=\"M2 18h20\"/>","tag":"<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","door":"<path d=\"M10 21H2\"/><path d=\"M10 3H7a2 2 0 0 0-2 2v16\"/><path d=\"M14 12h.01\"/><path d=\"M19 21V5a2 2 0 0 0-1.675-1.974l-6.163-1.013A1 1 0 0 0 10 3v18a1 1 0 0 0 1.124.992z\"/><path d=\"M22 21h-3\"/>","cright":"<path d=\"m9 18 6-6-6-6\"/>","right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","bag":"<path d=\"M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2\"/><path d=\"M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14\"/><path d=\"M10 20h4\"/><circle cx=\"16\" cy=\"20\" r=\"2\"/><circle cx=\"8\" cy=\"20\" r=\"2\"/>","user":"<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","sliders":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","images":"<path d=\"m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16\"/><path d=\"M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2\"/><circle cx=\"13\" cy=\"7\" r=\"1\" fill=\"currentColor\"/><rect x=\"8\" y=\"2\" width=\"14\" height=\"14\" rx=\"2\"/>","route":"<path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><circle cx=\"6\" cy=\"5\" r=\"3\"/>","building":"<path d=\"M10 12h4\"/><path d=\"M10 8h4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\"/><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\"/>","info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","file":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","userplus":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><line x1=\"19\" x2=\"19\" y1=\"8\" y2=\"14\"/><line x1=\"22\" x2=\"16\" y1=\"11\" y2=\"11\"/>","help":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>","copy":"<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>","share":"<circle cx=\"18\" cy=\"5\" r=\"3\"/><circle cx=\"6\" cy=\"12\" r=\"3\"/><circle cx=\"18\" cy=\"19\" r=\"3\"/><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"/><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"/>"};
  var ROUTES = {"centrum":{"m":1173,"min":16,"line":[[4.88515,52.36559],[4.88537,52.36545],[4.88801,52.36669],[4.88795,52.36673],[4.88944,52.36721],[4.88959,52.36739],[4.89,52.36739],[4.89231,52.36824],[4.89183,52.36903],[4.89258,52.37112],[4.89278,52.37261],[4.89285,52.3726],[4.89313,52.37311]]},"canal":{"m":1453,"min":19,"line":[[4.90597,52.36499],[4.90558,52.36547],[4.90532,52.36541],[4.90426,52.36712],[4.90396,52.36749],[4.90331,52.36785],[4.90322,52.36808],[4.90362,52.3684],[4.90364,52.3685],[4.90112,52.36947],[4.90114,52.36957],[4.90083,52.36982],[4.90064,52.37051],[4.89702,52.37145],[4.89415,52.37243],[4.89316,52.37259],[4.8932,52.37266],[4.89289,52.3727],[4.89313,52.37311]]},"jordaan":{"m":825,"min":11,"line":[[4.88356,52.37589],[4.8838,52.37594],[4.88392,52.37594],[4.88411,52.37613],[4.88768,52.3749],[4.88785,52.37489],[4.88905,52.37458],[4.88966,52.37453],[4.88975,52.37454],[4.88985,52.37452],[4.89088,52.37415],[4.8906,52.37367],[4.89093,52.37362],[4.89171,52.37362],[4.89218,52.37357],[4.89252,52.37347],[4.8932,52.37322],[4.89313,52.37311]]},"museum":{"m":2608,"min":35,"line":[[4.87705,52.35643],[4.87756,52.35657],[4.87722,52.35708],[4.87803,52.35729],[4.87807,52.35762],[4.87709,52.35892],[4.87778,52.35924],[4.87715,52.36012],[4.87723,52.36019],[4.87801,52.36066],[4.87951,52.36091],[4.88157,52.36159],[4.88297,52.36254],[4.88331,52.36294],[4.88304,52.36332],[4.88256,52.36365],[4.88319,52.36438],[4.88795,52.36673],[4.88944,52.36721],[4.88959,52.36739],[4.89,52.36739],[4.89231,52.36824],[4.89183,52.36903],[4.89258,52.37112],[4.89278,52.37261],[4.89313,52.37311]]},"oost":{"m":2769,"min":37,"line":[[4.92492,52.36213],[4.92421,52.36198],[4.92407,52.36207],[4.92375,52.36202],[4.92362,52.36235],[4.92331,52.36229],[4.92265,52.36304],[4.92054,52.36297],[4.9205,52.36312],[4.92021,52.36316],[4.91986,52.36346],[4.91899,52.36383],[4.91864,52.36371],[4.91828,52.36407],[4.90907,52.36723],[4.90853,52.36731],[4.90731,52.36713],[4.90504,52.3679],[4.90523,52.36813],[4.90255,52.36919],[4.90102,52.36964],[4.90078,52.36993],[4.90064,52.37051],[4.89702,52.37145],[4.89415,52.37243],[4.89316,52.37259],[4.8932,52.37266],[4.89289,52.3727],[4.89313,52.37311]]},"pijp":{"m":2415,"min":32,"line":[[4.89507,52.3554],[4.89335,52.35506],[4.8929,52.35594],[4.89255,52.35586],[4.89264,52.35667],[4.89156,52.35672],[4.89152,52.35722],[4.89087,52.35753],[4.89111,52.35874],[4.89185,52.35925],[4.89107,52.3597],[4.89112,52.36037],[4.89326,52.36668],[4.89332,52.36742],[4.89183,52.36903],[4.89313,52.37311]]}};
  function ic(k, s, c) { return '<svg class="i i-' + (s || 20) + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (I[k] || '') + '</svg>'; }
  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return [].slice.call((r || document).querySelectorAll(q)); }

  // ---------- Fixture: one trip, the same in every shell ----------
  var ANCHOR = { name: 'Dam Square', lat: 52.3731, lng: 4.8932 };
  var READ = '10:46 am';
  var TRIP = { place: 'Amsterdam', full: 'Amsterdam, Netherlands', cin: 'Mon 21 Dec', cout: 'Thu 24 Dec', range: '21 to 24 Dec 2026', nights: 3, adults: 2, rooms: 1, matters: ['Queen bed', 'Private bathroom', 'Rated 8+'] };
  var SELLERS = ['Booking.com', 'Expedia', 'Trivago', 'Airbnb'];
  // ticks follow TRIP.matters: 1 the seller states it, 0 the seller states otherwise, null the seller does not say.
  var STAYS = [
    { id: 'centrum', n: 'Sample Hotel Centrum', area: 'Centrum', lat: 52.3655, lng: 4.8850, total: 271, night: 90, tax: 'taxes included', rate: 8.4, rev: '1,200 reviews', cancel: 'Non-refundable', free: false, room: 'Premium Queen Room', sellers: [['Booking.com', 271], ['Expedia', 279], ['Trivago', 284]], ticks: [1, 1, 1] },
    { id: 'canal', n: 'Sample Canal House', area: 'Plantage', lat: 52.3650, lng: 4.9060, total: 298, night: 99, tax: 'taxes included', rate: 8.8, rev: '640 reviews', cancel: 'Free cancellation until 18 Dec', free: true, room: 'Queen Room, canal side', sellers: [['Expedia', 298], ['Booking.com', 305]], ticks: [1, 1, 1] },
    { id: 'jordaan', n: 'Sample Hotel Jordaan', area: 'Jordaan', lat: 52.3760, lng: 4.8835, total: 312, night: 104, tax: 'tax not stated', warn: ['tax not stated'], rate: 8.6, rev: '2,310 reviews', cancel: 'Free cancellation until 19 Dec', free: true, room: 'Deluxe Queen Room', sellers: [['Booking.com', 312], ['Trivago', 318]], ticks: [1, 1, 1] },
    { id: 'museum', n: 'Sample Boutique Hotel and Apartments Museum Quarter Amsterdam', area: 'Museum Quarter', lat: 52.3565, lng: 4.8770, total: 1352, night: 451, tax: 'taxes included', rate: 9.0, rev: '418 reviews', cancel: 'Free cancellation until 20 Dec', free: true, room: 'Queen Suite with kitchenette', sellers: [['Trivago', 1352], ['Expedia', 1360]], ticks: [1, 1, 1] },
    { id: 'oost', n: 'Sample Hostel Oost', area: 'Oost', lat: 52.3620, lng: 4.9250, total: 164, night: 55, from: true, tax: 'tax not stated', warn: ['tax not stated', 'room not verified'], rate: 7.8, rev: '3,050 reviews', cancel: 'Free cancellation until 20 Dec', free: true, room: 'Private double room', sellers: [['Booking.com', 164]], ticks: [1, 1, 0], bend: 'Rated 7.8. You asked for 8+.' },
    { id: 'pijp', n: 'Sample Studio De Pijp', area: 'De Pijp', lat: 52.3555, lng: 4.8950, total: 240, night: 80, from: true, tax: 'tax not stated', warn: ['tax not stated', 'bed size not stated'], rate: 8.2, rev: '9 reviews', few: true, cancel: 'Cancellation not stated', free: false, room: 'Studio', sellers: [['Trivago', 240]], ticks: [null, 1, 1], aside: 'The seller does not state the bed size.' }
  ];
  STAYS.forEach(function (s) { var r = ROUTES[s.id]; s.walk = r.min; s.metres = r.m; s.route = r.line; });
  function stay(id) { return STAYS.filter(function (s) { return s.id === id; })[0]; }
  function money(n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function price(s) { return (s.from ? 'From ' : '') + money(s.total); }

  // ---------- Small parts ----------
  function photo(label, cls) { return '<div class="ph' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + label + ' slot. The fixture holds no seller photo.">' + ic('images', 24) + '<span>' + label + '</span></div>'; }
  function illus(cls, cap) { return '<div class="ph' + (cls ? ' ' + cls : '') + '"><img src="/img/season/amsterdam-winter-960.webp" srcset="/img/season/amsterdam-winter-640.webp 640w, /img/season/amsterdam-winter-960.webp 960w, /img/season/amsterdam-winter-1280.webp 1280w" sizes="(max-width: 700px) 100vw, 480px" alt="Illustration: a room with a winter view of an Amsterdam canal" loading="lazy"><span class="cap">' + (cap || 'Amsterdam · Winter · Illustration') + '</span></div>'; }
  function ticks(s, on) {
    return '<ul class="ticks">' + TRIP.matters.map(function (m, i) {
      if (on && on.indexOf(m) < 0) return '';
      var t = s.ticks[i];
      return t === 1 ? '<li class="yes">' + ic('check', 16) + m + '</li>' : t === 0 ? '<li class="no">' + ic('x', 16) + m + (m === 'Rated 8+' ? ' · rated ' + s.rate : '') + '</li>' : '<li class="no">' + ic('help', 16) + m + ' · not stated</li>';
    }).join('') + '</ul>';
  }
  function metaRow(s) {
    return '<ul class="meta"><li>' + ic('star', 16) + '<span class="num">' + s.rate.toFixed(1) + '</span> · ' + s.rev + (s.few ? ' <span class="badge warn">few reviews</span>' : '') + '</li><li>' + ic('walk', 16) + s.walk + ' min walk to ' + ANCHOR.name + '</li><li' + (s.free ? ' class="good"' : '') + '>' + ic('cal', 16) + s.cancel + '</li></ul>';
  }
  function warns(s) { return (s.warn || []).length ? '<p>' + s.warn.map(function (w) { return '<span class="badge warn">' + w + '</span>'; }).join(' ') + '</p>' : ''; }
  function sellersRow(s) {
    return '<ul class="sellers"><li>' + ic('clock', 16, 'muted') + 'Read ' + READ + '</li>' + s.sellers.map(function (x) { return '<li>' + ic('check', 16) + x[0] + ' <b>' + money(x[1]) + '</b></li>'; }).join('') + '</ul>';
  }
  function toast(text, undo) {
    var box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
    if (undo) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = function () { undo(); t.remove(); }; t.appendChild(b); }
    while (box.children.length > 1) box.firstChild.remove();
    box.appendChild(t); setTimeout(function () { t.remove(); }, undo ? 7000 : 4200);
  }
  var NOT_HERE = 'This step is not part of the shell prototypes.';
  // Rule for every shell: no field comes filled in. The fixture loads only when the traveller chooses "Load example" (the address then carries ?example=1).
  // Anything Roam remembers is offered as its own card with Use and Dismiss, and fills a field only after Use.
  var LOADED = /[?&]example=1/.test(location.search), EX1 = LOADED ? '?example=1' : '';
  function loadBtn(cls) { return '<a class="' + (cls || 'btn btn-s') + '" href="?example=1">Load example</a>'; }
  function none(h, p, btn) { return '<div class="card none"><p class="t-16">' + h + '</p><p class="t-14 muted">' + p + '</p>' + (btn ? '<p>' + loadBtn() + '</p>' : '') + '</div>'; }
  function offer(id, title, text) { return '<aside class="card offer" data-offer="' + id + '" aria-label="' + title + '"><p class="t-14"><b>' + title + '</b><span class="muted">' + text + '</span></p><span class="offer-a"><button type="button" class="btn btn-p" data-use="' + id + '">Use</button><button type="button" class="btn btn-s" data-dismiss="' + id + '">Dismiss</button></span></aside>'; }
  function pbar(cur, extra) {
    var L = [['a', 'A Stays'], ['b', 'B Results'], ['c', 'C Dashboard'], ['d', 'D Conversation']];
    return '<nav class="pbar" aria-label="Prototype"><b>Prototype · fixture data, no live prices</b>' + L.map(function (x) { return '<a href="/shells/' + x[0] + EX1 + '"' + (x[0] === cur ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('') + '<a href="/shells/">Compare</a>' + (extra || '') +
      '<b style="margin-left:16px">Data</b><a href="/shells/' + cur + '"' + (LOADED ? '' : ' aria-current="page"') + '>Empty</a><a href="/shells/' + cur + '?example=1"' + (LOADED ? ' aria-current="page"' : '') + '>Example</a></nav>';
  }
  function top(cur) {
    var T = [['a' + EX1, 'Stays'], ['c' + EX1, 'Trips'], ['c' + EX1 + '#circle', 'Circle']];
    return '<header class="top"><div class="top-in"><a class="brand" href="/shells/a' + EX1 + '" aria-label="Roam, Stays">roam<b>.</b></a><nav class="tabs" aria-label="Main">' + T.map(function (x) { return '<a href="/shells/' + x[0] + '"' + (x[1] === cur ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('') + '</nav></div></header>';
  }
  function trustLine() { return '<p class="trust">' + ic('shield', 16) + '<span>Prices are read from Trivago, Tripadvisor, Expedia, Booking.com and Airbnb. You book and pay on the seller’s own page.</span></p>'; }
  function mattersChips(state, attr) {
    return TRIP.matters.concat(['Free cancellation', 'Breakfast', 'WiFi']).map(function (m) { var on = state.indexOf(m) >= 0; return '<button type="button" class="chip" ' + (attr || 'data-m') + '="' + m + '" aria-pressed="' + on + '">' + ic('check', 16) + m + '</button>'; }).join('');
  }

  // ---------- The map: price pins that stay in step with the cards, an anchor pin, and the walking route to it ----------
  function mountMap(el, onPick) {
    var api = {}, list = [], pins = {}, sel = null, map = null, marks = [], legM = null, ready = false;
    el.innerHTML = '<div class="gl"></div><p class="map-att" hidden></p>';
    function pinEl(s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pin' + (s.id === api.best ? ' best' : ''); b.textContent = price(s);
      b.setAttribute('aria-pressed', s.id === sel ? 'true' : 'false'); b.setAttribute('aria-label', s.n + ', ' + price(s) + ' total, ' + s.walk + ' minute walk to ' + ANCHOR.name);
      b.addEventListener('click', function (e) { e.stopPropagation(); onPick(s.id, true); });
      b.addEventListener('mouseenter', function () { api.onHover && api.onHover(s.id, true); }); b.addEventListener('mouseleave', function () { api.onHover && api.onHover(s.id, false); });
      pins[s.id] = b; return b;
    }
    function anchorEl() { var d = document.createElement('div'); d.className = 'anchor'; d.innerHTML = '<span>' + ic('pin', 16) + '</span><small>' + ANCHOR.name + ' · centre</small>'; return d; }
    function legEl(s) { var d = document.createElement('div'); d.className = 'leg'; d.innerHTML = ic('walk', 16) + s.walk + ' min walk'; return d; }
    function wrap(e) { var w = document.createElement('div'); w.className = 'gl-m'; w.appendChild(e); return w; }
    function bounds() { var P = list.map(function (s) { return [s.lng, s.lat]; }).concat([[ANCHOR.lng, ANCHOR.lat]]), a = [Infinity, Infinity], b = [-Infinity, -Infinity]; P.forEach(function (p) { a[0] = Math.min(a[0], p[0]); a[1] = Math.min(a[1], p[1]); b[0] = Math.max(b[0], p[0]); b[1] = Math.max(b[1], p[1]); }); return [a, b]; }
    // With MapLibre
    function glDraw() {
      marks.forEach(function (m) { m.remove(); }); marks = []; pins = {};
      marks.push(new maplibregl.Marker({ element: wrap(anchorEl()), anchor: 'bottom' }).setLngLat([ANCHOR.lng, ANCHOR.lat]).addTo(map));
      list.forEach(function (s) { marks.push(new maplibregl.Marker({ element: wrap(pinEl(s)), anchor: 'center' }).setLngLat([s.lng, s.lat]).addTo(map)); });
      glRoute();
    }
    function glRoute() {
      if (!ready) return; var s = sel && list.filter(function (x) { return x.id === sel; })[0];
      map.getSource('route').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: s ? s.route : [] } });
      if (legM) { legM.remove(); legM = null; }
      if (s) { var mid = s.route[Math.floor(s.route.length / 2)]; legM = new maplibregl.Marker({ element: wrap(legEl(s)), anchor: 'bottom', offset: [0, -10] }).setLngLat(mid).addTo(map); }
    }
    // Without it: plain map tiles from OpenStreetMap laid out by hand, so the page still shows the positions.
    var Z = 13;
    function proj(lat, lng) { var n = 256 * Math.pow(2, Z), r = lat * Math.PI / 180; return [(lng + 180) / 360 * n, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n]; }
    function flatDraw() {
      var w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; Z = w < 520 ? 13 : 14;
      var B = bounds(), c = proj((B[0][1] + B[1][1]) / 2, (B[0][0] + B[1][0]) / 2), x0 = c[0] - w / 2, y0 = c[1] - h / 2, g = $('.gl', el), html = '<div class="tiles">';
      for (var tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + w) / 256); tx++) for (var ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + h) / 256); ty++) html += '<img alt="" src="https://tile.openstreetmap.org/' + Z + '/' + tx + '/' + ty + '.png" style="left:' + Math.round(tx * 256 - x0) + 'px;top:' + Math.round(ty * 256 - y0) + 'px">';
      var s = sel && list.filter(function (x) { return x.id === sel; })[0], line = s ? s.route.map(function (p) { var q = proj(p[1], p[0]); return (q[0] - x0).toFixed(1) + ',' + (q[1] - y0).toFixed(1); }).join(' ') : '';
      g.innerHTML = html + '</div><svg><polyline points="' + line + '" fill="none" stroke="#1F4FD8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8"/></svg>';
      function place(e, lat, lng) { var q = proj(lat, lng); e.style.left = (q[0] - x0) + 'px'; e.style.top = (q[1] - y0) + 'px'; g.appendChild(e); }
      pins = {}; place(anchorEl(), ANCHOR.lat, ANCHOR.lng); list.forEach(function (x) { place(pinEl(x), x.lat, x.lng); });
      if (s) { var mid = s.route[Math.floor(s.route.length / 2)]; place(legEl(s), mid[1], mid[0]); }
      var att = $('.map-att', el); att.hidden = false; att.innerHTML = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
    }
    try {
      if (!window.maplibregl) throw new Error('no library');
      map = new maplibregl.Map({ container: $('.gl', el), style: 'https://tiles.openfreemap.org/styles/positron', center: [4.899, 52.3665], zoom: 12.6, attributionControl: false, dragRotate: false, pitchWithRotate: false });
      map.addControl(new maplibregl.AttributionControl({ compact: true }), window.innerWidth <= 700 ? 'top-left' : 'bottom-right');
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      map.on('load', function () {
        map.addSource('route', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'LineString', coordinates: [] } } });
        map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#1F4FD8', 'line-width': 4, 'line-dasharray': [0.1, 1.8] } });
        ready = true; glRoute(); map.resize(); api.fit();
        if (window.innerWidth <= 700) { var at = el.querySelector('.maplibregl-ctrl-attrib'); if (at) { at.classList.remove('maplibregl-compact-show'); at.removeAttribute('open'); } }   // on a phone the credit stays one tap away behind the information button
      });
    } catch (e) { map = null; window.addEventListener('resize', flatDraw); }
    api.kind = function () { return map ? 'MapLibre' : 'plain tiles'; };
    api.set = function (L, best) { list = L; api.best = best; if (sel && !L.some(function (s) { return s.id === sel; })) sel = null; if (map) { glDraw(); api.fit(); } else flatDraw(); };
    api.fit = function () { if (map && list.length) { var h = el.clientHeight, w = el.clientWidth, py = Math.max(24, Math.min(64, h / 6)), px = Math.max(32, Math.min(64, w / 7)); map.fitBounds(bounds(), { padding: { top: py + 8, bottom: py + (api.padBottom || 0), left: px, right: px }, duration: 0, maxZoom: 15 }); } };
    api.select = function (id) { sel = id; if (map) { Object.keys(pins).forEach(function (k) { pins[k].setAttribute('aria-pressed', k === id ? 'true' : 'false'); }); glRoute(); } else flatDraw(); };
    api.hover = function (id, on) { if (pins[id]) pins[id].classList.toggle('hov', !!on); };
    api.resize = function () { if (map) { map.resize(); api.fit(); } else flatDraw(); };
    return api;
  }

  // ================= Shell A: Stays, full hero search =================
  function shellA(root) {
    var who = LOADED ? { a: TRIP.adults, c: 0, r: TRIP.rooms } : { a: 0, c: 0, r: 0 }, on = [], mem = LOADED ? 'offer' : 'none';
    var F = LOADED ? { w: TRIP.full, i: TRIP.cin, o: TRIP.cout } : { w: '', i: '<span class="ph-t">Add date</span>', o: '<span class="ph-t">Add date</span>' };
    function whoText() { if (!who.a) return '<span class="ph-t">Add guests</span>'; return who.a + (who.a === 1 ? ' adult' : ' adults') + (who.c ? ', ' + who.c + (who.c === 1 ? ' child' : ' children') : '') + ' · ' + who.r + (who.r === 1 ? ' room' : ' rooms'); }
    function steppers() {
      return [['a', 'Adults', 0, 8], ['c', 'Children', 0, 6], ['r', 'Rooms', 0, 4]].map(function (x) {
        return '<div class="step"><span>' + x[1] + '</span><span class="step-c"><button type="button" data-s="' + x[0] + '" data-d="-1" aria-label="Fewer ' + x[1].toLowerCase() + '"' + (who[x[0]] <= x[2] ? ' disabled' : '') + '>' + ic('minus', 16) + '</button><output aria-live="polite">' + who[x[0]] + '</output><button type="button" data-s="' + x[0] + '" data-d="1" aria-label="More ' + x[1].toLowerCase() + '"' + (who[x[0]] >= x[3] ? ' disabled' : '') + '>' + ic('plus', 16) + '</button></span></div>';
      }).join('') + '<p style="margin-top:12px"><button type="button" class="btn btn-s" data-close>Done</button></p>';
    }
    root.innerHTML = pbar('a') + top('Stays') +
      '<section class="hero">' + (LOADED ? '<img src="/img/season/amsterdam-winter-1280.webp" srcset="/img/season/amsterdam-winter-640.webp 640w, /img/season/amsterdam-winter-960.webp 960w, /img/season/amsterdam-winter-1280.webp 1280w, /img/season/amsterdam-winter-1920.webp 1920w" sizes="100vw" alt="Illustration: a room with a winter view of an Amsterdam canal" fetchpriority="high">' : '<img src="/img/roam-zero-state-1280.webp" srcset="/img/roam-zero-state-640.webp 640w, /img/roam-zero-state-960.webp 960w, /img/roam-zero-state-1280.webp 1280w" sizes="100vw" alt="Illustration: a hotel room with a suitcase by the bed" fetchpriority="high">') +
      '<div class="hero-in"><h1 class="t-28">Where are you going?</h1>' +
      '<div class="pill" role="search"><label class="seg wide"><span class="l">Where</span><input value="' + F.w + '" placeholder="City, area or address" aria-label="Where" autocomplete="off"></label>' +
      '<button type="button" class="seg" data-date><span class="l">Check-in</span><span class="v">' + F.i + '</span></button><button type="button" class="seg" data-date><span class="l">Check-out</span><span class="v">' + F.o + '</span></button>' +
      '<button type="button" class="seg" data-who aria-expanded="false" aria-controls="popd"><span class="l">Who</span><span class="v who-v"></span></button>' +
      '<a class="btn btn-p" data-go href="/shells/b' + EX1 + '">' + ic('search', 20) + 'Search</a><div class="pop" id="popd"></div></div></div><p class="cap">' + (LOADED ? 'Amsterdam · Winter · Illustration' : 'Illustration') + '</p></section>' +
      '<div class="a-fields" role="search"><div class="full"><label class="label" for="aw">Where</label><input class="input" id="aw" value="' + F.w + '" placeholder="City, area or address" autocomplete="off"></div>' +
      '<div><span class="label">Check-in</span><button type="button" class="input" data-date>' + F.i + '</button></div><div><span class="label">Check-out</span><button type="button" class="input" data-date>' + F.o + '</button></div>' +
      '<div class="full"><span class="label">Who</span><button type="button" class="input who-v" data-who aria-expanded="false" aria-controls="popm"></button></div><div class="pop" id="popm"></div>' +
      '<a class="btn btn-p full" data-go href="/shells/b' + EX1 + '">' + ic('search', 20) + 'Search</a></div>' +
      '<main class="wrap a-below"><div class="mem-h" style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 16px"><span class="label" id="aml" style="margin:0">What matters in this accommodation?</span><span class="t-14 muted" id="amn"></span></div>' +
      '<div class="chips" role="group" aria-labelledby="aml" style="margin-top:12px" id="am"></div><div id="ao"></div>' +
      '<div class="a-row"><a class="link" href="/shells/d' + EX1 + '">Start with your plans' + ic('cright', 16) + '</a>' + (LOADED ? '' : loadBtn()) + trustLine() + '</div></main>' +
      '<footer class="foot">Roam may earn a commission, and it never affects ranking.</footer>';
    function draw() {
      $$('.who-v', root).forEach(function (e) { e.innerHTML = whoText(); });
      $$('.pop', root).forEach(function (p) { p.innerHTML = steppers(); });
      $('#am').innerHTML = mattersChips(on);
      $('#amn').innerHTML = on.length ? on.length + ' chosen. <button type="button" class="link" data-clear>Clear</button>' : 'Nothing is chosen. Choose what matters, or leave it open.';
      $('#ao').innerHTML = mem === 'offer' ? offer('m', 'From your last search', TRIP.matters.join(' · ')) : '';
    }
    draw();
    root.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (g && !LOADED) { e.preventDefault(); toast('Add a place and dates first, or load the example.'); return; }
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.use) { mem = 'used'; on = TRIP.matters.slice(); draw(); toast('What matters was filled from your last search.', function () { mem = 'offer'; on = []; draw(); }); return; }
      if (t.dataset.dismiss) { mem = 'no'; draw(); toast('Dismissed.', function () { mem = 'offer'; draw(); }); return; }
      if (t.hasAttribute('data-who')) { var p = $('#' + t.getAttribute('aria-controls')), o = !p.classList.contains('open'); p.classList.toggle('open', o); t.setAttribute('aria-expanded', o); }
      else if (t.hasAttribute('data-close')) { $$('.pop', root).forEach(function (p) { p.classList.remove('open'); }); $$('[data-who]', root).forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
      else if (t.dataset.s) { who[t.dataset.s] += +t.dataset.d; var open = $$('.pop.open', root).map(function (p) { return p.id; }); draw(); open.forEach(function (id) { $('#' + id).classList.add('open'); }); }
      else if (t.dataset.m) { var i = on.indexOf(t.dataset.m); if (i >= 0) on.splice(i, 1); else on.push(t.dataset.m); draw(); }
      else if (t.hasAttribute('data-clear')) { var was = on.slice(); on = []; draw(); toast('What matters was cleared.', function () { on = was; draw(); }); }
      else if (t.hasAttribute('data-date')) toast('The date picker is not part of the shell prototypes.');
    });
  }

  // ================= Shell B: results, map plus list =================
  function shellB(root) {
    var state = (location.search.match(/state=(\w+)/) || [])[1] || 'done', gone = {}, saved = {}, sel = null, map;
    var st = [['done', 'Done'], ['loading', 'Loading'], ['partial', 'Partial'], ['error', 'Seller error']].map(function (x) { return '<a href="/shells/b?example=1' + (x[0] === 'done' ? '' : '&state=' + x[0]) + '"' + (x[0] === state ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('');
    if (!LOADED) {
      root.innerHTML = pbar('b') + top('Stays') + '<div class="sum"><div class="sum-in"><a class="sum-q unset" href="/shells/a" aria-label="Search: place, dates and guests. Nothing is set."><span>Where</span><span>Dates</span><span>Guests</span>' + ic('search', 16) + '</a></div></div>' +
        '<div class="b-split"><main class="b-list">' + none('No search yet', 'Add a place and dates to see stays.', true) + '</main><aside class="b-map" aria-label="Map"><div class="map"><p class="map-none">' + ic('map', 24) + 'Stays appear here after a search.</p></div></aside></div>';
      return;
    }
    document.body.classList.add('has-float');
    root.innerHTML = pbar('b', '<b style="margin-left:16px">State</b>' + st) + top('Stays') +
      '<div class="sum"><div class="sum-in"><a class="sum-q" href="/shells/a?example=1" aria-label="Change the search: ' + TRIP.place + ', ' + TRIP.range + ', ' + TRIP.adults + ' adults"><span>' + TRIP.place + '</span><span>21 to 24 Dec</span><span>' + TRIP.adults + ' adults</span>' + ic('sliders', 16) + '</a>' +
      '<div class="sum-m" aria-label="What matters">' + TRIP.matters.map(function (m) { return '<span class="chip static" aria-pressed="true">' + ic('check', 16) + m + '</span>'; }).join('') + '</div><span class="sum-n" id="bn"></span></div></div>' +
      '<div class="b-split"><main class="b-list" id="bl"></main><aside class="b-map" aria-label="Map of the stays"><div class="map" id="bm"></div><p class="map-note">Each stay is placed by the position its seller gives. Choose a price to see the walk to ' + ANCHOR.name + '.</p><a class="card mini" id="bmini" hidden></a></aside></div>' +
      '<button type="button" class="b-toggle" id="bt">' + ic('map', 20) + '<span>Map</span></button>';
    function card(s, pick) {
      return '<article class="card stay' + (pick ? ' pick' : '') + (s.id === sel ? ' sel' : '') + '" data-id="' + s.id + '">' + photo('Seller photo') + '<div class="stay-b">' + (pick ? '<p class="kicker">Best match · lowest total with everything you asked for</p>' : s.bend ? '<p class="kicker">' + s.bend + '</p>' : '') +
        '<div class="stay-h"><div><h3 class="t-16">' + s.n + '</h3><p class="t-14 muted">' + s.area + ', Amsterdam · ' + s.room + '</p></div><p class="stay-p"><b>' + price(s) + '</b><small>total · ' + s.tax + '</small><small>' + money(s.night) + ' per night</small></p></div>' +
        metaRow(s) + ticks(s) + warns(s) + sellersRow(s) +
        '<div class="stay-a"><button type="button" class="btn ' + (pick ? 'btn-p' : 'btn-s') + '" data-act="open">Explore this stay</button><button type="button" class="btn btn-s" data-act="save" aria-pressed="' + !!saved[s.id] + '">' + ic(saved[s.id] ? 'bookmarked' : 'bookmark', 16) + (saved[s.id] ? 'Saved' : 'Save') + '</button><button type="button" class="btn btn-s" data-act="no">Not for me</button></div></div></article>';
    }
    function skel(n) { var h = ''; while (n--) h += '<div class="card sk-card" aria-hidden="true"><i class="sk a"></i><div class="b"><i class="sk" style="width:60%"></i><i class="sk" style="width:40%"></i><i class="sk" style="width:80%"></i><i class="sk" style="width:50%"></i></div></div>'; return h; }
    function progress(done) {
      var rows = [['Booking.com', 'ok', '3 stays'], ['Expedia', 'ok', '2 stays'], ['Trivago', done > 2 ? 'ok' : 'now', done > 2 ? '3 stays' : 'reading'], ['Airbnb', 'wait', 'waiting']];
      return '<div class="card progress" role="status"><p class="t-16">Reading prices for ' + TRIP.place + ', ' + TRIP.range + '</p><p class="t-14 muted">' + (done > 2 ? 'Three of four sellers have replied. The stays read so far are shown below.' : 'Two of four sellers have replied. This usually takes under a minute.') + '</p><div class="bar"><i style="width:' + (done > 2 ? 75 : 50) + '%"></i></div><ul>' +
        rows.map(function (r) { return '<li class="' + r[1] + '">' + (r[1] === 'ok' ? ic('check', 16) : '<span class="dot"></span>') + r[0] + ' · ' + r[2] + '</li>'; }).join('') + '</ul></div>';
    }
    function draw() {
      var L = STAYS.filter(function (s) { return !gone[s.id]; }), fit = L.filter(function (s) { return !s.bend && !s.aside; }), pk = fit[0], rest = fit.slice(1), bend = L.filter(function (s) { return s.bend; }), aside = L.filter(function (s) { return s.aside; }), h = '';
      if (state === 'loading') h = progress(2) + skel(3);
      else if (state === 'partial') h = progress(3) + '<h2 class="t-20">Read so far</h2>' + card(STAYS[0], false) + card(STAYS[1], false) + skel(2);
      else {
        if (state === 'error') h += '<div class="alert" role="status">' + ic('info', 20) + '<span><b>Airbnb did not reply.</b> Stays from Booking.com, Expedia and Trivago are shown.</span><button type="button" class="link" data-act="retry">Try Airbnb again</button></div>';
        h += '<p class="fresh">' + ic('clock', 16) + '<span>Prices read today at ' + READ + '. Totals are for the whole stay: ' + TRIP.nights + ' nights, ' + TRIP.adults + ' adults, ' + TRIP.rooms + ' room, in US dollars.<button type="button" class="link" data-act="again">Read again</button></span></p>';
        if (pk) h += '<h2 class="t-20">Best match</h2>' + card(pk, true);
        if (rest.length) h += '<h2 class="t-20">Other good options</h2><p class="b-note">Each has everything you asked for. Lowest total first.</p>' + rest.map(function (s) { return card(s); }).join('');
        if (bend.length) h += '<h2 class="t-20">Cheaper if you bend one thing</h2>' + bend.map(function (s) { return card(s); }).join('');
        if (aside.length) h += '<h2 class="t-20">Set aside</h2><p class="b-note">' + aside.length + ' stay could not be checked against what matters to you.</p>' + aside.map(function (s) { return card(s); }).join('');
        if (!L.length) h += '<div class="card" style="padding:24px"><p class="t-16">No stays are left in this list.</p><p class="t-14 muted">Undo the last change, or change the search.</p></div>';
      }
      $('#bl').innerHTML = h;
      var shown = state === 'loading' ? [] : state === 'partial' ? STAYS.slice(0, 2) : L;
      $('#bn').textContent = state === 'loading' ? 'Reading prices' : shown.length + (shown.length === 1 ? ' stay' : ' stays') + (state === 'partial' ? ' so far' : '');
      if (map) { map.set(shown, state === 'done' || state === 'error' ? (pk && pk.id) : null); if (sel) map.select(sel); }
      mini();
    }
    function mini() { var m = $('#bmini'), s = sel && stay(sel); if (!s || gone[sel]) { m.hidden = true; return; } m.hidden = false; m.href = '#' + s.id; m.innerHTML = photo('Seller photo') + '<span style="display:grid;gap:4px;min-width:0"><b class="t-14" style="font-weight:600">' + s.n + '</b><span class="t-14"><b>' + price(s) + '</b> total · ' + s.tax + '</span><span class="t-12 muted">' + s.walk + ' min walk to ' + ANCHOR.name + ' · rated ' + s.rate + '</span></span>'; }
    function pick(id, fromMap) {
      sel = id; $$('.stay', root).forEach(function (c) { c.classList.toggle('sel', c.dataset.id === id); }); map.select(id); mini();
      if (fromMap && !document.body.classList.contains('mapview')) { var c = $('.stay[data-id="' + id + '"]'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    map = mountMap($('#bm'), pick); map.onHover = function (id, on) { var c = $('.stay[data-id="' + id + '"]'); if (c) c.style.borderColor = on ? 'var(--c-text-2)' : ''; };
    draw();
    root.addEventListener('mouseover', function (e) { var c = e.target.closest('.stay'); if (c) map.hover(c.dataset.id, true); });
    root.addEventListener('mouseout', function (e) { var c = e.target.closest('.stay'); if (c) map.hover(c.dataset.id, false); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'), c = e.target.closest('.stay'), id = c && c.dataset.id;
      if ($('#bt').contains(e.target)) { var on = document.body.classList.toggle('mapview'); $('#bt').innerHTML = ic(on ? 'list' : 'map', 20) + '<span>' + (on ? 'List' : 'Map') + '</span>'; if (on) { map.padBottom = 170; map.resize(); if (!sel) pick(STAYS[0].id); } return; }
      if (!b) { if (c) pick(id); return; }
      var a = b.dataset.act;
      if (a === 'open') toast('The stay page is not part of the shell prototypes.');
      else if (a === 'save') { saved[id] = !saved[id]; draw(); toast(saved[id] ? 'Saved to your shortlist.' : 'Removed from your shortlist.', function () { saved[id] = !saved[id]; draw(); }); }
      else if (a === 'no') { gone[id] = 1; if (sel === id) sel = null; draw(); toast(stay(id).n.slice(0, 28) + ' was set aside.', function () { delete gone[id]; draw(); }); }
      else if (a === 'retry') toast('Airbnb still did not reply. The other sellers’ prices are unchanged.');
      else if (a === 'again') toast('In the live pages this reads every price again and marks what changed.');
    });
  }

  // ================= Shell C: app dashboard =================
  function shellC(root) {
    var on = LOADED ? TRIP.matters.slice() : [], circle = true, prop = 'open';
    var NAV = [['Stays', 'search', '/shells/a'], ['Trips', 'route', '/shells/c'], ['Circle', 'people', '/shells/c#circle'], ['Saved', 'bookmark', '/shells/c#saved']];
    document.body.classList.add('has-bnav');
    function sl(s) {
      return '<article class="card sl">' + photo('Seller photo') + '<div class="sl-b"><h3 class="t-16">' + s.n + '</h3><p class="sl-p"><b>' + price(s) + '</b><span class="t-14 muted">total · ' + s.tax + '</span></p>' + metaRow(s) + '<p class="t-12 muted">Read today at ' + READ + ' on ' + s.sellers[0][0] + '. The price may have changed.</p><div class="stay-a"><button type="button" class="btn btn-s" data-act="open">Explore this stay</button><button type="button" class="link" data-act="again">Read the price again</button></div></div></article>';
    }
    function draw() {
      var j = stay('jordaan');
      if (!LOADED) {
        $('#cmain').innerHTML = '<h1 class="t-28">Trips</h1>' +
          '<section><div class="sec-h"><h2 class="t-20">Current trip</h2></div>' + none('No trip yet', 'Start a search or tell Roam your plans. Your trip appears here.', true) + '</section>' +
          '<section class="sec"><div class="sec-h"><h2 class="t-20">Booked</h2></div><p class="t-14 muted">Nothing booked yet.</p></section>' +
          '<section class="sec" id="saved"><div class="sec-h"><h2 class="t-20">Shortlist</h2></div><p class="t-14 muted">Nothing saved yet.</p></section>' +
          '<section class="sec" id="circle"><div class="sec-h"><h2 class="t-20">Recommended by your circle</h2><a class="link" href="#circle">Invite someone</a></div><p class="t-14 muted">No one is in your circle yet.</p></section>' +
          '<section class="sec"><div class="sec-h"><h2 class="t-20">What Roam remembers</h2><span class="t-14 muted">Kept on this device only</span></div><p class="t-14 muted">Nothing is remembered.</p></section>';
        return;
      }
      $('#cmain').innerHTML = '<h1 class="t-28">Trips</h1>' +
        '<section aria-labelledby="c1"><div class="sec-h"><h2 class="t-20" id="c1">Current trip</h2></div><article class="card trip">' + illus() + '<div class="trip-b"><div><h3 class="t-20">' + TRIP.place + '</h3><p class="t-14 muted">' + TRIP.range + ' · ' + TRIP.nights + ' nights · ' + TRIP.adults + ' adults · ' + TRIP.rooms + ' room</p></div>' +
        '<ul class="prog"><li class="done">' + ic('check', 16) + 'Place, dates and travellers set</li><li class="done">' + ic('check', 16) + (prop === 'yes' ? 3 : 2) + ' stays saved to your shortlist</li><li class="todo">' + ic('clock', 16) + 'Not booked yet</li></ul>' +
        '<div class="stay-a"><a class="btn btn-p" href="/shells/b?example=1">Continue the search</a><button type="button" class="btn btn-s" data-act="cmp">Compare the shortlist</button></div></div></article></section>' +
        '<section class="sec" aria-labelledby="c2"><div class="sec-h"><h2 class="t-20" id="c2">Booked</h2><span class="t-14 muted">Confirmed by you</span></div><article class="card booked rec"><div>' + photo('Seller photo') + '</div><div class="rec-b"><p><span class="badge ok">' + ic('check', 16) + 'Booked</span></p><h3 class="t-16">Sample Hotel Rotterdam</h3><p class="t-14 muted">Rotterdam · 24 to 26 Dec 2026 · 2 nights · 2 adults</p><p class="t-14"><b>$198</b> total, as you reported it. Booked on Booking.com.</p><div class="stay-a"><button type="button" class="btn btn-s" data-act="open">See the booking</button></div></div></article></section>' +
        '<section class="sec" id="saved" aria-labelledby="c3"><div class="sec-h"><h2 class="t-20" id="c3">Shortlist</h2><span class="t-14 muted">Saved by you</span></div><div class="grid2">' + sl(stay('centrum')) + sl(stay('canal')) + (prop === 'yes' ? sl(j) : '') + '</div></section>' +
        '<section class="sec" aria-labelledby="c4"><div class="sec-h"><h2 class="t-20" id="c4">Roam suggests</h2><span class="t-14 muted">A suggestion, not a booking</span></div>' +
        (prop === 'open' ? '<article class="card prop rec"><div>' + photo('Seller photo') + '</div><div class="rec-b"><p><span class="badge acc">Suggestion · not booked</span></p><h3 class="t-16">' + j.n + '</h3><p class="t-14"><b>' + price(j) + '</b> total · ' + j.tax + '</p>' + metaRow(j) + '<p class="t-14 muted">Why: it has everything you asked for and is the shortest walk to ' + ANCHOR.name + ' of the stays read. Read today at ' + READ + ' on Booking.com.</p><div class="stay-a"><button type="button" class="btn btn-p" data-act="yes">Add to shortlist</button><button type="button" class="btn btn-s" data-act="rej">Not for me</button></div></div></article>' : '<p class="t-14 muted">' + (prop === 'yes' ? j.n + ' is in your shortlist above.' : 'No suggestion at the moment.') + '</p>') + '</section>' +
        '<section class="sec" id="circle" aria-labelledby="c5"><div class="sec-h"><h2 class="t-20" id="c5">Recommended by your circle</h2><a class="link" href="#circle">Invite someone</a></div><div class="grid2">' +
        [['A', 'Friend A (sample)', 'stayed with partner, May 2026', 'Sample Canal House', '<span class="badge acc">In this search · $298</span>'], ['B', 'Friend B (sample)', 'stayed for work, Sep 2026', 'Sample Hotel Vondelpark', '<span class="badge">Not found for these dates</span>']].map(function (r) { return '<article class="card rec"><div>' + photo('Seller photo') + '</div><div class="rec-b"><p class="who"><span class="av">' + r[0] + '</span><span><b style="font-weight:600">' + r[1] + '</b><br><span class="muted">' + r[2] + '</span></span></p><h3 class="t-16">' + r[3] + '</h3><p>' + r[4] + '</p></div></article>'; }).join('') + '</div></section>' +
        '<section class="sec" aria-labelledby="c6"><div class="sec-h"><h2 class="t-20" id="c6">What Roam remembers</h2><span class="t-14 muted">Kept on this device only</span></div><div class="card mem"><p class="t-14 muted">Roam offers these as suggestions on your next search. Nothing fills in until you choose Use. Remove any of them at any time.</p>' +
        '<div class="mem-r"><span class="t-14" style="font-weight:600">What matters</span>' + (on.length ? on.map(function (m) { return '<button type="button" class="chip has-i" data-rm="' + m + '" aria-label="Remove ' + m + '">' + m + ic('x', 16) + '</button>'; }).join('') : '<span class="t-14 muted">Nothing remembered.</span>') + (on.length ? '<button type="button" class="link" data-act="clr">Clear all</button>' : '') + '</div>' +
        '<div class="mem-r"><span class="t-14" style="font-weight:600">Circle</span><span class="t-14 muted">' + (circle ? '2 recommendations from 2 people are offered in results, with Use and Dismiss.' : 'Circle recommendations are not offered.') + '</span><button type="button" class="link" data-act="cir">' + (circle ? 'Stop offering' : 'Offer again') + '</button></div></div></section>';
    }
    root.innerHTML = pbar('c') + '<div class="mtop"><a class="brand" href="/shells/c">roam<b>.</b></a><span class="t-14 muted">Trips</span></div><div class="dash"><aside class="side"><a class="brand" href="/shells/c">roam<b>.</b></a>' +
      NAV.map(function (n, i) { return '<a class="nav" href="' + n[2].replace(/(#|$)/, EX1 + '$1') + '"' + (i === 1 ? ' aria-current="page"' : '') + '>' + ic(n[1], 20) + n[0] + (n[0] === 'Saved' && LOADED ? '<span class="badge">2</span>' : '') + '</a>'; }).join('') + trustLine() + '</aside><main class="main" id="cmain"></main></div>' +
      '<nav class="bnav" aria-label="Main">' + NAV.map(function (n, i) { return '<a href="' + n[2] + '"' + (i === 1 ? ' aria-current="page"' : '') + '>' + ic(n[1], 24) + n[0] + '</a>'; }).join('') + '</nav>';
    draw();
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.dataset.act;
      if (b.dataset.rm) { var m = b.dataset.rm, i = on.indexOf(m); on.splice(i, 1); draw(); toast(m + ' is no longer remembered.', function () { on.splice(i, 0, m); draw(); }); }
      else if (a === 'clr') { var was = on.slice(); on = []; draw(); toast('What matters was cleared.', function () { on = was; draw(); }); }
      else if (a === 'cir') { circle = !circle; draw(); }
      else if (a === 'yes' || a === 'rej') { prop = a === 'yes' ? 'yes' : 'no'; draw(); toast(a === 'yes' ? 'Added to your shortlist.' : 'The suggestion was set aside.', function () { prop = 'open'; draw(); }); }
      else if (a === 'again') toast('In the live pages this reads the price again and marks what changed.');
      else if (a) toast(NOT_HERE);
    });
  }

  // ================= Shell D: conversational start, then the split-screen workspace =================
  function shellD(root) {
    var EX = 'Amsterdam with my partner, 21 to 24 December. A queen bed and a private bathroom. Rated 8 or higher. Not sure about breakfast yet.';
    var on = [], text = LOADED ? EX : '', stage = (location.search.match(/stage=(\w+)/) || [])[1] || 'start';
    if (stage === 'work' && !LOADED) stage = 'start';   // the workspace needs a trip: it opens only after the plans were read and approved
    function start(read) {
      document.body.classList.remove('has-cmd');
      root.innerHTML = pbar('d', '<b style="margin-left:16px">Stage</b><a href="/shells/d' + EX1 + '" aria-current="page">Start</a><a href="/shells/d?stage=work&example=1">Workspace</a>') + top('Stays') +
        '<main class="conv"><h1 class="t-28">Tell Roam about your trip</h1><p class="muted">Start from one of these, or write it the way you would tell a friend.</p>' +
        '<div class="chips" role="group" aria-label="Ways to start"><button type="button" class="chip has-i" data-st="ex">' + ic('note', 16) + 'Load example</button><button type="button" class="chip has-i" data-st="up">' + ic('upload', 16) + 'Upload an itinerary</button><button type="button" class="chip has-i" data-st="ideas">' + ic('file', 16) + 'Paste rough ideas</button><a class="chip has-i" href="/shells/a' + EX1 + '">' + ic('search', 16) + 'Search a place</a></div>' +
        '<div class="composer"><label class="vh" for="dt">Your trip, in your own words</label><textarea id="dt" placeholder="For example: where, when, who is travelling, and what the room must have."></textarea><div class="composer-f"><span class="t-12 muted">Read once to find places, dates and travellers. Not stored.</span><button type="button" class="btn btn-p" id="dgo">Read my plans</button></div></div>' +
        '<p class="t-14 muted conv-note" id="dmem"></p><div id="dread"></div></main>';
      $('#dt').value = text;
      $('#dmem').textContent = 'Nothing is filled in for you. Roam reads only what you write or upload.';
      if (read) summary();
    }
    function summary() {
      function row(icn, k, v, act, open) { return '<li' + (open ? ' class="open"' : '') + '><span class="k">' + ic(icn, 16) + k + '</span><span class="v">' + v + '</span><button type="button" class="link" data-st="edit">' + act + '</button></li>'; }
      on = TRIP.matters.slice();   // taken from the traveller's own words, never from memory
      $('#dread').innerHTML = '<section class="card read" aria-labelledby="dr"><div class="read-h">' + illus('', 'Illustration') + '<div><h2 class="t-20" id="dr">Here is what Roam understood</h2><p class="t-14 muted">Taken from your words. Change anything that is wrong before the search runs.</p></div></div><ul class="rows">' +
        row('pin', 'Where', TRIP.full, 'Edit') + row('cal', 'Dates', 'Mon 21 to Thu 24 Dec 2026 · 3 nights', 'Edit') + row('people', 'Who', '2 adults · 1 room · with partner', 'Edit') +
        row('bed', 'What matters', '<span class="chips">' + on.map(function (m) { return '<span class="chip static" aria-pressed="true">' + ic('check', 16) + m + '</span>'; }).join('') + '</span>', 'Edit') +
        row('help', 'Breakfast', 'Not decided yet. Roam will not filter on it.', 'Decide', true) + row('tag', 'Budget', 'Not decided yet', 'Decide', true) +
        '</ul><div class="read-f"><button type="button" class="link" data-st="again">Start again</button><a class="btn btn-p" href="/shells/d?stage=work&example=1" data-st="ok">Looks right, find stays</a></div></section>';
      $('#dread').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function onStart(e) {
      var t = e.target.closest('[data-st], #dgo'); if (!t) return; var a = t.dataset.st;
      if (t.id === 'dgo') { text = $('#dt').value.trim(); if (!text) { $('#dt').focus(); toast('Write a few words about the trip, or load the example.'); return; } if (text !== EX) { toast('The prototype reads the example text only. Load the example.'); return; } t.disabled = true; t.textContent = 'Reading your plans'; $('#dread').innerHTML = '<div class="card sk-card" style="margin-top:32px" aria-hidden="true"><i class="sk a"></i><div class="b"><i class="sk" style="width:60%"></i><i class="sk" style="width:80%"></i><i class="sk" style="width:50%"></i></div></div>'; setTimeout(function () { t.disabled = false; t.textContent = 'Read my plans'; summary(); }, 900); }
      else if (a === 'ex') { text = EX; $('#dt').value = EX; $('#dt').focus(); }
      else if (a === 'clr') { var was = on.slice(); on = []; start(!!$('.read')); toast('What matters was cleared.', function () { on = was; start(!!$('.read')); }); }
      else if (a === 'again') { var keep = text; text = ''; start(false); toast('Started again.', function () { text = keep; start(true); }); }
      else if (a === 'up' || a === 'ideas' || a === 'edit') toast(a === 'edit' ? 'In the live pages this opens the field for a change.' : NOT_HERE);
    }
    // The workspace: the conversation and the controls on the left, the map, the trip and the suggested stays on the right.
    var slots, undoSlots, map, sel = null, wOn;
    // Four stays at most: the lowest totals among the stays that have everything still switched on.
    function curate() { var fit = STAYS.filter(function (s) { return !s.aside && s.ticks.every(function (t, i) { return wOn.indexOf(TRIP.matters[i]) < 0 || t === 1; }); }).sort(function (a, b) { return a.total - b.total; }); return fit.slice(0, 4).map(function (s) { return s.id; }); }
    function lowest(L) { var best = null; L.forEach(function (id) { if (!best || stay(id).total < stay(best).total) best = id; }); return best; }
    // A stay that is still suggested keeps its place. A stay that leaves gives its place to the stay that comes in.
    function settle(before, want) { var inc = want.filter(function (id) { return before.indexOf(id) < 0; }), out = before.map(function (id) { return want.indexOf(id) >= 0 ? id : inc.shift() || null; }).filter(Boolean); return out.concat(inc); }
    function pc(id, i) {
      var s = stay(id);
      return '<article class="card pc' + (id === sel ? ' sel' : '') + '" data-id="' + id + '">' + photo('Seller photo') + '<div class="pc-b">' + (id === lowest(slots) ? '<p class="kicker">Lowest total</p>' : '') + '<h3 class="t-14" style="font-weight:600">' + s.n + '</h3><p class="pc-p"><b>' + price(s) + '</b> <span class="t-12 muted">total · ' + s.tax + '</span></p>' +
        '<ul class="meta t-12"><li>' + ic('star', 16) + s.rate.toFixed(1) + '</li><li>' + ic('walk', 16) + s.walk + ' min</li><li' + (s.free ? ' class="good"' : '') + '>' + (s.free ? 'Free cancellation' : s.cancel) + '</li></ul>' + warns(s) + (s.bend && wOn.indexOf('Rated 8+') >= 0 ? '<p><span class="badge warn">' + s.bend + '</span></p>' : '') + (s.aside ? '<p><span class="badge warn">' + s.aside + '</span></p>' : '') +
        '<p class="t-12 muted">Read ' + READ + ' · ' + s.sellers[0][0] + '</p><div class="stay-a"><button type="button" class="btn btn-s" data-w="swap">Swap</button><button type="button" class="btn btn-s" data-w="save">Save</button></div></div></article>';
    }
    function drawCards(changed) {
      var box = $('#wcards');
      slots.forEach(function (id, i) {
        var cur = box.children[i];
        if (cur && cur.dataset.id === id && (!changed || changed.indexOf(i) < 0)) { cur.classList.toggle('sel', id === sel); return; }   // an unaffected card is left as it is
        var d = document.createElement('div'); d.innerHTML = pc(id, i); var n = d.firstChild; if (changed) n.classList.add('flash');
        if (cur) box.replaceChild(n, cur); else box.appendChild(n);
      });
      while (box.children.length > slots.length) box.lastChild.remove();
      var first = stay(lowest(slots)); $('#wtl').innerHTML = '<b>' + TRIP.place + '</b><span class="badge acc">Suggestion · not booked</span><span class="muted">' + (first ? first.n + ' · ' + price(first) + ' total' : 'No stay has everything you asked for.') + '</span>';
      $('#wcount').textContent = slots.length + ' of ' + STAYS.length + ' stays read';
      map.set(slots.map(stay), lowest(slots)); if (sel) map.select(sel);
    }
    function say(who, html) { var m = document.createElement('div'); m.className = 'msg ' + who; m.innerHTML = html; $('#wthread').appendChild(m); $('#wthread').scrollTop = 1e6; }
    function work() {
      wOn = on.slice(); slots = curate(); document.body.classList.add('has-cmd');
      root.innerHTML = pbar('d', '<b style="margin-left:16px">Stage</b><a href="/shells/d?example=1">Start</a><a href="/shells/d?stage=work&example=1" aria-current="page">Workspace</a>') + top('Stays') +
        '<div class="work"><section class="w-left" aria-label="Conversation"><div class="thread" id="wthread"></div>' +
        '<div class="cmd"><div class="chips" role="group" aria-label="Quick changes"><button type="button" class="chip" data-q="Cheaper">Cheaper</button><button type="button" class="chip" data-q="Closer to the centre">Closer to the centre</button><button type="button" class="chip" data-q="Free cancellation only">Free cancellation only</button></div>' +
        '<form class="cmd-in" id="wform"><label class="vh" for="wi">Ask for a change</label><input id="wi" placeholder="Ask for a change" autocomplete="off"><button class="btn btn-p" type="submit" aria-label="Send">' + ic('right', 20) + '</button></form></div></section>' +
        '<section class="w-right" aria-label="Trip, map and stays"><div class="w-map"><div class="map" id="wm"></div></div><div class="w-body">' +
        '<h2 class="t-20">Your trip</h2><ol class="tl"><li class="tl-i prop"><span class="kicker">Mon 21 to Thu 24 Dec · 3 nights</span><span id="wtl" style="display:contents"></span></li><li class="tl-i booked"><span class="kicker">Thu 24 to Sat 26 Dec · 2 nights</span><b>Rotterdam</b><span class="badge ok">' + ic('check', 16) + 'Booked · confirmed by you</span><span class="muted">Sample Hotel Rotterdam · $198 total, as you reported it</span></li></ol>' +
        '<div class="sec-h" style="margin:24px 0 12px"><h2 class="t-20" style="margin:0">Roam suggests for Amsterdam</h2><span class="t-14 muted" id="wcount"></span></div><div class="pcs" id="wcards"></div>' +
        '<p class="t-14 muted" style="margin-top:12px">Suggestions only. Nothing is booked until you book on the seller’s own page.</p></div></section></div>';
      map = mountMap($('#wm'), function (id, fromMap) { sel = id; drawCards(); map.select(id); if (fromMap) { var c = $('.pc[data-id="' + id + '"]'); if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
      map.onHover = function () {};
      say('me', EX);
      say('roam', '<p>Four stays have everything you asked for. One more is cheaper if you drop one thing, and one could not be checked.</p><p class="muted">Prices read today at ' + READ + '. Airbnb did not reply, so its stays are missing.</p><p class="src">' + ['Booking.com', 'Expedia', 'Trivago'].map(function (x) { return '<span class="badge">' + ic('check', 16) + x + '</span>'; }).join('') + '<span class="badge warn">Airbnb · no reply</span></p>' +
        '<div class="card mem" style="padding:12px"><p class="t-12 muted">What Roam is using. Turn one off and only the stays it affects change.</p><div class="mem-r" id="wmem" style="margin-top:8px"></div><div class="mem-r"><span class="t-12 muted">Circle: 1 recommendation matches this search.</span><button type="button" class="link" data-w="cir">Stop using</button></div></div>');
      mem(); drawCards();
    }
    function mem() { $('#wmem').innerHTML = TRIP.matters.map(function (m) { return '<button type="button" class="chip" data-wm="' + m + '" aria-pressed="' + (wOn.indexOf(m) >= 0) + '">' + ic('check', 16) + m + '</button>'; }).join(''); }
    function recalc(why) {
      var before = slots.slice(), next = settle(before, curate()), lb = lowest(before), ln = lowest(next), changed = [];
      next.forEach(function (id, i) { if (before[i] !== id || (lb !== ln && (id === lb || id === ln))) changed.push(i); });   // a card changes when its stay changes or its standing as the lowest total changes
      // Latency: the affected cards show as loading for a moment, the others do not move.
      var box = $('#wcards'); changed.forEach(function (i) { if (box.children[i]) box.children[i].innerHTML = '<i class="sk" style="aspect-ratio:4/3"></i><div style="display:grid;gap:8px;align-content:start"><i class="sk" style="height:16px;width:70%"></i><i class="sk" style="height:16px;width:40%"></i></div>'; });
      setTimeout(function () {
        slots = next; drawCards(changed);
        say('roam', '<p>' + why + ' ' + (changed.length ? changed.length + (changed.length === 1 ? ' card changed' : ' cards changed') + ', ' + (next.length - changed.length) + ' stayed the same.' : 'No card changed.') + '</p>');
      }, 600);
    }
    function onWork(e) {
      var t = e.target.closest('button'), c = e.target.closest('.pc');
      if (t && t.dataset.wm) { var m = t.dataset.wm, i = wOn.indexOf(m), was = wOn.slice(); if (i >= 0) wOn.splice(i, 1); else wOn.push(m); mem(); recalc((i >= 0 ? m + ' is off.' : m + ' is on again.')); toast(i >= 0 ? m + ' turned off.' : m + ' turned on.', function () { wOn = was; mem(); recalc('Undone.'); }); return; }
      if (t && t.dataset.w === 'swap') {
        var id = c.dataset.id, i2 = slots.indexOf(id), pool = STAYS.filter(function (s) { return slots.indexOf(s.id) < 0; }).sort(function (a, b) { return (a.aside ? 1 : 0) - (b.aside ? 1 : 0) || a.total - b.total; }), n = pool[0]; if (!n) { toast('No other stay was read for these dates.'); return; }
        var prev = slots.slice(), lb2 = lowest(prev); slots[i2] = n.id; if (sel === id) sel = null; var ch = [i2]; slots.forEach(function (x, k) { if (k !== i2 && lowest(slots) !== lb2 && (x === lb2 || x === lowest(slots))) ch.push(k); }); drawCards(ch); say('roam', '<p>Swapped ' + stay(id).n + ' for ' + n.n + '. ' + (ch.length > 1 ? 'The lowest total moved, so ' + ch.length + ' cards changed and ' + (slots.length - ch.length) + ' stayed the same.' : 'The other cards did not change.') + (n.bend ? ' Note: ' + n.bend : n.aside ? ' Note: ' + n.aside : '') + '</p>'); toast('Stay swapped.', function () { slots = prev; drawCards(ch); }); return;
      }
      if (t && t.dataset.w === 'save') { toast('Saved to your shortlist.'); return; }
      if (t && t.dataset.w === 'cir') { toast('Circle recommendations are no longer used in this search.'); return; }
      if (t && t.dataset.q) { say('me', t.dataset.q); say('roam', '<p class="muted">This prototype answers from fixture data only. Use the What matters chips or Swap to see cards recalculate.</p>'); return; }
      if (c && !t) { sel = c.dataset.id; drawCards(); map.select(sel); }
    }
    root.addEventListener('click', function (e) { if (stage === 'work') onWork(e); else onStart(e); });
    root.addEventListener('submit', function (e) { e.preventDefault(); var v = $('#wi').value.trim(); if (!v) return; $('#wi').value = ''; say('me', v.replace(/[<>&]/g, '')); say('roam', '<p class="muted">This prototype answers from fixture data only. Use the What matters chips or Swap to see cards recalculate.</p>'); });
    if (stage === 'work') { on = TRIP.matters.slice(); work(); } else start(false);
  }

  var root = document.getElementById('shell'), k = document.body.getAttribute('data-shell');
  ({ a: shellA, b: shellB, c: shellC, d: shellD })[k](root);
})();
