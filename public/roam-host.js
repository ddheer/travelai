/* Connects the stays page to this app's own server when the page runs on the web.
   Inside Claude the page uses Claude's connectors instead, and this file does nothing. */
(function () {
  'use strict';
  if (window.claude && typeof window.claude.use === 'function') return;
  var KEY = 'roam-stays-pass';
  function pass() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function err(code, message) { var e = new Error(message || code); e.code = code; return e; }
  function api(path, body, signal) {
    return fetch(path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'x-roam-pass': pass() },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal
    }).then(function (r) {
      return r.json().catch(function () { return { error: { code: 'failed' } }; }).then(function (d) {
        if (!r.ok || (d && d.error && d.error.code)) {
          var e = (d && d.error) || {};
          if (e.code === 'passcode') status.then(function (s) { if (!s.setup) gate('That passcode did not work. Enter it again.'); });
          throw err(e.code || 'failed', e.message);
        }
        return d;
      });
    }, function (e) { throw err(e && e.name === 'AbortError' ? 'cancelled' : 'network'); });
  }
  function gate(message, noEntry) {
    if (document.getElementById('roam-gate')) { if (message) document.getElementById('roam-gate-msg').textContent = message; return; }
    var box = document.createElement('div');
    box.id = 'roam-gate';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'roam-gate-title');
    box.style.cssText = 'position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.4)';
    var card = document.createElement('form');
    card.style.cssText = 'background:#fff;border-radius:8px;padding:26px;max-width:380px;width:100%;display:flex;flex-direction:column;gap:12px;font:16px/1.5 "Hanken Grotesk",system-ui,sans-serif;color:#0b0b0b';
    var t = document.createElement('h2'); t.id = 'roam-gate-title'; t.textContent = 'Roam Stays'; t.style.cssText = 'margin:0;font:400 30px/1.1 "Instrument Serif",Georgia,serif';
    var p = document.createElement('p'); p.id = 'roam-gate-msg'; p.textContent = message || 'Enter the passcode you were given to open the app.'; p.style.cssText = 'margin:0;font-size:14.5px;color:#6a6a6a';
    var lab = document.createElement('label'); lab.textContent = 'Passcode'; lab.setAttribute('for', 'roam-gate-in'); lab.style.cssText = 'font-size:10.5px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;margin-top:6px';
    var inp = document.createElement('input'); inp.id = 'roam-gate-in'; inp.type = 'password'; inp.autocomplete = 'off'; inp.required = true;
    inp.style.cssText = 'font:inherit;padding:10px 0;border:0;border-bottom:1px solid #0b0b0b;border-radius:0;outline:0';
    var btn = document.createElement('button'); btn.type = 'submit'; btn.textContent = 'Open the app';
    btn.style.cssText = 'font:inherit;font-weight:600;color:#fff;background:#0b0b0b;border:0;border-radius:3px;padding:13px 24px;margin-top:8px;cursor:pointer';
    if (noEntry) card.append(t, p); else card.append(t, p, lab, inp, btn);
    box.append(card);
    card.addEventListener('submit', function (ev) {
      ev.preventDefault();
      try { localStorage.setItem(KEY, inp.value.trim()); } catch (e) { /* storage is off: the passcode is asked again next time */ }
      location.reload();
    });
    (document.body || document.documentElement).append(box);
    if (!noEntry) inp.focus();
  }
  var SETUP = 'This copy of the app is not set up yet. The owner adds a passcode named ROAM_PASSCODE in the host settings and redeploys.';
  function whenReady(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
  var status = api('/api/status').then(function (s) {
    if (s.setup) { whenReady(function () { gate(SETUP, true); }); return s; }
    if (s.passcode && !s.unlocked) { if (document.body) gate(pass() ? 'That passcode did not work. Enter it again.' : ''); else document.addEventListener('DOMContentLoaded', function () { gate(''); }); }
    return s;
  }, function () { return { sources: [], claude: false }; });
  window.roamHost = {
    status: status,
    usage: [], /* tokens used by each Claude request in this visit, for cost checks */
    locate: function (city, near, signal) { return api('/api/locate', { city: city, near: near }, signal); },
    places: function (q, signal) { return api('/api/places', { q: q }, signal); },
    /* The three requests the stays page is built on. See API.md. */
    search: function (body, signal) { return api('/api/search', body, signal); },
    quote: function (body, signal) { return api('/api/quote', body, signal); },
    routes: function (body, signal) { return api('/api/routes', body, signal); }
  };
  window.claude = {
    use: function (name) {
      return status.then(function (s) {
        if (name === 'mcp') {
          return {
            servers: s.sources || [],
            callTool: function (server, tool, input, opts) { return api('/api/mcp', { server: server, tool: tool, input: input }, opts && opts.signal); }
          };
        }
        if (name === 'sample' && s.claude) {
          return {
            json: function (prompt, opts) {
              return api('/api/sample', { prompt: prompt }, opts && opts.signal).then(function (d) {
                if (d.usage) window.roamHost.usage.push(d.usage);
                return d.json;
              });
            }
          };
        }
        return null; /* No Claude key on the host: the page still searches for live prices. */
      });
    }
  };
})();
