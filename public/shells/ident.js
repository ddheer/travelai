/* Roam identity variants: Shell B results and the Shell D workspace in three identities. Prototype only.
   Hotel names, photographs, the map and the walking routes are real. Prices, ratings, room details, sellers, the booked stay and the circle recommendation are fixture data.
   No search runs, no price is live, and nothing is saved.
   Icons: Lucide (ISC licence). Map: MapLibre GL JS (BSD-3-Clause); OpenFreeMap tiles with OpenMapTiles and OpenStreetMap data, recoloured here for each variant.
   Walking routes: read once from the OSRM foot service at routing.openstreetmap.de on 2026-12-12 and stored here. No route is fetched when a page is used.
   Photographs: every file is listed in PHOTOS below with its author, licence and source, and in PHOTO-LICENCES.md. */
(function () {
  'use strict';
  var I = {"search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","cal":"<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/>","pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","list":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z\"/>","walk":"<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\"/><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\"/><path d=\"M16 17h4\"/><path d=\"M4 13h4\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","sliders":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","help":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\"/><path d=\"M12 17h.01\"/>","booked":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16 9-5.5 5.5L8 12\"/>","refresh":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","swap":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","down":"<path d=\"m6 9 6 6 6-6\"/>","up":"<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","alert":"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\"/><path d=\"M12 9v4\"/><path d=\"M12 17h.01\"/>"};
  var ROUTES = {"tire":{"m":3863,"min":52,"line":[[4.8552,52.35724],[4.85482,52.35661],[4.85506,52.35636],[4.8557,52.35632],[4.86314,52.35825],[4.8653,52.35766],[4.86696,52.35811],[4.86768,52.35791],[4.8686,52.3582],[4.86906,52.35811],[4.87146,52.35863],[4.87231,52.35923],[4.87449,52.35944],[4.87599,52.36029],[4.87909,52.3608],[4.88157,52.36159],[4.88331,52.36294],[4.88256,52.36365],[4.88319,52.36438],[4.88795,52.36673],[4.89231,52.36824],[4.89183,52.36903],[4.89313,52.37311]]},"pulitzer":{"m":798,"min":11,"line":[[4.88322,52.37282],[4.88318,52.37241],[4.8888,52.37219],[4.88951,52.37228],[4.88953,52.37241],[4.88968,52.3724],[4.89037,52.37261],[4.89044,52.3725],[4.89053,52.3725],[4.8908,52.37251],[4.8908,52.37257],[4.89144,52.37268],[4.89278,52.37267],[4.89278,52.37271],[4.89289,52.3727],[4.89313,52.37311]]},"dylan":{"m":972,"min":13,"line":[[4.88404,52.36927],[4.88431,52.36926],[4.88439,52.37037],[4.88663,52.37028],[4.88853,52.37017],[4.8903,52.37055],[4.89173,52.37078],[4.89189,52.37112],[4.89199,52.37146],[4.89201,52.37182],[4.8927,52.37182],[4.89278,52.37261],[4.89285,52.3726],[4.89313,52.37311]]},"generator":{"m":2634,"min":35,"line":[[4.9184,52.36094],[4.91794,52.36191],[4.91903,52.36223],[4.92007,52.36302],[4.91979,52.36332],[4.91897,52.36343],[4.9187,52.36359],[4.91836,52.36403],[4.90907,52.36723],[4.90853,52.36731],[4.90731,52.36713],[4.90504,52.3679],[4.90523,52.36813],[4.90255,52.36919],[4.90102,52.36964],[4.90078,52.36993],[4.90064,52.37051],[4.89702,52.37145],[4.89415,52.37243],[4.89316,52.37259],[4.8932,52.37266],[4.89289,52.3727],[4.89313,52.37311]]}};
  // Licence record for every photograph shown. `f` is the file name under /shells/img/.
  var PHOTOS = {
      "tire-station-room": {
          "f": "tire-station-room",
          "alt": "Double room at Conscious Hotel The Tire Station: a double bed against a cork wall with two reading lamps",
          "what": "Guest room: double bed, reading lamps, curtains. Photographed November 2024.",
          "by": "Andy Li",
          "year": "2024",
          "lic": "CC0",
          "licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
          "src": "https://commons.wikimedia.org/wiki/File:Double_room_of_Conscious_Hotel_The_Tire_Staion_2024-11-26.jpg",
          "title": "File:Double room of Conscious Hotel The Tire Staion 2024-11-26.jpg",
          "orig": "6144x8160",
          "hotel": "Conscious Hotel The Tire Station",
          "change": "Resized and cropped",
          "pos": "40% 60%"
      },
      "pulitzer-room": {
          "f": "pulitzer-room",
          "alt": "Executive room at the Pulitzer Amsterdam: a king bed, wardrobe, desk and television",
          "what": "Guest room: king bed, wardrobe, desk. Photographed May 2012, before the hotel's renovation.",
          "by": "William J Sisti",
          "year": "2012",
          "lic": "CC BY-SA 2.0",
          "licUrl": "https://creativecommons.org/licenses/by-sa/2.0",
          "src": "https://commons.wikimedia.org/wiki/File:Bedroom_-1_(7248059530).jpg",
          "title": "File:Bedroom -1 (7248059530).jpg",
          "orig": "3264x1840",
          "hotel": "Pulitzer Amsterdam",
          "change": "Resized",
          "pos": "82% 50%"
      },
      "dylan-loft-suite": {
          "f": "dylan-loft-suite",
          "alt": "Loft suite at The Dylan Amsterdam: a double bed under exposed roof beams, with a luggage rack",
          "what": "Guest room: double bed, bedside lamps, luggage rack. Photographed March 2024.",
          "by": "The Dylan Nienke",
          "year": "2024",
          "lic": "CC BY-SA 4.0",
          "licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "src": "https://commons.wikimedia.org/wiki/File:Loft_Suite_at_The_Dylan_Amsterdam.jpg",
          "title": "File:Loft Suite at The Dylan Amsterdam.jpg",
          "orig": "8519x5679",
          "hotel": "The Dylan Amsterdam",
          "change": "Resized"
      },
      "generator-twin-room": {
          "f": "generator-twin-room",
          "alt": "Private twin room at Generator Amsterdam: two single beds and corner windows onto winter trees",
          "what": "Guest room: two single beds, corner windows. Photographed March 2016.",
          "by": "GeneratorWiki",
          "year": "2016",
          "lic": "CC BY-SA 4.0",
          "licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "src": "https://commons.wikimedia.org/wiki/File:AMSTERDAM19.jpg",
          "title": "File:AMSTERDAM19.jpg",
          "orig": "3960x2640",
          "hotel": "Generator Amsterdam",
          "change": "Resized",
          "pos": "30% 60%"
      }
  };
  function ic(k, s, c) { return '<svg class="i i-' + (s || 20) + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (I[k] || '') + '</svg>'; }
  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return [].slice.call((r || document).querySelectorAll(q)); }
  var V = document.body.dataset.variant || '1', PAGE = document.body.dataset.page;
  var PHONE = function () { return window.innerWidth <= 900; };

  // ---------- Fixture: one trip, the same in every variant ----------
  var ANCHOR = { name: 'Dam Square', lat: 52.3731, lng: 4.8932 };
  var READ = '10:46 am';
  var TRIP = { place: 'Amsterdam', range: '21 to 24 Dec', nights: 3, adults: 2, matters: ['Queen bed', 'Private bathroom', 'Rated 8+'] };
  // ticks follow TRIP.matters: 1 the seller states it, 0 the seller states otherwise.
  var STAYS = [
      {
          "id": "tire",
          "n": "Conscious Hotel The Tire Station",
          "area": "Oud-West",
          "room": "Double room",
          "lat": 52.357161,
          "lng": 4.855356,
          "total": 412,
          "taxIn": true,
          "rate": 8.6,
          "cancel": "Non-refundable",
          "free": false,
          "sellers": [
              [
                  "Booking.com",
                  412
              ],
              [
                  "Expedia",
                  419
              ],
              [
                  "Trivago",
                  424
              ]
          ],
          "ticks": [
              1,
              1,
              1
          ],
          "photo": "tire-station-room"
      },
      {
          "id": "pulitzer",
          "n": "Pulitzer Amsterdam",
          "area": "Canal belt",
          "room": "King room",
          "lat": 52.3728089,
          "lng": 4.8834291,
          "total": 1140,
          "taxIn": true,
          "rate": 9.2,
          "cancel": "Free cancellation",
          "free": true,
          "sellers": [
              [
                  "Expedia",
                  1140
              ],
              [
                  "Booking.com",
                  1162
              ]
          ],
          "ticks": [
              1,
              1,
              1
          ],
          "photo": "pulitzer-room",
          "circ": {
              "name": "Anika",
              "how": "with partner, May 2026"
          }
      },
      {
          "id": "dylan",
          "n": "The Dylan Amsterdam",
          "area": "Nine Streets",
          "room": "Loft suite",
          "lat": 52.3692835,
          "lng": 4.8840074,
          "total": 1560,
          "taxIn": false,
          "rate": 9.4,
          "cancel": "Free cancellation",
          "free": true,
          "sellers": [
              [
                  "Booking.com",
                  1560
              ]
          ],
          "ticks": [
              1,
              1,
              1
          ],
          "photo": "dylan-loft-suite"
      },
      {
          "id": "generator",
          "n": "Generator Amsterdam",
          "area": "Oost",
          "room": "Private twin room",
          "lat": 52.3609599,
          "lng": 4.9187035,
          "total": 318,
          "from": true,
          "taxIn": true,
          "rate": 8.1,
          "cancel": "Free cancellation",
          "free": true,
          "sellers": [
              [
                  "Booking.com",
                  318
              ],
              [
                  "Trivago",
                  325
              ]
          ],
          "ticks": [
              0,
              1,
              1
          ],
          "miss": [
              "Twin beds, not a queen"
          ],
          "photo": "generator-twin-room"
      }
  ];
  STAYS.forEach(function (s) { var r = ROUTES[s.id]; s.walk = r.min; s.route = r.line; });
  function stay(id) { return STAYS.filter(function (s) { return s.id === id; })[0]; }
  function money(n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function price(s) { return (s.from ? 'From ' : '') + money(s.total); }
  function param(k) { var m = new RegExp('[?&]' + k + '=([^&]+)').exec(location.search); return m ? m[1] : ''; }
  // Rule: nothing comes filled in. The fixture loads only when the traveller chooses "Load example" (the address then carries ?example=1).
  var LOADED = param('example') === '1', EX = LOADED ? '?example=1' : '';
  var CIRC = { name: 'Anika', line: 'Anika stayed in Amsterdam · with partner, May 2026' };
  function emptyBlock(h, p) { return '<section class="empty"><h1 class="d h1">' + h + '</h1><p class="muted">' + p + '</p><a class="btn btn-s" href="?example=1">Load example</a></section>'; }
  // Remembered context is offered, never applied: it shows as its own card with Use and Dismiss.
  function sugg() { return '<aside class="sugg" aria-label="Remembered from your circle"><span class="av" aria-hidden="true">' + CIRC.name.charAt(0) + '</span><p><b>From your circle</b>' + CIRC.line + '</p><span class="act"><button type="button" class="btn btn-p" data-use>Use</button><button type="button" class="btn btn-s" data-dismiss>Dismiss</button></span></aside>'; }

  // ---------- Small parts ----------
  function img(k, sizes) { var p = PHOTOS[k]; return '<img src="/shells/img/' + p.f + '-640.jpg" srcset="/shells/img/' + p.f + '-640.jpg 640w, /shells/img/' + p.f + '-1280.jpg 1280w" sizes="' + sizes + '" alt="' + p.alt + '" title="Photo: ' + p.by + ', ' + p.lic + '"' + (p.pos ? ' style="object-position:' + p.pos + '"' : '') + ' loading="lazy" decoding="async">'; }
  function ticks(s, on) {
    return '<ul class="ticks">' + TRIP.matters.map(function (m, i) {
      if (on.indexOf(m) < 0) return '';
      return s.ticks[i] === 1 ? '<li class="yes">' + ic('check', 16) + m + '</li>' : '<li class="no">' + ic('alert', 16) + ((s.miss && s.miss[i]) || (m === 'Rated 8+' ? 'Rated ' + s.rate.toFixed(1) + ', not 8+' : m + ' not stated')) + '</li>';
    }).join('') + '</ul>';
  }
  function toast(text, undo) {
    var box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
    if (undo) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = function () { undo(); t.remove(); }; t.appendChild(b); }
    while (box.children.length) box.firstChild.remove();
    box.appendChild(t); setTimeout(function () { t.remove(); }, undo ? 7000 : 4200);
  }
  var NOT_HERE = 'Not part of this prototype.';
  function top(cur) {
    return '<header class="top"><div class="top-in"><a class="brand" href="/shells/v' + V + '-results' + EX + '" aria-label="Roam">roam<b>.</b></a><nav class="tabs" aria-label="Main">' +
      ['Stays', 'Trips', 'Circle'].map(function (x) { return '<a href="' + (x === 'Stays' ? '/shells/v' + V + '-results' + EX : '#') + '"' + (x === cur ? ' aria-current="page"' : ' data-nav') + '>' + x + '</a>'; }).join('') + '</nav></div></header>';
  }
  function foot() {
    return '<footer class="fx">Prototype. Hotels, photos, map and walking routes are real. Prices, ratings, room details, sellers, the booking and the recommendation are fixture data. ' +
      '<a href="/shells/v' + V + '-results' + EX + '">Results</a> · <a href="/shells/v' + V + '-workspace' + EX + '">Workspace</a> · <a href="/shells/credits">Photo credits</a> · <a href="/shells/">All prototypes</a></footer>';
  }
  // One stay card. o.tag: label on the photo. o.compact: the workspace card with Swap. o.on: the active "what matters" list. o.circle: show circle context.
  function card(s, o) {
    var first = s.sellers[0], rest = s.sellers.slice(1);
    return '<article class="stay' + (o.sel === s.id ? ' on' : '') + '" data-id="' + s.id + '">' +
      '<figure class="ph">' + img(s.photo, o.compact ? '(max-width:900px) 100vw, 320px' : V === '2' ? '(max-width:900px) 100vw, 640px' : '(max-width:900px) 100vw, 400px') +
      (o.tag ? '<span class="tag">' + o.tag + '</span>' : '') +
      '<button type="button" class="sv" data-act="save" aria-pressed="' + !!o.saved + '" aria-label="' + (o.saved ? 'Saved: ' : 'Save ') + s.n + '">' + ic('bookmark', 20) + '</button></figure>' +
      '<div class="cb"><div><h3 class="nm">' + s.n + '</h3><p class="sub">' + s.area + ' · ' + s.room + '</p></div>' +
      '<ul class="facts"><li>' + ic('star', 16) + '<span class="num">' + s.rate.toFixed(1) + '</span></li><li>' + ic('walk', 16) + '<span class="num">' + s.walk + '</span> min to ' + ANCHOR.name + '</li><li' + (s.free ? ' class="good"' : '') + '>' + ic('cal', 16) + s.cancel + '</li></ul>' +
      ticks(s, o.on) +
      (s.circ && o.circle ? '<p class="circ"><span class="av" aria-hidden="true">' + s.circ.name.charAt(0) + '</span><span>Recommended by <b>' + s.circ.name + '</b> · ' + s.circ.how + '</span></p>' : '') +
      '<div class="pr"><p class="amt num">' + price(s) + '<small' + (s.taxIn ? '' : ' class="w"') + '>total · ' + (s.taxIn ? 'taxes in' : 'tax not stated') + '</small></p>' +
      '<div class="act">' + (o.compact ? '<button type="button" class="btn btn-s" data-act="swap">' + ic('swap', 16) + 'Swap</button>' : '<button type="button" class="btn btn-p" data-act="open">View stay</button><button type="button" class="btn btn-i" data-act="no" aria-label="Not for me: ' + s.n + '">' + ic('x', 20) + '</button>') + '</div></div>' +
      (rest.length ? '<button type="button" class="lnk src" data-act="more" aria-expanded="false">' + ic('clock', 16) + first[0] + ' · read ' + READ + ' · ' + rest.length + ' more' + ic('down', 16) + '</button>' : '<p class="src">' + ic('clock', 16) + first[0] + ' · read ' + READ + '</p>') +
      (rest.length ? '<ul class="more num" hidden>' + rest.map(function (x) { return '<li>' + x[0] + ' <b>' + money(x[1]) + '</b></li>'; }).join('') + '</ul>' : '') +
      '</div></article>';
  }
  function moreToggle(btn) { var m = $('.more', btn.closest('.stay')), open = btn.getAttribute('aria-expanded') !== 'true'; btn.setAttribute('aria-expanded', open); if (m) m.hidden = !open; }

  // ---------- Map: a style recoloured for the variant, price pins in step with the cards, the anchor, and the walking route ----------
  var MAPS = {
    '1': { land: '#F4EEE2', land2: '#EFE7D8', park: '#DAE5CB', water: '#A9D2CD', bld: '#EAE0CF', bldo: '#DFD3BE', road: '#FFFFFF', minor: '#FFFCF6', casing: '#E3D7C3', rail: '#DDD1BC', label: '#5B5248', halo: '#FBF7EF', wlabel: '#2F7F7A' },
    '2': { land: '#F3F0EB', land2: '#EDE9E2', park: '#E5E4DA', water: '#C6CED0', bld: '#E7E2DA', bldo: '#DAD4CA', road: '#FFFFFF', minor: '#FBFAF7', casing: '#D6D0C6', rail: '#D5CFC5', label: '#262626', halo: '#F7F5F1', wlabel: '#647174' },
    '3': { land: '#FAFAF8', land2: '#F4F4F1', park: '#E4F3CB', water: '#CDE5EE', bld: '#EEEEEA', bldo: '#E1E1DC', road: '#FFFFFF', minor: '#FFFFFF', casing: '#D9D9D4', rail: '#D6D6D1', label: '#0B0B0B', halo: '#FFFFFF', wlabel: '#356F84' }
  };
  var ROUTE_COLOR = { '1': '#0E5C5A', '2': '#7A2B2B', '3': '#0B0B0B' }[V];
  function tint(style, P) {
    style.layers.forEach(function (l) {
      var id = l.id, p = l.paint || (l.paint = {});
      if (l.type === 'background') p['background-color'] = P.land;
      else if (id === 'park' || id === 'landcover_wood') p['fill-color'] = P.park;
      else if (id === 'water') p['fill-color'] = P.water;
      else if (id === 'waterway') p['line-color'] = P.water;
      else if (id === 'landuse_residential') p['fill-color'] = P.land2;
      else if (id === 'building') { p['fill-color'] = P.bld; p['fill-outline-color'] = P.bldo; }
      else if (id === 'road_area_pier') p['fill-color'] = P.land;
      else if (id === 'road_pier') p['line-color'] = P.land;
      else if (l.type === 'line' && /casing|subtle/.test(id)) p['line-color'] = P.casing;
      else if (l.type === 'line' && /railway/.test(id)) p['line-color'] = /dash/.test(id) ? P.land : P.rail;
      else if (l.type === 'line' && /highway_(minor|path)/.test(id)) p['line-color'] = P.minor;
      else if (l.type === 'line' && /highway|tunnel/.test(id)) p['line-color'] = P.road;
      else if (l.type === 'symbol') {
        p['text-color'] = /water/.test(id) ? P.wlabel : P.label; p['text-halo-color'] = P.halo;
        if (/^label_city/.test(id)) { l.layout = l.layout || {}; l.layout.visibility = 'none'; }   // the city name sits under the anchor pin
        if (V === '2' && /^label_/.test(id)) { l.layout = l.layout || {}; l.layout['text-transform'] = 'uppercase'; l.layout['text-letter-spacing'] = 0.14; }
      }
    });
    return style;
  }
  function mountMap(el, onPick) {
    var api = {}, list = [], pins = {}, sel = null, map = null, marks = [], legM = null, ready = false;
    el.innerHTML = '<div class="gl"></div><p class="map-att" hidden></p>';
    function pinText(s, on) { return price(s) + (on && !PHONE() ? '<span>' + ic('walk', 16) + s.walk + ' min</span>' : ''); }
    function pinEl(s) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pin' + (s.id === api.best ? ' best' : ''); b.innerHTML = pinText(s, s.id === sel);
      b.setAttribute('aria-pressed', s.id === sel ? 'true' : 'false'); b.setAttribute('aria-label', s.n + ', ' + price(s) + ' total, ' + s.walk + ' minute walk to ' + ANCHOR.name);
      b.addEventListener('click', function (e) { e.stopPropagation(); onPick(s.id, true); });
      b.addEventListener('mouseenter', function () { api.onHover && api.onHover(s.id, true); }); b.addEventListener('mouseleave', function () { api.onHover && api.onHover(s.id, false); });
      pins[s.id] = b; return b;
    }
    function anchorEl() { var d = document.createElement('div'); d.className = 'anchor'; d.innerHTML = '<span>' + ic('pin', 16) + '</span><small>' + ANCHOR.name + '</small>'; return d; }
    function legEl(s) { var d = document.createElement('div'); d.className = 'leg'; d.innerHTML = ic('walk', 16) + s.walk + ' min walk'; return d; }
    function wrap(e) { var w = document.createElement('div'); w.className = 'gl-m'; w.appendChild(e); return w; }
    function bounds() { var P = list.map(function (s) { return [s.lng, s.lat]; }).concat([[ANCHOR.lng, ANCHOR.lat]]), a = [Infinity, Infinity], b = [-Infinity, -Infinity]; P.forEach(function (p) { a[0] = Math.min(a[0], p[0]); a[1] = Math.min(a[1], p[1]); b[0] = Math.max(b[0], p[0]); b[1] = Math.max(b[1], p[1]); }); return [a, b]; }
    function glDraw() {
      marks.forEach(function (m) { m.remove(); }); marks = []; pins = {};
      marks.push(new maplibregl.Marker({ element: wrap(anchorEl()), anchor: 'bottom' }).setLngLat([ANCHOR.lng, ANCHOR.lat]).addTo(map));
      list.forEach(function (s) { marks.push(new maplibregl.Marker({ element: wrap(pinEl(s)), anchor: 'center' }).setLngLat([s.lng, s.lat]).addTo(map)); });
      glRoute();
    }
    function glRoute() {
      if (!ready) return; var s = sel && list.filter(function (x) { return x.id === sel; })[0];
      map.getSource('route').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: s ? s.route : [] } });
    }
    // Without MapLibre: plain OpenStreetMap tiles laid out by hand, so the positions still show.
    var Z = 13;
    function proj(lat, lng) { var n = 256 * Math.pow(2, Z), r = lat * Math.PI / 180; return [(lng + 180) / 360 * n, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n]; }
    function flatDraw() {
      var w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; Z = w < 520 ? 13 : 14;
      var B = bounds(), c = proj((B[0][1] + B[1][1]) / 2, (B[0][0] + B[1][0]) / 2), x0 = c[0] - w / 2, y0 = c[1] - h / 2, g = $('.gl', el), html = '<div class="tiles">';
      for (var tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + w) / 256); tx++) for (var ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + h) / 256); ty++) html += '<img alt="" src="https://tile.openstreetmap.org/' + Z + '/' + tx + '/' + ty + '.png" style="left:' + Math.round(tx * 256 - x0) + 'px;top:' + Math.round(ty * 256 - y0) + 'px">';
      var s = sel && list.filter(function (x) { return x.id === sel; })[0], line = s ? s.route.map(function (p) { var q = proj(p[1], p[0]); return (q[0] - x0).toFixed(1) + ',' + (q[1] - y0).toFixed(1); }).join(' ') : '';
      g.innerHTML = html + '</div><svg><polyline points="' + line + '" fill="none" stroke="' + ROUTE_COLOR + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8"/></svg>';
      function place(e, lat, lng) { var q = proj(lat, lng); e.style.position = 'absolute'; e.style.left = (q[0] - x0) + 'px'; e.style.top = (q[1] - y0) + 'px'; e.style.transform = 'translate(-50%,-50%)'; g.appendChild(e); }
      pins = {}; place(anchorEl(), ANCHOR.lat, ANCHOR.lng); list.forEach(function (x) { place(pinEl(x), x.lat, x.lng); });
      var att = $('.map-att', el); att.hidden = false; att.innerHTML = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
    }
    function start(style) {
      try {
        map = new maplibregl.Map({ container: $('.gl', el), style: style, center: [4.895, 52.368], zoom: 12.8, attributionControl: false, dragRotate: false, pitchWithRotate: false });
        map.addControl(new maplibregl.AttributionControl({ compact: true }), PHONE() ? 'top-left' : 'bottom-right');
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        map.on('load', function () {
          map.addSource('route', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'LineString', coordinates: [] } } });
          map.addLayer({ id: 'route-halo', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': 8, 'line-opacity': 0.9 } });
          map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ROUTE_COLOR, 'line-width': 4, 'line-dasharray': [0.1, 1.8] } });
          ready = true; map.resize(); if (list.length) { glDraw(); api.fit(); }
          var at = el.querySelector('.maplibregl-ctrl-attrib'); if (at) { at.classList.remove('maplibregl-compact-show'); at.removeAttribute('open'); }   // the credit stays one tap away behind the information button
        });
        if (list.length) glDraw();
      } catch (e) { map = null; flatDraw(); window.addEventListener('resize', flatDraw); }
    }
    if (window.maplibregl) {
      fetch('https://tiles.openfreemap.org/styles/positron').then(function (r) { return r.json(); }).then(function (st) { start(tint(st, MAPS[V])); })
        .catch(function () { start('https://tiles.openfreemap.org/styles/positron'); });
    } else { setTimeout(function () { flatDraw(); window.addEventListener('resize', flatDraw); }, 0); }
    api.set = function (L, best) { list = L; api.best = best; if (sel && !L.some(function (s) { return s.id === sel; })) sel = null; if (map) { glDraw(); api.fit(); } else if (!window.maplibregl) flatDraw(); };
    api.fit = function () { if (map && list.length) { var h = el.clientHeight, w = el.clientWidth, py = Math.max(28, Math.min(72, h / 6)), px = w < 500 ? 56 : Math.max(104, Math.min(120, w / 5)); map.fitBounds(bounds(), { padding: { top: py + 12, bottom: py + (api.padBottom || 0), left: px, right: px }, duration: 0, maxZoom: 15 }); } };
    api.select = function (id) { sel = id; if (map) { list.forEach(function (x) { var b = pins[x.id]; if (b) { b.setAttribute('aria-pressed', x.id === id ? 'true' : 'false'); b.innerHTML = pinText(x, x.id === id); b.parentNode.style.zIndex = x.id === id ? 3 : ''; } }); glRoute(); } else if (!window.maplibregl) flatDraw(); };
    api.hover = function (id, on) { if (pins[id]) pins[id].classList.toggle('hov', !!on); };
    api.resize = function () { if (map) { map.resize(); api.fit(); } else if (!window.maplibregl) flatDraw(); };
    return api;
  }
  function fitsAll(s, on) { return TRIP.matters.every(function (m, i) { return on.indexOf(m) < 0 || s.ticks[i] === 1; }) && (on.indexOf('Free cancellation') < 0 || s.free); }
  function misses(s, on) { return TRIP.matters.filter(function (m, i) { return on.indexOf(m) >= 0 && s.ticks[i] !== 1; }).length + (on.indexOf('Free cancellation') >= 0 && !s.free ? 1 : 0); }

  // ================= Results: list plus map =================
  function results(root) {
    var on = LOADED ? TRIP.matters.slice() : [], sel = null, saved = {}, gone = {}, state = param('state') || 'done', circle = param('use') === '1' ? 'use' : 'offer', map;
    root.innerHTML = top('Stays') +
      '<div class="sum"><a class="sum-q' + (LOADED ? '' : ' unset') + '" href="#" data-nav aria-label="' + (LOADED ? 'Change the search: ' + TRIP.place + ', ' + TRIP.range + ', ' + TRIP.adults + ' adults, 1 room, near ' + ANCHOR.name : 'Search: place, dates, guests and a place to be near. Nothing is set.') + '">' +
      (LOADED ? '<span>' + TRIP.place + '</span><span>' + TRIP.range + '</span><span>' + TRIP.adults + ' adults · 1 room</span><span>Near ' + ANCHOR.name + '</span>' : '<span>Where</span><span>Dates</span><span>Guests</span><span>Near</span>') + ic(LOADED ? 'sliders' : 'search', 16) + '</a>' +
      '<div class="chips" id="rm" role="group" aria-label="What matters"></div>' +
      (LOADED ? '<p class="fresh">' + ic('clock', 16) + 'Read ' + READ + '<button type="button" class="btn btn-i" style="border:0;background:none" data-refresh aria-label="Read the prices again">' + ic('refresh', 20) + '</button></p>' : '') + '</div>' +
      '<div class="split"><main class="list" id="list"></main><aside class="mapcol" aria-label="Map of the stays"><div class="map" id="map"></div><div class="mini" id="mini"></div></aside></div>' +
      (LOADED ? '<button type="button" class="btn btn-p toggle" id="tg">' + ic('map', 20) + 'Map</button>' : '');
    if (!LOADED) {
      var draw0 = function () { $('#rm').innerHTML = TRIP.matters.map(function (m) { return '<button type="button" class="chip" data-m="' + m + '" aria-pressed="' + (on.indexOf(m) >= 0) + '">' + ic('check', 16) + m + '</button>'; }).join(''); };
      draw0(); $('#list').innerHTML = emptyBlock('No search yet', 'Add a place and dates to see stays.') + foot();
      $('#map').innerHTML = '<p class="none">' + ic('map', 24) + 'Stays appear here after a search.</p>';
      document.addEventListener('click', function (e) { var b = e.target.closest('button, a'); if (!b) return; if (b.hasAttribute('data-nav')) { e.preventDefault(); toast(NOT_HERE); } else if (b.dataset.m) { var m = b.dataset.m; on = on.indexOf(m) >= 0 ? on.filter(function (x) { return x !== m; }) : on.concat([m]); draw0(); } });
      return;
    }
    function chips() { $('#rm').innerHTML = TRIP.matters.map(function (m) { return '<button type="button" class="chip" data-m="' + m + '" aria-pressed="' + (on.indexOf(m) >= 0) + '">' + ic('check', 16) + m + '</button>'; }).join(''); }
    function groups() {
      var live = STAYS.filter(function (s) { return !gone[s.id]; });
      if (state === 'partial') live = live.slice(0, 2);
      if (state === 'loading') live = [];
      var fit = live.filter(function (s) { return fitsAll(s, on); }).sort(function (a, b) { return a.total - b.total; });
      var bend = live.filter(function (s) { return misses(s, on) === 1 && (!fit.length || s.total < fit[0].total); });
      return { best: fit[0], also: fit.slice(1), bend: bend, all: fit.concat(bend) };
    }
    function opt(s, tag) { return { tag: tag, on: on, circle: circle === 'use', sel: sel, saved: saved[s.id] }; }
    function circIds() { return STAYS.filter(function (s) { return s.circ; }).map(function (s) { return s.id; }); }
    function draw(flash) {
      var g = groups(), h = '';
      if (circle === 'offer' && g.all.some(function (s) { return s.circ; })) h += sugg();
      if (state === 'error') h += '<p class="row alert" role="status">' + ic('alert', 20) + '<span><b>Airbnb did not reply.</b> Three sellers shown.</span><button type="button" class="lnk" data-retry>Try again</button></p>';
      if (state === 'partial' || state === 'loading') h += '<div class="row" role="status" style="display:block"><b>Reading prices</b> · ' + (state === 'loading' ? '1' : '3') + ' of 4 sellers replied<div class="prog"><i style="width:' + (state === 'loading' ? 25 : 75) + '%"></i></div></div>';
      if (g.best) h += '<section class="sec" aria-labelledby="h-b"><div class="sec-h"><h1 class="d h1" id="h-b">' + (state === 'partial' ? 'Best so far' : 'Best match') + '</h1><span class="t-14 muted">' + g.all.length + ' stays</span></div><div class="grp">' + card(g.best, opt(g.best, 'Lowest total, all ticks')) + '</div></section>';
      if (g.also.length) h += '<section class="sec" aria-labelledby="h-a"><div class="sec-h"><h2 class="d h2" id="h-a">Also good</h2></div><div class="grp two">' + g.also.map(function (s) { return card(s, opt(s)); }).join('') + '</div></section>';
      if (g.bend.length) h += '<section class="sec" aria-labelledby="h-c"><div class="sec-h"><h2 class="d h2" id="h-c">Cheaper, one bend</h2></div><div class="grp two">' + g.bend.map(function (s) { return card(s, opt(s)); }).join('') + '</div></section>';
      if (state === 'loading' || state === 'partial') h += '<div class="sec grp" aria-hidden="true"><div class="sk"></div>' + (state === 'loading' ? '<div class="sk"></div>' : '') + '</div>';
      if (state === 'done' || state === 'error') h += '<p class="row sec">' + ic('help', 20) + '<span>1 more stay set aside · bed size not stated</span></p>';
      $('#list').innerHTML = h + foot();
      (flash || []).forEach(function (id) { var c = $('.stay[data-id="' + id + '"]'); if (c) c.classList.add('flash'); });
      if (map) map.set(g.all, g.best && g.best.id);
      if (sel && map) map.select(sel);
    }
    function pick(id, fromMap) {
      sel = id; $$('.stay').forEach(function (c) { c.classList.toggle('on', c.dataset.id === id); });
      map.select(id);
      if (PHONE()) mini(); else if (fromMap) { var c = $('.stay[data-id="' + id + '"]'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    function mini() {
      var s = sel && stay(sel), m = $('#mini'); if (!s) { m.classList.remove('show'); return; }
      m.innerHTML = img(s.photo, '104px') + '<div><b>' + s.n + '</b><span class="num"><b style="display:inline;font:700 14px var(--font)">' + price(s) + '</b> total · ' + s.walk + ' min walk · ' + s.rate.toFixed(1) + '</span></div>'; m.classList.add('show');
    }
    chips(); map = mountMap($('#map'), pick);
    map.onHover = function (id, x) { var c = $('.stay[data-id="' + id + '"]'); if (c) c.classList.toggle('hov', x); };
    draw();
    $('#list').addEventListener('mouseover', function (e) { var c = e.target.closest('.stay'); if (c) map.hover(c.dataset.id, true); });
    $('#list').addEventListener('mouseout', function (e) { var c = e.target.closest('.stay'); if (c) map.hover(c.dataset.id, false); });
    document.addEventListener('click', function (e) {
      var t = e.target, b = t.closest('button, a'), c = t.closest('.stay'), id = c && c.dataset.id, a = b && b.dataset.act;
      if (b && b.hasAttribute('data-nav')) { e.preventDefault(); toast(NOT_HERE); return; }
      if (b && b.hasAttribute('data-refresh')) { toast('Prices are fixture data, read ' + READ + '.'); return; }
      if (b && b.hasAttribute('data-use')) { circle = 'use'; draw(circIds()); toast(CIRC.name + '’s recommendation is shown.', function () { circle = 'offer'; draw(); }); return; }
      if (b && b.hasAttribute('data-dismiss')) { circle = 'no'; draw(); toast('Dismissed.', function () { circle = 'offer'; draw(); }); return; }
      if (b && b.hasAttribute('data-retry')) { state = 'done'; draw(); toast('Airbnb replied. No new stays.'); return; }
      if (b && b.dataset.m) {
        var m = b.dataset.m, before = on.slice(), was = groups().all.map(function (s) { return s.id; });
        on = on.indexOf(m) >= 0 ? on.filter(function (x) { return x !== m; }) : on.concat([m]);
        var now = groups().all.map(function (s) { return s.id; }), diff = now.filter(function (x) { return was.indexOf(x) < 0; });
        chips(); draw(diff);
        toast(m + (on.indexOf(m) >= 0 ? ' on. ' : ' off. ') + now.length + ' stays.', function () { on = before; chips(); draw(); });
        return;
      }
      if (b && b.id === 'tg') { var mv = document.body.classList.toggle('mapview'); b.innerHTML = mv ? ic('list', 20) + 'List' : ic('map', 20) + 'Map'; if (mv) { map.padBottom = 150; map.resize(); if (!sel) { var g = groups(); if (g.best) pick(g.best.id); } else mini(); window.scrollTo(0, 0); } return; }
      if (!c) return;
      if (a === 'more') { moreToggle(b); return; }
      if (a === 'save') { saved[id] = !saved[id]; b.setAttribute('aria-pressed', !!saved[id]); toast(saved[id] ? 'Saved to your shortlist.' : 'Removed from your shortlist.', function () { saved[id] = !saved[id]; draw(); }); return; }
      if (a === 'no') { gone[id] = 1; if (sel === id) sel = null; draw(); toast(stay(id).n + ' set aside.', function () { delete gone[id]; draw([id]); }); return; }
      if (a === 'open') { toast(NOT_HERE); return; }
      pick(id);
    });
    window.addEventListener('resize', function () { if (!PHONE()) document.body.classList.remove('mapview'); map.resize(); });
    if (param('sel') && stay(param('sel'))) pick(param('sel'));
    if (param('map') === '1' && PHONE()) $('#tg').click();
  }

  // ================= Workspace: conversation, map, trip and suggestions =================
  function work(root) {
    var on = TRIP.matters.slice(), circle = param('use') === '1' ? 'use' : 'offer', order = 'total', sel = null, saved = {}, slots, map;
    document.body.classList.add('work-p');
    if (!LOADED) {
      root.innerHTML = top('Stays') + '<div class="work"><section class="chat" aria-label="Conversation"><div class="thread" id="th"><div class="start"><h1 class="d h1">Tell Roam about your trip</h1>' +
        '<div class="chips"><a class="chip" href="?example=1">Load example</a><button type="button" class="chip" data-nav>Upload an itinerary</button><button type="button" class="chip" data-nav>Paste rough ideas</button><button type="button" class="chip" data-nav>Search a place</button></div></div></div>' +
        '<form class="cmd" id="cmd"><div class="cmd-in"><label class="sr" for="ci">Tell Roam about your trip</label><input id="ci" placeholder="Where, when, who, what matters" autocomplete="off"><button type="submit" aria-label="Send">' + ic('up', 20) + '</button></div></form></section>' +
        '<section class="plan" aria-label="Your trip"><div class="wmap"><p class="none">' + ic('map', 24) + 'Stays appear here after a search.</p></div><div class="plan-b"><div class="sec-h"><h2 class="d h1">Your trip</h2></div><p class="muted">Nothing yet. Stops and stays appear here.</p>' + foot() + '</div></section></div>';
      document.addEventListener('click', function (e) { var b = e.target.closest('[data-nav]'); if (b) { e.preventDefault(); toast(NOT_HERE); } });
      $('#cmd').addEventListener('submit', function (e) { e.preventDefault(); toast('This prototype reads the example only.'); });
      return;
    }
    function fits() { return STAYS.filter(function (s) { return fitsAll(s, on); }).sort(function (a, b) { return order === 'walk' ? a.walk - b.walk : a.total - b.total; }); }
    function curate() { return fits().slice(0, 3).map(function (s) { return s.id; }); }
    function lowest(L) { var best = null; L.forEach(function (id) { if (!best || stay(id).total < stay(best).total) best = id; }); return best; }
    // A stay that is still suggested keeps its place. A stay that leaves gives its place to the stay that comes in.
    function settle(before, want) { var inc = want.filter(function (id) { return before.indexOf(id) < 0; }), out = before.map(function (id) { return want.indexOf(id) >= 0 ? id : inc.shift() || null; }).filter(Boolean); return out.concat(inc); }
    slots = curate();
    root.innerHTML = top('Stays') + '<div class="work"><section class="chat" aria-label="Conversation"><div class="thread" id="th"></div>' +
      '<form class="cmd" id="cmd"><div class="chips" role="group" aria-label="Suggestions">' + ['Cheaper', 'Closer', 'Free cancellation'].map(function (q) { return '<button type="button" class="chip" data-q="' + q + '">' + q + '</button>'; }).join('') + '</div>' +
      '<div class="cmd-in"><label class="sr" for="ci">Ask for a change</label><input id="ci" placeholder="Ask for a change" autocomplete="off"><button type="submit" aria-label="Send">' + ic('up', 20) + '</button></div></form></section>' +
      '<section class="plan" aria-label="Your trip"><div class="wmap" id="map"></div><div class="plan-b"><div class="sec-h"><h1 class="d h1">Your trip</h1></div><div class="tl" id="tl"></div>' +
      '<div class="sec"><div class="sec-h"><h2 class="d h2">Roam suggests</h2><span class="t-14 muted" id="cnt"></span></div><div class="cards" id="cards"></div></div>' + foot() + '</div></section></div>';
    function say(who, html) { var d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; $('#th').appendChild(d); if (!PHONE()) $('#th').scrollTop = 1e6; return d; }
    function mem() {
      var m = $('#mem'); if (!m) return;
      m.innerHTML = '<p class="mem-h"><span>Roam is using</span></p><div class="chips">' + TRIP.matters.concat(on.indexOf('Free cancellation') >= 0 ? ['Free cancellation'] : []).map(function (x) { return '<button type="button" class="chip" data-m="' + x + '" aria-pressed="' + (on.indexOf(x) >= 0) + '">' + ic('check', 16) + x + '</button>'; }).join('') +
        (circle === 'use' ? '<button type="button" class="chip" data-circle aria-pressed="true">' + ic('check', 16) + 'Circle: ' + CIRC.name + '</button>' : '') + '</div>';
      $('#sg').innerHTML = circle === 'offer' ? sugg() : '';
    }
    function circIdx() { return slots.map(function (id2, i) { return stay(id2).circ ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function opt(s) { return { compact: true, tag: s.id === lowest(slots) ? 'Lowest total' : '', on: on, circle: circle === 'use', sel: sel, saved: saved[s.id] }; }
    function timeline() {
      var s = stay(lowest(slots));
      $('#tl').innerHTML = '<div class="tl-i sug"><span class="when">21 to 24 Dec · 3 nights</span><span class="city">Amsterdam</span><span class="st">' + ic('search', 16) + 'Suggested · not booked</span><span>' + (s ? s.n + ' · ' + price(s) : 'No stay fits') + '</span></div>' +
        '<div class="tl-i booked"><span class="when">24 to 26 Dec · 2 nights</span><span class="city">Rotterdam</span><span class="st">' + ic('booked', 16) + 'Booked</span><span>Hotel New York · $198, as you reported</span></div>';
      $('#cnt').textContent = slots.length + ' of ' + STAYS.length + ' read';
    }
    function drawCards(changed) {
      var box = $('#cards');
      if (!changed) box.innerHTML = slots.map(function (id) { return card(stay(id), opt(stay(id))); }).join('');
      else {
        var kids = $$('.stay', box);
        slots.forEach(function (id, i) {
          if (changed.indexOf(i) < 0 && kids[i]) return;
          var t = document.createElement('div'); t.innerHTML = card(stay(id), opt(stay(id))); var n = t.firstChild; n.classList.add('flash');
          if (kids[i]) box.replaceChild(n, kids[i]); else box.appendChild(n);
        });
        $$('.stay', box).slice(slots.length).forEach(function (k) { k.remove(); });
      }
      timeline(); map.set(slots.map(stay), lowest(slots)); if (sel && slots.indexOf(sel) >= 0) map.select(sel);
    }
    function recalc(label, undo) {
      var before = slots.slice(), next = settle(before, curate()), lb = lowest(before), ln = lowest(next), changed = [];
      next.forEach(function (id, i) { if (before.indexOf(id) < 0 || (lb !== ln && (id === lb || id === ln))) changed.push(i); });
      var removed = Math.max(0, before.length - next.length);
      slots = next; if (sel && slots.indexOf(sel) < 0) sel = null;
      if (before.length !== next.length) drawCards(); else drawCards(changed);
      mem();
      var same = Math.max(0, slots.length - changed.length);
      say('roam', '<p>' + label + ' ' + (slots.length ? (changed.length || !removed ? changed.length + (changed.length === 1 ? ' card' : ' cards') + ' changed, ' : '') + (removed ? removed + ' removed, ' : '') + same + ' stayed.' : 'No stay fits. Turn one off.') + '</p>');
      if (undo) toast(label, function () { undo(); recalc('Undone.'); });
    }
    function pick(id) { sel = id; $$('.stay').forEach(function (c) { c.classList.toggle('on', c.dataset.id === id); }); map.select(id); }
    say('me', 'Amsterdam with my partner, 21 to 24 December. Queen bed, private bathroom, rated 8 or higher.');
    say('roam', '<p><b>Three stays fit everything.</b> One more is cheaper with twin beds.</p><ul class="srcs"><li>' + ic('check', 16) + 'Booking.com</li><li>' + ic('check', 16) + 'Expedia</li><li>' + ic('check', 16) + 'Trivago</li><li class="bad">' + ic('alert', 16) + 'Airbnb no reply</li><li>' + ic('clock', 16, 'muted') + 'Read ' + READ + '</li></ul>');
    var g0 = document.createElement('div'); g0.id = 'sg'; $('#th').appendChild(g0);
    var m0 = document.createElement('div'); m0.className = 'mem'; m0.id = 'mem'; $('#th').appendChild(m0); mem();
    map = mountMap($('#map'), function (id) { pick(id); var c = $('.stay[data-id="' + id + '"]'); if (c && !PHONE()) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    map.onHover = function (id, x) { var c = $('.stay[data-id="' + id + '"]'); if (c) c.classList.toggle('hov', x); };
    drawCards();
    $('#cards').addEventListener('mouseover', function (e) { var c = e.target.closest('.stay'); if (c) map.hover(c.dataset.id, true); });
    $('#cards').addEventListener('mouseout', function (e) { var c = e.target.closest('.stay'); if (c) map.hover(c.dataset.id, false); });
    function toggleMatter(m) { var before = on.slice(); on = on.indexOf(m) >= 0 ? on.filter(function (x) { return x !== m; }) : on.concat([m]); recalc(m + (on.indexOf(m) >= 0 ? ' on.' : ' off.'), function () { on = before; }); }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('button, a'), c = e.target.closest('.stay'), id = c && c.dataset.id, a = b && b.dataset.act;
      if (b && b.hasAttribute('data-nav')) { e.preventDefault(); toast(NOT_HERE); return; }
      if (b && b.dataset.m) { toggleMatter(b.dataset.m); return; }
      if (b && (b.hasAttribute('data-use') || b.hasAttribute('data-dismiss') || b.hasAttribute('data-circle'))) {
        var was = circle; circle = b.hasAttribute('data-use') ? 'use' : 'no'; mem(); drawCards(circIdx());
        toast(circle === 'use' ? CIRC.name + '’s recommendation is shown.' : was === 'use' ? 'Circle context off.' : 'Dismissed.', function () { circle = was; mem(); drawCards(); });
        return;
      }
      if (b && b.dataset.q) {
        var q = b.dataset.q;
        say('me', q);
        if (q === 'Free cancellation') { if (on.indexOf(q) >= 0) say('roam', '<p>Already on.</p>'); else toggleMatter(q); }
        else { var prev = order; order = q === 'Closer' ? 'walk' : 'total'; recalc(q === 'Closer' ? 'Nearest to ' + ANCHOR.name + ' first.' : 'Lowest total first.', function () { order = prev; }); }
        return;
      }
      if (!c) return;
      if (a === 'more') { moreToggle(b); return; }
      if (a === 'save') { saved[id] = !saved[id]; b.setAttribute('aria-pressed', !!saved[id]); toast(saved[id] ? 'Saved to your shortlist.' : 'Removed from your shortlist.'); return; }
      if (a === 'swap') {
        var i = slots.indexOf(id), n = fits().filter(function (s) { return slots.indexOf(s.id) < 0; })[0] || STAYS.filter(function (s) { return slots.indexOf(s.id) < 0; })[0];
        if (!n) { toast('No other stay was read.'); return; }
        var prevSlots = slots.slice(), lb = lowest(prevSlots); slots[i] = n.id; if (sel === id) sel = null;
        var ch = [i]; slots.forEach(function (x, k) { if (k !== i && lowest(slots) !== lb && (x === lb || x === lowest(slots))) ch.push(k); });
        drawCards(ch);
        say('roam', '<p>Swapped in ' + n.n + '. ' + (misses(n, on) ? 'It misses one thing you asked for. ' : '') + ch.length + (ch.length === 1 ? ' card' : ' cards') + ' changed.</p>');
        toast('Stay swapped.', function () { slots = prevSlots; drawCards(); });
        return;
      }
      pick(id);
    });
    $('#cmd').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#ci').value.trim(); if (!v) return; var d = document.createElement('span'); d.textContent = v; say('me', d.innerHTML); $('#ci').value = ''; say('roam', '<p>This prototype answers the three suggestions only.</p>'); });
    window.addEventListener('resize', function () { map.resize(); });
    if (param('sel') && slots.indexOf(param('sel')) >= 0) pick(param('sel'));
  }

  // ================= Photo credits =================
  function credits(root) {
    root.innerHTML = '<main class="cred"><h1 class="d h1">Photo credits</h1><p class="muted t-14" style="margin-top:8px">Every photograph in the prototypes, with its author, licence and source. Each was resized, and some were cropped. <a href="/shells/">All prototypes</a></p><div class="cred-g">' +
      Object.keys(PHOTOS).map(function (k) { var p = PHOTOS[k]; return '<figure><img src="/shells/img/' + p.f + '-640.jpg" alt="' + p.alt + '" loading="lazy"><figcaption><b>' + p.hotel + '</b><br>' + p.what + '<br>Photo: ' + p.by + (p.year ? ', ' + p.year : '') + '. <a href="' + p.licUrl + '" rel="noopener license">' + p.lic + '</a>. <a href="' + p.src + '" rel="noopener">Source: Wikimedia Commons</a>.</figcaption></figure>'; }).join('') + '</div></main>';
  }

  var root = document.getElementById('app');
  ({ results: results, work: work, credits: credits })[PAGE](root);
})();
