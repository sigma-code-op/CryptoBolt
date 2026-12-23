// End-to-end tests of /api/ai-chat and /api/ai-insight against a local stand-in for Groq.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

let groq, api, base, handler, seen;
const realFetch = globalThis.fetch;

const chunk = (delta) => `data: ${JSON.stringify({ choices: [{ index: 0, delta }] })}\n\n`;
const reply = (res, content) => {
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content } }] }));
};
const limited = (res) => { res.statusCode = 429; res.setHeader('content-type', 'application/json'); res.end('{"error":{"message":"rate limit"}}'); };

before(async () => {
  groq = http.createServer((req, res) => {
    let b = '';
    req.on('data', (d) => (b += d)).on('end', () => { const p = JSON.parse(b); seen.push(p); handler(p, res, req); });
  });
  await new Promise((r) => groq.listen(0, '127.0.0.1', r));
  process.env.GROQ_BASE_URL = `http://127.0.0.1:${groq.address().port}`;
  process.env.GROQ_HOUSE_API_KEY = 'gsk_house_key_for_tests';
  // Only local traffic is allowed out of these tests; news and sentiment simply come back empty.
  globalThis.fetch = (url, o) => (String(url?.url || url).startsWith('http://127.0.0.1') ? realFetch(url, o) : Promise.reject(new Error('offline test')));
  const { app } = await import('../src/server.js');
  api = app.listen(0, '127.0.0.1');
  await new Promise((r) => api.once('listening', r));
  base = `http://127.0.0.1:${api.address().port}`;
});
after(() => { globalThis.fetch = realFetch; groq.closeAllConnections?.(); groq.close(); api.closeAllConnections?.(); api.close(); });
beforeEach(() => { seen = []; });

const post = (path, body, headers = { 'x-groq-key': 'gsk_test_key_123' }, o = {}) =>
  realFetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), ...o });
const events = (text) => text.split('\n\n').filter((l) => l.startsWith('data: ')).map((l) => JSON.parse(l.slice(6)));
const COINS = [{ symbol: 'ETH', price: 3000.12, timeframes: [{ tf: '1h', trend: 'up' }] }, { symbol: 'SOL', price: 126.4 }];

test('without stream:true the reply is still plain JSON (older copies of the page)', async () => {
  handler = (_p, res) => reply(res, 'ETH trades at $3,000.\n<cw-next>["What about SOL?"]</cw-next>');
  const res = await post('/api/ai-chat', { message: 'eth?', coins: COINS });
  const d = await res.json();
  assert.equal(res.status, 200);
  assert.equal(d.answer, 'ETH trades at $3,000.');
  assert.deepEqual(d.followups, ['What about SOL?']);
  assert.deepEqual(d.numberCheck, { checked: 1, matched: 1, unmatched: [] });
  assert.deepEqual(d.provenance.coins, ['ETH', 'SOL']);
  assert.equal('quota' in d, false);
  assert.match(seen[0].messages.at(-1).content, /"symbol":"SOL"/);
  assert.match(seen[0].messages.at(-1).content, /changeOver20CandlesPct/);
  assert.equal(seen[0].reasoning_effort, 'medium'); // comparisons get more thinking
});

test('stream:true sends progress, text, then one final event; hidden blocks never appear in the text', async () => {
  handler = (p, res) => {
    assert.equal(p.stream, true);
    res.setHeader('content-type', 'text/event-stream');
    for (const t of ['ETH holds ', '$3,000. ', 'Watch volume.', '\n<cw', '-next>["Why?', ' Tell me"]</cw-next>']) res.write(chunk({ content: t }));
    res.end('data: [DONE]\n\n');
  };
  const res = await post('/api/ai-chat', { message: 'eth?', stream: true, coins: COINS }, { 'x-use-house-key': '1' });
  assert.match(res.headers.get('content-type'), /event-stream/);
  const ev = events(await res.text());
  const text = ev.filter((e) => e.type === 'delta').map((e) => e.text).join('');
  assert.equal(text.trim(), 'ETH holds $3,000. Watch volume.');
  const done = ev.at(-1);
  assert.equal(done.type, 'done');
  assert.equal(done.answer, 'ETH holds $3,000. Watch volume.');
  assert.deepEqual(done.followups, ['Why? Tell me']);
  assert.equal(typeof done.quota.remaining, 'number');
  assert.ok(ev.some((e) => e.type === 'status' && e.step === 'writing'));
});

test('web research: searched queries are reported, and a broken search tool falls back to a normal answer', async () => {
  handler = (p, res) => {
    if (p.tools) { res.statusCode = 400; res.setHeader('content-type', 'application/json'); return res.end('{"error":{"message":"tool failed"}}'); }
    res.setHeader('content-type', 'text/event-stream');
    res.end(chunk({ content: 'Plain answer.' }) + 'data: [DONE]\n\n');
  };
  let ev = events(await (await post('/api/ai-chat', { message: 'news?', stream: true, webSearch: true })).text());
  assert.equal(ev.at(-1).answer, 'Plain answer.');
  assert.equal(ev.at(-1).webResearch.fallback, true);

  handler = (_p, res) => {
    res.setHeader('content-type', 'text/event-stream');
    res.write(chunk({ executed_tools: [{ arguments: '{"query":"ETH upgrade"}' }] }));
    res.end(chunk({ content: 'Found it.' }) + 'data: [DONE]\n\n');
  };
  ev = events(await (await post('/api/ai-chat', { message: 'news?', stream: true, webSearch: true })).text());
  assert.deepEqual(ev.at(-1).webResearch.queries, ['ETH upgrade']);
  assert.ok(ev.some((e) => e.step === 'web'));
});

test('a rate-limited main model falls back to the second model and says which one answered', async () => {
  handler = (p, res) => (p.model.includes('120b') ? limited(res) : reply(res, 'Second model here.'));
  const d = await (await post('/api/ai-chat', { message: 'hi' })).json();
  assert.equal(d.answer, 'Second model here.');
  assert.equal(d.provenance.model, 'openai/gpt-oss-20b');
});

test('when both models fail, the error is classified, in JSON and in a stream', async () => {
  handler = (_p, res) => limited(res);
  const res = await post('/api/ai-chat', { message: 'hi' });
  assert.equal(res.status, 429);
  assert.equal((await res.json()).code, 'rate_limited');
  const ev = events(await (await post('/api/ai-chat', { message: 'hi', stream: true })).text());
  assert.deepEqual([ev.at(-1).type, ev.at(-1).code, ev.at(-1).retryable], ['error', 'rate_limited', true]);
});

test('pressing Stop ends the request to the AI provider too', async () => {
  let closed;
  const gone = new Promise((r) => { closed = r; });
  handler = (_p, res) => {
    res.setHeader('content-type', 'text/event-stream');
    res.write(chunk({ content: 'First sentence. And more' }));
    res.on('close', closed);
  };
  const ctrl = new AbortController();
  const res = await post('/api/ai-chat', { message: 'hi', stream: true }, undefined, { signal: ctrl.signal });
  const reader = res.body.getReader();
  let got = '';
  while (!got.includes('First sentence')) got += new TextDecoder().decode((await reader.read()).value);
  ctrl.abort();
  await gone;
});

test('/api/ai-insight uses the measured timeframes and returns both cases', async () => {
  let n = 0;
  handler = (_p, res) => reply(res, n++ === 0 ? 'notes' : JSON.stringify({
    trend: 'bullish', momentum: 'strong', confidence: 'medium', summary: 'Mixed.', support: 1, resistance: 3100, reasoningSteps: ['a'],
    bullCase: { trigger: 'Above $3,100', meaning: 'm', cancels: 'c' }, bearCase: { trigger: 'Below $2,900', meaning: 'm', cancels: 'c' },
  }));
  const ctx = {
    asset: 'ETH', market: 'spot', interval: '1h', price: 3000, change24hPct: 1, high24h: 3050, low24h: 2950, volume24hUSDT: 1e9,
    recentSwingHigh: 3100, recentSwingLow: 2900, ma7: 1, ma25: 1, rsi14: 50, recentClosesTrend: [1],
    facts: { symbol: 'ETH', price: 3000, timeframes: [{ tf: '4h', trend: 'down', rsi14: 41.2 }], support: [{ price: 2900, touches: 4 }], resistance: [] },
  };
  const d = await (await post('/api/ai-insight', { context: ctx })).json();
  assert.match(seen[0].messages[1].content, /- 4h: trend down, RSI 41.2/);
  assert.match(seen[0].messages[1].content, /\$2900 \(4 touches\)/);
  assert.equal(d.result.support, 2900);
  assert.equal(d.result.bullCase.trigger, 'Above $3,100');
  assert.equal(d.provenance.repairs.length, 1);
});

test('/api/alert-explain still returns its one-line note', async () => {
  handler = (_p, res) => reply(res, 'Looks like normal volatility.');
  const d = await (await post('/api/alert-explain', { asset: 'BTC', direction: 'above', target: 1, price: 2, market: 'spot' })).json();
  assert.equal(d.explanation, 'Looks like normal volatility.');
});