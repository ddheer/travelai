'use strict';
// Local test server. The web host does not use this file: it serves /public and runs /api itself.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 4173;
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json' };
const API = { status: require('./api/status'), mcp: require('./api/mcp'), locate: require('./api/locate'), places: require('./api/places'), sample: require('./api/sample'), search: require('./api/search'), quote: require('./api/quote'), routes: require('./api/routes'), go: require('./api/go'), scene: require('./api/scene') };

http.createServer(function (req, res) {
  const url = new URL(req.url, 'http://localhost');
  // The web host sends /go to /api/go (vercel.json) and serves /app from app.html. This server does the same.
  const m = url.pathname === '/go' || /^\/go\/[^/]+$/.test(url.pathname) ? [0, 'go'] : /^\/api\/([a-z]+)$/.exec(url.pathname);
  if (m) {
    const fn = API[m[1]];
    if (!fn) { res.statusCode = 404; res.end('{"error":{"code":"not_found"}}'); return; }
    Promise.resolve(fn(req, res)).catch(function () { if (!res.writableEnded) { res.statusCode = 500; res.end('{"error":{"code":"failed"}}'); } });
    return;
  }
  let rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  if (!path.extname(rel)) rel += '.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (file.indexOf(PUBLIC + path.sep) !== 0) { res.statusCode = 403; res.end('Not allowed'); return; }
  fs.readFile(file, function (err, data) {
    if (err) { res.statusCode = 404; res.end('Not found'); return; }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    res.end(data);
  });
}).listen(PORT, function () { console.log('Roam Stays is running at http://localhost:' + PORT); });
