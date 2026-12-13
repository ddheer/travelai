'use strict';
// Minimal client for travel search servers that speak the Model Context Protocol over HTTP.
// Only the sources and tools listed here can be called through /api/mcp.

const SOURCES = {
  Trivago: {
    url: process.env.TRIVAGO_MCP_URL || 'https://mcp.trivago.com/mcp',
    tools: ['trivago-accommodation-radius-search', 'trivago-accommodation-search']
  },
  Tripadvisor: {
    url: process.env.TRIPADVISOR_MCP_URL || 'https://production.ai-mcp-extensibility-prd.tamg.cloud/ogMvjY4De1G7CiHanMOAgddl/mcp',
    tools: ['search_hotels']
  },
  // These two refuse a direct connection from this server, so they are reached through the Claude API (see relay.js).
  Expedia: {
    url: process.env.EXPEDIA_MCP_URL || 'https://www.expedia.com/mcp',
    tools: ['search_hotels'],
    via: 'claude'
  },
  'Booking.com': {
    url: process.env.BOOKING_MCP_URL || 'https://demandapi-mcp.booking.com/v1/mcp/8132308',
    tools: ['accommodations_search', 'accommodations_room_search', 'answer_property_qa_by_ids_v2'],
    via: 'claude'
  },
  // Airbnb has no search connection of its own. Apify reads the Airbnb search page for the dates asked,
  // and one Airbnb listing page, opened by Airbnb's own listing number, when a stay's room is checked.
  // It needs the owner's Apify token on the host, and it may only read those two kinds of Airbnb page.
  Apify: {
    url: process.env.APIFY_FETCH_URL || 'https://apify--web-fetch.apify.actor/',
    via: 'standby',
    tools: ['apify--web-fetch'],
    token: function () { return (process.env.APIFY_TOKEN || '').trim(); },
    allow: function (input) {
      const q = input && input.query;
      return !!q && typeof q.url === 'string' && (q.url.indexOf('https://www.airbnb.com/s/') === 0 || LISTING.test(q.url)) && input.method === 'GET';
    }
  }
};

// An Airbnb listing page, named by Airbnb's own listing number and nothing else.
const LISTING = /^https:\/\/www\.airbnb\.com\/rooms\/\d{1,24}\?[A-Za-z0-9_=&-]{0,200}$/;

// The sources this deployment can search now. A source reached through Claude needs the Claude key.
function available() {
  return Object.keys(SOURCES).filter(function (n) {
    const c = SOURCES[n];
    if (c.via === 'claude') return !!process.env.ANTHROPIC_API_KEY;
    if (c.token) return !!c.token();
    return true;
  });
}

const { relayTool } = require('./relay');
const { readSearch, readListing } = require('./airbnb');

const CLIENT = { name: 'roam-stays', version: '1.0' };
const PROTOCOL = '2025-06-18';

function fail(code, message) { const e = new Error(message || code); e.code = code; return e; }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function parseBody(text) {
  const t = String(text || '').trim();
  if (!t) return null;
  if (t[0] === '{') { try { return JSON.parse(t); } catch (e) { return null; } }
  let out = null;
  t.split(/\r?\n/).forEach(function (line) {
    if (line.indexOf('data:') === 0) { try { out = JSON.parse(line.slice(5).trim()); } catch (e) { /* keep the last good event */ } }
  });
  return out;
}

async function post(url, body, sessionId, signal, token) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
    'User-Agent': 'roam-stays/1.0',
    'MCP-Protocol-Version': PROTOCOL
  };
  if (sessionId) headers['Mcp-Session-Id'] = sessionId;
  if (token) headers['Authorization'] = 'Bearer ' + token;
  let res;
  try { res = await fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: signal }); }
  catch (e) { throw fail(signal && signal.aborted ? 'timeout' : 'network', 'The source could not be reached.'); }
  const text = await res.text().catch(function () { return ''; });
  return { status: res.status, sessionId: res.headers.get('mcp-session-id') || '', json: parseBody(text) };
}

// The source's own words about a failed search, shortened, so the cause can be seen on the page.
function textOf(result) {
  return (Array.isArray(result && result.content) ? result.content : []).map(function (c) { return c && c.type === 'text' ? c.text : ''; }).join(' ');
}
function detail(text, status) {
  const t = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  return t ? ': ' + t : ' (' + status + ').';
}

// Apify's page-reading service answers a plain web request faster than its connector does.
async function standbyGet(source, base, query, token, timeoutMs) {
  const u = new URL(base);
  Object.keys(query).forEach(function (k) { u.searchParams.set(k, Array.isArray(query[k]) ? query[k].join(',') : String(query[k])); });
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, timeoutMs || 50000);
  try {
    let res, text;
    try {
      res = await fetch(u, { headers: { 'Authorization': 'Bearer ' + token, 'Accept': 'application/json', 'User-Agent': 'roam-stays/1.0' }, signal: ctl.signal });
      text = await res.text();
    } catch (e) { throw fail(ctl.signal.aborted ? 'timeout' : 'network', source + ' could not be reached in time.'); }
    if (res.status === 401 || res.status === 403) throw fail('server_refused', source + ' did not accept the token on the host (' + res.status + ').');
    if (res.status === 429) throw fail('rate_limited', source + ' is limiting requests.');
    if (res.status !== 200) throw fail('tool_error', source + ' reported an error for this search' + detail(text, res.status));
    try { const j = JSON.parse(text); if (j && typeof j === 'object') return j; } catch (e) { /* plain text answer */ }
    return { markdown: text };
  } finally { clearTimeout(timer); }
}

async function callTool(source, tool, input, timeoutMs) {
  const cfg = SOURCES[source];
  if (!cfg) throw fail('server_not_connected', source + ' is not connected in this version.');
  if (cfg.tools.indexOf(tool) < 0) throw fail('not_in_manifest', 'That search is not allowed.');
  if (cfg.allow && !cfg.allow(input)) throw fail('not_in_manifest', 'That search is not allowed.');
  const token = cfg.token ? cfg.token() : '';
  if (cfg.token && !token) throw fail('server_not_connected', source + ' is not connected in this version.');
  if (cfg.via === 'standby') {
    // Ask for the page as it is served, without opening it in a browser, then read the rentals out of it.
    const page = await standbyGet(source, cfg.url, { url: input.query.url, formats: ['raw'] }, token, timeoutMs);
    if (LISTING.test(input.query.url)) {
      const one = readListing(page && page.raw);
      if (!one) throw fail('tool_error', 'Airbnb returned a listing page the app could not read.');
      return { airbnb_listing: one };
    }
    const list = readSearch(page && page.raw);
    if (!list) throw fail('tool_error', 'Airbnb returned a page the app could not read.');
    return { airbnb: list };
  }
  if (cfg.via === 'claude') return (await relayTool(source, cfg.url, tool, input, timeoutMs)).payload;
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, timeoutMs || 50000);
  try {
    let init = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      init = await post(cfg.url, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: CLIENT } }, '', ctl.signal, token);
      if (init.status !== 429) break;
      await sleep(2500 * (attempt + 1));
    }
    if (init.status === 429) throw fail('rate_limited', source + ' is limiting requests.');
    if (init.status === 401 || init.status === 403) { if (cfg.token) throw fail('server_refused', source + ' did not accept the token on the host (' + init.status + ').'); }
    if (init.status !== 200 || !init.json || !init.json.result) throw fail('server_refused', source + ' refused the connection (' + init.status + ').');
    const sid = init.sessionId;
    await post(cfg.url, { jsonrpc: '2.0', method: 'notifications/initialized' }, sid, ctl.signal, token).catch(function () { return null; });
    let call = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      call = await post(cfg.url, { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: tool, arguments: input } }, sid, ctl.signal, token);
      if (call.status !== 429) break;
      await sleep(3000);
    }
    if (call.status === 429) throw fail('rate_limited', source + ' is limiting requests.');
    const result = call.json && call.json.result;
    if (call.status !== 200 || !result) throw fail('tool_error', source + ' reported an error for this search' + detail(call.json && call.json.error && call.json.error.message, call.status));
    if (result.isError) throw fail('tool_error', source + ' reported an error for this search' + detail(textOf(result), call.status));
    if (result.structuredContent && typeof result.structuredContent === 'object') return result.structuredContent;
    const parts = Array.isArray(result.content) ? result.content : [];
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] && parts[i].type === 'text') {
        try { const j = JSON.parse(parts[i].text); if (j && typeof j === 'object') return j; } catch (e) { /* try the next part */ }
      }
    }
    throw fail('tool_error', source + ' returned a result the app could not read.');
  } finally { clearTimeout(timer); }
}

module.exports = { SOURCES: SOURCES, available: available, callTool: callTool, fail: fail };
