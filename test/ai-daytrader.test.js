import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadPaperTradingMath } from './helpers/load-paper-trading.js';

// Loads the real, shipped scripts (they attach to globalThis when there is no window).
const here = path.dirname(fileURLToPath(import.meta.url));
for (const f of ['ai-trades.js', 'ai-daytrader.js']) {
  const p = path.resolve(here, '../js', f);
  vm.runInThisContext(readFileSync(p, 'utf8'), { filename: p });
}
const dt = globalThis.cwDayTrader;
const ai = globalThis.cwAiTrades;
const pt = loadPaperTradingMath();

const BAR = 5 * 60000;
const DAY = 86400000;
const TODAY = Math.floor(1_800_000_000_000 / DAY) * DAY; // a UTC midnight

function rng(seed) { let a = seed; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; }

// A calm synthetic market: 60 past sessions of 288 five-minute bars with a mild random walk.
function history(seed = 7) {
  const r = rng(seed);
  const bars = [];
  let price = 100;
  for (let d = 60; d >= 1; d--) {
    for (let i = 0; i < 288; i++) {
      const o = price;
      const c = o * (1 + (r() - 0.5) * 0.004);
      bars.push({ t: TODAY - d * DAY + i * BAR, o, h: Math.max(o, c) * 1.0008, l: Math.min(o, c) * 0.9992, c, v: 1 });
      price = c;
    }
  }
  return { bars, price };
}

// Today's session: tight opening range 99.8-100.2 then a breakout close above it.
function todayBars(startPrice, breakAt = 4) {
  const out = [];
  const mk = (i, o, h, l, c) => out.push({ t: TODAY + i * BAR, o, h, l, c, v: 1 });
  mk(0, 100, 100.1, 99.9, 100.05);
  mk(1, 100.05, 100.2, 99.8, 100.0);
  mk(2, 100.0, 100.15, 99.85, 100.1);
  for (let i = 3; i < breakAt; i++) mk(i, 100.1, 100.18, 100.0, 100.1); // inside the range
  mk(breakAt, 100.1, 100.6, 100.1, 100.5); // closes above the range high 100.2
  return out;
}

const account = { equity: 10000, cash: 10000 };
const emptyState = () => ({ cash: 10000, totalDeposited: 10000, holdings: [], trades: [], pendingOrders: [], futuresPositions: [] });
const nowAfter = (n) => TODAY + n * BAR; // just after bar n-1 closes

test('opening range needs the first three 5-minute bars', () => {
  const { bars } = history();
  const t = todayBars(100).slice(0, 2);
  assert.equal(dt.checkEntry(bars.concat(t), nowAfter(2)).status, 'waiting');
});

test('entry timer: none, triggered long, then expired outside the window', () => {
  const { bars } = history();
  const none = dt.checkEntry(bars.concat(todayBars(100, 3).slice(0, 3)), nowAfter(3));
  assert.equal(none.status, 'none');
  assert.equal(none.range.high, 100.2);
  assert.equal(none.range.low, 99.8);

  const trig = dt.checkEntry(bars.concat(todayBars(100, 4)), nowAfter(5));
  assert.equal(trig.status, 'triggered');
  assert.equal(trig.side, 'long');
  assert.equal(trig.entry, 100.5);

  // the same breakout 4 hours later is outside the 180 minute window
  const late = bars.concat(todayBars(100, 3).slice(0, 3));
  for (let i = 3; i < 48; i++) late.push({ t: TODAY + i * BAR, o: 100.1, h: 100.18, l: 100.0, c: 100.1, v: 1 });
  late.push({ t: TODAY + 48 * BAR, o: 100.1, h: 100.6, l: 100.1, c: 100.5, v: 1 });
  assert.equal(dt.checkEntry(late, nowAfter(49)).status, 'expired');
});

test('a bar that is still forming is ignored', () => {
  const { bars } = history();
  const t = todayBars(100, 4);
  assert.equal(dt.checkEntry(bars.concat(t), TODAY + 4 * BAR + 60000).status, 'none');
});

test('exit plan puts the stop at the range midpoint and the target at 1R', () => {
  const range = { high: 100.2, low: 99.8, mid: 100 };
  const p = dt.exitPlan('long', 100.5, range, TODAY);
  assert.equal(p.stop, 100);
  assert.equal(p.riskPerUnit, 0.5);
  assert.equal(p.target, 101);
  const s = dt.exitPlan('short', 99.5, range, TODAY);
  assert.equal(s.stop, 100);
  assert.equal(s.target, 99);
  assert.equal(p.flatByTs, TODAY + DAY - 5 * 60000);
  assert.equal(dt.exitPlan('long', 99.9, range, TODAY), null); // stop would sit above entry
});

test('time machine is repeatable and its outcome shares add up', () => {
  const { bars } = history();
  const all = bars.concat(todayBars(100, 4));
  const e = dt.checkEntry(all, nowAfter(5));
  const plan = dt.exitPlan(e.side, e.entry, e.range, nowAfter(5));
  const a = dt.timeMachine(all, plan, e.triggerTs, nowAfter(5), { sims: 2000 });
  const b = dt.timeMachine(all, plan, e.triggerTs, nowAfter(5), { sims: 2000 });
  assert.deepEqual(a, b);
  assert.equal(a.sims, 2000);
  assert.equal(a.lookbackSessions, 59);
  assert.ok(Math.abs(a.targetFirstPct + a.stopFirstPct + a.openAtCloseSharePct - 100) < 0.3);
  assert.ok(['positive-edge', 'coin-flip', 'negative-edge'].includes(a.verdict));
  assert.ok(a.history.fired > 0 && a.history.fired === a.history.target + a.history.stop + a.history.neither);
});

test('time machine refuses to guess with too little history', () => {
  const t = todayBars(100, 4);
  const e = dt.checkEntry(t, nowAfter(5));
  const plan = dt.exitPlan(e.side, e.entry, e.range, nowAfter(5));
  const tm = dt.timeMachine(t, plan, e.triggerTs, nowAfter(5));
  assert.equal(tm.verdict, 'not-enough-history');
  assert.equal(tm.sims, 0);
});

test('sizing keeps the loss at the stop within the max loss and respects cash and the cap', () => {
  const plan = dt.exitPlan('long', 100.5, { high: 100.2, low: 99.8, mid: 100 }, TODAY);
  const s = dt.sizePosition(plan, account);
  assert.equal(s.market, 'spot');
  assert.ok(s.lossAtStopUsd <= 100.005); // 1% of 10,000
  assert.ok(s.notionalUsd <= 5000.01); // 50% cap
  const poor = dt.sizePosition(plan, { equity: 10000, cash: 500 });
  assert.ok(poor.notionalUsd <= 500);
  const fut = dt.sizePosition(dt.exitPlan('short', 99.5, { high: 100.2, low: 99.8, mid: 100 }, TODAY), account, null, { leverage: 50 });
  assert.equal(fut.market, 'futures');
  assert.equal(fut.leverage, dt.MAX_AI_LEVERAGE); // AI day trades are capped
});

test('liquidation formula matches the trade page', () => {
  for (const lev of [1, 3, 5, 10]) {
    assert.equal(dt.computeLiqPrice('long', 100, lev), pt.estimateLiqPrice('long', 100, lev));
    assert.equal(dt.computeLiqPrice('short', 100, lev), pt.estimateLiqPrice('short', 100, lev));
  }
});

test('risk gate blocks on the daily loss limit and on trades per day', () => {
  const plan = dt.exitPlan('long', 100.5, { high: 100.2, low: 99.8, mid: 100 }, TODAY);
  const sizing = dt.sizePosition(plan, account);
  const now = nowAfter(5);
  assert.equal(dt.riskCheck(plan, sizing, emptyState(), 10000, now).pass, true);

  const losing = emptyState();
  losing.trades = [{ ts: now - 1000, side: 'sell', type: 'sl', realizedPnl: -350 }];
  const r1 = dt.riskCheck(plan, sizing, losing, 10000, now);
  assert.equal(r1.pass, false);
  assert.equal(r1.checks.find((c) => c.name === 'Daily loss limit').ok, false);

  const busy = emptyState();
  busy.trades = [1, 2, 3].map((i) => ({ ts: now - i * 1000, side: 'buy', type: 'market' }));
  assert.equal(dt.riskCheck(plan, sizing, busy, 10000, now).pass, false);

  const late = dt.riskCheck(plan, sizing, emptyState(), 10000, plan.flatByTs + 1);
  assert.equal(late.pass, false);
});

test('open_daytrade is registered and opens a spot position with stop and target', () => {
  const action = { type: 'open_daytrade', symbol: 'AAA', side: 'long', market: 'spot', entry: 100.5, stop: 100, target: 101 };
  const quotes = { AAA: { price: 100.52, bid: 100.51, ask: 100.53 } };
  const state = emptyState();
  const pv = ai.previewAction(state, action, quotes);
  assert.equal(pv.ok, true, pv.error);
  const res = ai.applyAction(state, action, quotes, nowAfter(5));
  assert.equal(res.ok, true, res.error);
  assert.deepEqual(res.changed, ['cash', 'holdings', 'trades']);
  assert.equal(state.holdings[0].slPrice, 100);
  assert.equal(state.holdings[0].tpPrice, 101);
  assert.equal(state.trades[0].tag, 'ai-daytrade');
  assert.ok(state.cash < 10000);
  assert.ok(ai.neededSymbolsFor(emptyState(), action).includes('AAA'));
});

test('open_daytrade opens a leveraged short with stop before liquidation', () => {
  const action = { type: 'open_daytrade', symbol: 'AAA', side: 'short', market: 'futures', leverage: 3, entry: 99.5, stop: 100, target: 99 };
  const quotes = { AAA: { price: 99.5, bid: 99.49, ask: 99.51 } };
  const state = emptyState();
  const res = ai.applyAction(state, action, quotes, nowAfter(5));
  assert.equal(res.ok, true, res.error);
  const p = state.futuresPositions[0];
  assert.equal(p.side, 'short');
  assert.equal(p.leverage, 3);
  assert.equal(p.slPrice, 100);
  assert.ok(p.liqPrice > p.slPrice);
});

test('open_daytrade is blocked when price moved, when the stop is hit, and by the risk gate', () => {
  const base = { type: 'open_daytrade', symbol: 'AAA', side: 'long', market: 'spot', entry: 100.5, stop: 100, target: 101 };
  assert.equal(ai.previewAction(emptyState(), base, { AAA: { price: 100.9 } }).ok, false); // drifted 0.4 > 25% of 0.5 risk
  assert.match(ai.previewAction(emptyState(), base, { AAA: { price: 99.9 } }).error, /stop/i);
  assert.match(ai.previewAction(emptyState(), base, { AAA: { price: 101.2 } }).error, /target/i);
  const losing = emptyState();
  losing.trades = [{ ts: Date.now() - 1000, side: 'sell', type: 'sl', realizedPnl: -900 }];
  assert.match(ai.previewAction(losing, base, { AAA: { price: 100.5 } }).error, /Risk check blocked/);
});

test('backtest runs the same rule on every complete day and is repeatable', () => {
  const { bars } = history();
  // make every day breakout up after the range so the rule fires and we can predict the outcome
  const days = [];
  for (let d = 1; d <= 40; d++) {
    const base = TODAY - d * DAY;
    const mk = (i, o, h, l, c) => ({ t: base + i * BAR, o, h, l, c, v: 1 });
    const day = [mk(0, 100, 100.1, 99.9, 100.05), mk(1, 100.05, 100.2, 99.8, 100.0), mk(2, 100.0, 100.15, 99.85, 100.1), mk(3, 100.1, 100.6, 100.1, 100.5)];
    for (let i = 4; i < 288; i++) day.push(mk(i, 100.5, i === 5 ? 101.2 : 100.6, 100.3, 100.5)); // bar 5 reaches the 101 target
    days.push(...day);
  }
  const a = dt.backtest(days, { shuffles: 200 });
  const b = dt.backtest(days, { shuffles: 200 });
  assert.deepEqual(a, b);
  assert.equal(a.days, 40);
  assert.equal(a.trades, 40);
  assert.equal(a.targetPct, 100);
  assert.ok(a.expectancyR > 0.5 && a.expectancyR < 1); // +1R minus costs
  assert.ok(a.totalReturnPct > 0);
  assert.equal(a.inSample.trades + a.outOfSample.trades, 40);
  assert.ok(a.shuffled.p5Pct <= a.shuffled.medianPct && a.shuffled.medianPct <= a.shuffled.p95Pct);
  assert.equal(dt.backtest(bars.slice(0, 100)).trades, 0); // a partial day is never counted
});

test('backtest costs reduce the result and long-only skips shorts', () => {
  const { bars } = history(3);
  const free = dt.backtest(bars, { feePct: 0, slipBps: 0, shuffles: 50 });
  const costly = dt.backtest(bars, { feePct: 0.1, slipBps: 5, shuffles: 50 });
  assert.equal(free.trades, costly.trades);
  assert.ok(costly.expectancyR < free.expectancyR);
  const longOnly = dt.backtest(bars, { sides: 'long', shuffles: 50 });
  assert.ok(longOnly.trades <= free.trades);
  assert.ok(longOnly.trades_.every((t) => t.side === 'long'));
});