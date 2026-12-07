import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';

// Browser file in a sandbox; fetch is looked up at call time so each test can stub it.
const ctx = vm.createContext({
  Number, Math, Infinity, isFinite, parseFloat, Array, Object, String, JSON, Promise, Error, setTimeout, clearTimeout, AbortController,
  fetch: (...a) => globalThis.fetch(...a),
});
ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(new URL('../js/exchange-feeds.js', import.meta.url), 'utf8'), ctx);
const F = ctx.CBFeeds;

test('summarize: median-based spread across venues that answered', () => {
  const r = F.summarize([
    { id: 'a', name: 'A', price: 100 }, { id: 'b', name: 'B', price: 100.2 },
    { id: 'c', name: 'C', price: 99.9 }, { id: 'd', name: 'D', price: null },
  ]);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.count, 3);
  assert.ok(Math.abs(r.median - 100) < 1e-9);
  assert.ok(Math.abs(r.spreadPct - 0.3) < 1e-9);
  assert.strictEqual(r.low.id, 'c'); assert.strictEqual(r.high.id, 'b');
});

test('summarize: fewer than two live venues is not a comparison', () => {
  assert.strictEqual(F.summarize([{ id: 'a', name: 'A', price: 1 }, { id: 'b', name: 'B', price: null }]).ok, false);
  assert.strictEqual(F.summarize([]).ok, false);
  assert.strictEqual(F.summarize(null).ok, false);
});

test('summarize: one odd venue does not skew the reference price', () => {
  const r = F.summarize([{ id: 'a', name: 'A', price: 100 }, { id: 'b', name: 'B', price: 100.1 }, { id: 'c', name: 'C', price: 130 }]);
  assert.ok(Math.abs(r.median - 100.1) < 1e-9);
  const odd = r.rows.find((x) => x.id === 'c');
  assert.ok(odd.deltaPct > 29);
});

test('venues: six public sources, each a function', () => {
  assert.strictEqual(F.VENUES.length, 6);
  assert.ok(F.VENUES.every((v) => typeof v.get === 'function' && v.id && v.name));
});

test('fetchVenuePrices: a venue that errors comes back as price null, never throws', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('blocked'); };
  try {
    const rows = await F.fetchVenuePrices('BTC', ['hyperliquid']);
    assert.strictEqual(rows.length, 5);
    assert.ok(rows.every((r) => r.price === null));
    assert.strictEqual((await F.fetchVenuePrices('', [])).length, 0);
  } finally { globalThis.fetch = realFetch; }
});

test('fetchCandles: falls through the chain to the next exchange when Binance is blocked', async () => {
  const realFetch = globalThis.fetch;
  const seen = [];
  globalThis.fetch = async (url) => {
    seen.push(String(url));
    if (/bybit/.test(url)) {
      return { ok: true, json: async () => ({ result: { list: [['2000', '2', '3', '1', '2.5', '10', '25'], ['1000', '1', '2', '0.5', '1.5', '8', '12']] } }) };
    }
    return { ok: false, status: 451, json: async () => ({}) };
  };
  try {
    const out = await F.fetchCandles('BTCUSDT', '1h', 50);
    assert.strictEqual(out.source, 'Bybit');
    assert.deepStrictEqual(Array.from(out.cs.t), [1000, 2000]); // oldest first
    assert.deepStrictEqual(Array.from(out.cs.v), [12, 25]);      // quote-volume column
    assert.ok(seen[0].includes('api.binance.com') && seen[1].includes('data-api.binance.vision'));
  } finally { globalThis.fetch = realFetch; }
});

test('fetchCandles: rejects when every exchange fails', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false, status: 500, json: async () => ({}) });
  try { await assert.rejects(() => F.fetchCandles('BTCUSDT', '1h', 50)); } finally { globalThis.fetch = realFetch; }
});