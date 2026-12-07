'use strict';
const Anthropic = require('@anthropic-ai/sdk');
const { send, sendError, readJson, passcodeOk } = require('../lib/http');

// The model is one host setting, ROAM_MODEL. Change it in the host settings and redeploy; no code change is needed.
const MODELS = ['claude-opus-5-5', 'claude-fable-5-2', 'claude-sonnet-5-5', 'claude-haiku-5-5'];
const EFFORTS = ['low', 'medium', 'high'];
const DEFAULT_MODEL = 'claude-opus-5-5';
const MAX_PROMPT = 120000;

function model() { const m = (process.env.ROAM_MODEL || '').trim(); return MODELS.indexOf(m) >= 0 ? m : DEFAULT_MODEL; }
function effort() { const e = (process.env.ROAM_EFFORT || '').trim(); return EFFORTS.indexOf(e) >= 0 ? e : 'low'; }

// Reads the one JSON object in the answer, with or without a code fence around it.
function readObject(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { const v = JSON.parse(text.slice(a, b + 1)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; }
}

// Sends one prompt to Claude and returns the JSON object it answers with, plus the tokens used.
module.exports = async function (req, res) {
  if (req.method !== 'POST') return sendError(res, 405, 'method', 'Use POST.');
  if (!passcodeOk(req)) return sendError(res, 401, 'passcode', 'The passcode is missing or wrong.');
  if (!process.env.ANTHROPIC_API_KEY) return sendError(res, 503, 'claude_not_set', 'Claude is not set up on this host yet.');
  const body = await readJson(req);
  if (!body || typeof body.prompt !== 'string' || !body.prompt.trim()) return sendError(res, 400, 'bad_request', 'The request was not complete.');
  if (body.prompt.length > MAX_PROMPT) return sendError(res, 400, 'too_long', 'The request was too long for one analysis.');

  const started = Date.now();
  const client = new Anthropic({ timeout: 55000, maxRetries: 1 });
  const m = model();
  const params = {
    model: m,
    max_tokens: 16000,
    output_config: { effort: effort() },
    messages: [{ role: 'user', content: body.prompt }]
  };
  // If the model declines a request, the API runs it again on the model Anthropic recommends. Haiku has no such route.
  if (m !== 'claude-haiku-5-5') { params.betas = ['server-side-fallback-2026-07-01']; params.fallbacks = 'default'; }

  try {
    const message = await client.beta.messages.stream(params).finalMessage();
    const usage = {
      model: message.model,
      input_tokens: (message.usage && message.usage.input_tokens) || 0,
      output_tokens: (message.usage && message.usage.output_tokens) || 0,
      ms: Date.now() - started
    };
    if (message.stop_reason === 'refusal') return sendError(res, 422, 'refused', 'Claude declined this request.');
    if (message.stop_reason === 'max_tokens') return sendError(res, 502, 'invalid_json', 'The answer was cut off before it finished.');
    const text = message.content.filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('');
    const json = readObject(text);
    if (!json) return sendError(res, 502, 'invalid_json', 'The answer was not in a form the page could read.');
    send(res, 200, { json: json, usage: usage });
  } catch (e) {
    if (e instanceof Anthropic.APIConnectionTimeoutError) return sendError(res, 504, 'timeout', 'Claude took too long to answer.');
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return sendError(res, 502, 'claude_key', 'The Claude key on the host was not accepted.');
    if (e instanceof Anthropic.RateLimitError) return sendError(res, 429, 'rate_limited', 'Claude is busy or the usage limit is reached.');
    if (e instanceof Anthropic.BadRequestError) return sendError(res, 502, 'claude_request', String(e.message || '').slice(0, 300));
    if (e instanceof Anthropic.APIError) return sendError(res, 502, 'claude_failed', 'Claude returned an error (' + (e.status || 'no status') + ').');
    sendError(res, 502, 'claude_failed', 'The analysis could not be completed.');
  }
};
module.exports.model = model;
