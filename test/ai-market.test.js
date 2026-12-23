import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Loads the real, shipped script (it attaches to globalThis when there is no window).
const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../js/ai-market.js');
vm.runInThisContext(readFileSync(file, 'utf8'), { filename: file });
const m = globalThis.cwAiMarket;

const candle = (o, c, v = 100, wick = 0.001) => [0, String(o), String(Math.max(o, c) * (1 + wick)), String(Math.min(o, c) * (1 - wick)), String(c), String(v)];
const series = (closes, v) => closes.map((c, i) => candle(i ? closes[i - 1] : c, c, typeof v === 'function' ? v(i) : v));
const ramp = (n, from, step) => Array.from({ length: n }, (_, i) => from + i * step);

test('detectCoins finds names, tickers and $tickers, and ignores everyday words', () => {
  assert.deepEqual(m.detectCoins('Compare Ethereum and SOL'), ['ETH', 'SOL']);
  assert.deepEqual(m.detectCoins('is price near support, or link this to volume?'), []);
  assert.deepEqual(m.detectCoins('What about NEAR and LINK?'), ['NEAR', 'LINK']);
  assert.deepEqual(m.detectCoins('thoughts on $wif'), ['WIF']);
  assert.deepEqual(m.detectCoins('Explain RSI, MACD and ATR; is the ETF news BIG?'), []);
  assert.deepEqual(m.detectCoins('btc btc Bitcoin constructor'), ['BTC']);
});

test('coinsFor picks the selected coin, named coins, comparisons and the market brief', () => {
  assert.deepEqual(m.coinsFor('explain the trend', 'DOGE'), ['DOGE']);
  assert.deepEqual(m.coinsFor('what about eth?', 'BTC'), ['ETH']);
  assert.deepEqual(m.coinsFor('compare it with sol', 'BTC'), ['BTC', 'SOL']);
  assert.deepEqual(m.coinsFor("Give me today's market brief", 'DOGE'), ['BTC', 'ETH', 'SOL', 'BNB', 'XRP']);
});

test('RSI uses Wilder smoothing (published reference series)', () => {
  // Widely published worked example (StockCharts, 14 periods): first value ~70.5, last ~37.8.
  const c = [44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.10, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28, 46.00, 46.03, 46.41, 46.22, 45.64, 46.21, 46.25, 45.71, 46.45, 45.78, 45.35, 44.03, 44.18, 44.22, 44.57, 43.42, 42.66, 43.13];
  assert.ok(Math.abs(m._math.rsi(c.slice(0, 15)) - 70.5) < 0.3);
  assert.ok(Math.abs(m._math.rsi(c) - 37.8) < 0.3);
  assert.equal(m._math.rsi([1, 2]), null);
  assert.equal(m._math.rsi(Array(20).fill(5)), 50);
});

test('timeframeFacts reads trends and leaves the unfinished candle out of volume', () => {
  const up = m.timeframeFacts('1h', series(ramp(200, 100, 1), (i) => (i === 199 ? 1 : i === 198 ? 300 : 100)));
  assert.equal(up.trend, 'up');
  assert.equal(up.volumeVsAvg, 3);
  assert.equal(m.timeframeFacts('1h', series(ramp(200, 400, -1))).trend, 'down');
  assert.equal(m.timeframeFacts('1h', series(ramp(10, 1, 1))), null);
  assert.equal(m.timeframeFacts('1h', null), null);
});

test('keyLevels puts support below and resistance above, and counts touches', () => {
  const wave = Array.from({ length: 160 }, (_, i) => 100 + 10 * Math.sin((i / 20) * 2 * Math.PI));
  const l = m.keyLevels(series(wave), 100);
  assert.ok(Math.abs(l.support[0].price - 90) < 0.6 && l.support[0].touches >= 6);
  assert.ok(Math.abs(l.resistance[0].price - 110) < 0.6 && l.resistance[0].touches >= 6);
  assert.deepEqual(m.keyLevels([], 100), { support: [], resistance: [] });
});

test('agreement says plainly when timeframes disagree', () => {
  const t = (...x) => ({ timeframes: x.map((trend) => ({ trend })) });
  assert.equal(m.agreement(t('up', 'up', 'up', 'up')).label, 'All timeframes point up');
  assert.equal(m.agreement(t('up', 'down')).tone, 'mixed');
  assert.equal(m.agreement(t('up', 'sideways')).label, 'Leaning up, not confirmed');
  assert.equal(m.agreement(null).label, 'Not enough data');
});

test('collect survives unknown coins, blocked hosts and missing timeframes', async () => {
  const real = globalThis.fetch;
  const ok = (b) => ({ ok: true, status: 200, json: async () => b });
  try {
    globalThis.fetch = async (url) => {
      if (url.includes('NOPE')) return { ok: false, status: 400 };
      if (url.startsWith('https://api.binance.com')) throw new Error('blocked');
      if (url.includes('ticker')) return ok({ lastPrice: '150', priceChangePercent: '-2.345', highPrice: '160', lowPrice: '140', quoteVolume: '1e9' });
      if (url.includes('interval=1d')) return { ok: false, status: 500 };
      return ok(series(ramp(200, 100, 0.25)));
    };
    const r = await m.collect(['ETH', 'NOPE'], false);
    assert.deepEqual(r.missing, ['NOPE']);
    assert.equal(r.coins[0].change24hPct, -2.35);
    assert.deepEqual(r.coins[0].timeframes.map((t) => t.tf), ['15m', '1h', '4h']);
    assert.equal(r.coins[0].fundingRatePct, null);
  } finally { globalThis.fetch = real; }
});