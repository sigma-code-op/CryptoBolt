/* =========================================================
   CryptoBolt AI x Day Trader (paper only)
   A crypto port of the open-source "Day Trader" skill pack
   (github.com/Jakeschincariol/day-trader-skill, MIT) that the CryptoBolt AI uses on the
   PRACTICE account. The method is the same chain, one step feeding the next:

     scanner -> entry -> exit plan -> time machine -> budget (sizing) -> risk gate -> paper order

   Crypto trades 24/7, so the "session" is the UTC day: the opening range is the first 15
   minutes after 00:00 UTC and the trade is flat by 23:55 UTC.

   Everything here is virtual money. The AI can only PROPOSE an "open_daytrade" card; it is
   applied only after the visitor clicks Confirm, and the risk gate is re-run at that moment
   with live prices. Nothing in this file talks to a real exchange account.

   The pure logic (cwDayTrader) has no DOM access, so test/ai-daytrader.test.js loads this exact
   file. The few formulas duplicated from js/16-paper-trading.js (liquidation price, fee rate)
   are locked to it by that test.
   ========================================================= */

(function (root) {
    "use strict";

    const FEE_RATE = 0.001; // same as FEE_RATE in js/16-paper-trading.js (0.10% per side)
    const MAINT_MARGIN_RATE = 0.004; // same as PT_MAINTENANCE_MARGIN_RATE
    const BAR_MS = 5 * 60 * 1000;
    const DAY_MS = 24 * 60 * 60 * 1000;
    const MAX_AI_LEVERAGE = 5; // the AI never proposes more than this, whatever the coin allows

    const DEFAULTS = {
        orMinutes: 15,
        entryWindowMinutes: 180, // a breakout later than this after the range is "expired"
        flatByMinutesBeforeEnd: 5, // flat by 23:55 UTC
        targetR: 1,
        stop: "or-mid", // or-mid | or-low (long) / or-high (short)
        lookbackSessions: 59,
        sims: 10000,
        seed: 19,
        maxLossPct: 1, // max loss per trade, % of equity
        dailyLossLimitPct: 3, // stop trading for the day once down this much, % of equity
        maxTradesPerDay: 3,
        minRewardRisk: 1,
        positionCapPct: 50, // max notional per trade, % of equity
        leverage: 3,
        maxSlipOfRisk: 0.25, // live price may drift at most this fraction of the risk from the trigger
    };

    const round = (n, dp = 6) => (Number.isFinite(n) ? Number(n.toFixed(dp)) : null);
    const isLong = (side) => side === "long";

    /* -----------------------------
       Time helpers (UTC day = session)
    ----------------------------- */
    const sessionStart = (ts) => Math.floor(ts / DAY_MS) * DAY_MS;
    const sessionEnd = (ts) => sessionStart(ts) + DAY_MS;
    const flatByTs = (ts, cfg) => sessionEnd(ts) - (cfg.flatByMinutesBeforeEnd || 5) * 60000;

    // Bars are { t (open time ms), o, h, l, c, v }. Drop the still-forming bar.
    function completedBars(bars, now) {
        return bars.filter((b) => b.t + BAR_MS <= now);
    }

    function groupBySession(bars) {
        const map = new Map();
        bars.forEach((b) => {
            const k = sessionStart(b.t);
            if (!map.has(k)) map.set(k, []);
            map.get(k).push(b);
        });
        map.forEach((arr) => arr.sort((a, b) => a.t - b.t));
        return map;
    }

    /* -----------------------------
       Entry timer (opening-range breakout)
    ----------------------------- */
    function openingRange(sessionBars, startTs, minutes) {
        const end = startTs + minutes * 60000;
        const inRange = sessionBars.filter((b) => b.t >= startTs && b.t < end);
        const need = Math.round((minutes * 60000) / BAR_MS);
        if (inRange.length < need) return null;
        const high = Math.max(...inRange.map((b) => b.h));
        const low = Math.min(...inRange.map((b) => b.l));
        return { high, low, mid: (high + low) / 2, endTs: end };
    }

    // status: "waiting" (range still forming) | "none" (no breakout yet) | "triggered" | "expired"
    function checkEntry(bars, now, cfgIn) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const start = sessionStart(now);
        const done = completedBars(bars, now).filter((b) => b.t >= start);
        const range = openingRange(done, start, cfg.orMinutes);
        if (!range) return { status: "waiting", range: null, sessionStart: start };
        const after = done.filter((b) => b.t >= range.endTs);
        for (const b of after) {
            const side = b.c > range.high ? "long" : b.c < range.low ? "short" : null;
            if (!side) continue;
            const closeTs = b.t + BAR_MS;
            const expired = closeTs > range.endTs + cfg.entryWindowMinutes * 60000;
            return {
                status: expired ? "expired" : "triggered",
                side,
                entry: b.c,
                triggerTs: closeTs,
                overRangePct: round((side === "long" ? (b.c - range.high) / range.high : (range.low - b.c) / range.low) * 100, 3),
                range,
                sessionStart: start,
            };
        }
        return { status: "none", range, sessionStart: start };
    }

    /* -----------------------------
       Exit planner: stop and target BEFORE entering
    ----------------------------- */
    function exitPlan(side, entry, range, nowOrSessionTs, cfgIn) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        let stop;
        if (cfg.stop === "or-mid") stop = range.mid;
        else stop = isLong(side) ? range.low : range.high;
        const risk = Math.abs(entry - stop);
        if (!(risk > 0)) return null;
        // a stop on the wrong side of the entry means the breakout bar already closed through it
        if (isLong(side) ? stop >= entry : stop <= entry) return null;
        const target = isLong(side) ? entry + cfg.targetR * risk : entry - cfg.targetR * risk;
        return {
            side,
            entry,
            stop,
            target,
            riskPerUnit: risk,
            rewardRisk: cfg.targetR,
            flatByTs: flatByTs(nowOrSessionTs, cfg),
        };
    }

    /* -----------------------------
       Time Machine
       1) 10,000 simulated rest-of-session paths. Each 5-minute candle is drawn from the coin's own
          candles at that same time of day over the previous N sessions (seeded, so repeatable).
       2) The same rule re-run on every one of those real sessions.
       A simulation, not a prediction: it only knows what the last N sessions did.
    ----------------------------- */
    function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6d2b79f5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // Walks bars forward from a given entry and reports how the trade ended. If one bar touches both
    // the stop and the target, the stop is assumed to hit first (the cautious reading).
    function walk(plan, bars, flatTs) {
        const long = isLong(plan.side);
        let lastClose = plan.entry;
        for (const b of bars) {
            if (b.t >= flatTs) break;
            const hitStop = long ? b.l <= plan.stop : b.h >= plan.stop;
            const hitTarget = long ? b.h >= plan.target : b.l <= plan.target;
            if (hitStop) return { result: "stop", r: -1 };
            if (hitTarget) return { result: "target", r: plan.rewardRisk };
            lastClose = b.c;
        }
        const r = (long ? lastClose - plan.entry : plan.entry - lastClose) / plan.riskPerUnit;
        return { result: "open", r };
    }

    function timeMachine(allBars, plan, triggerTs, nowIn, cfgIn) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const now = nowIn || triggerTs;
        const today = sessionStart(triggerTs);
        const flatTs = plan.flatByTs;
        const bars = completedBars(allBars, Math.max(now, triggerTs));
        const sessions = groupBySession(bars);
        const pastKeys = Array.from(sessions.keys())
            .filter((k) => k < today)
            .sort((a, b) => b - a)
            .slice(0, cfg.lookbackSessions);

        // slot -> relative candles (o is 1.0): [h/o-1, l/o-1, c/o-1]
        const slots = new Map();
        pastKeys.forEach((k) => {
            sessions.get(k).forEach((b) => {
                if (!(b.o > 0)) return;
                const slot = (b.t - k) / BAR_MS;
                if (!slots.has(slot)) slots.set(slot, []);
                slots.get(slot).push([b.h / b.o - 1, b.l / b.o - 1, b.c / b.o - 1]);
            });
        });

        const firstSlot = Math.round((triggerTs - today) / BAR_MS);
        const lastSlot = Math.round((flatTs - today) / BAR_MS); // exclusive
        const rand = mulberry32(cfg.seed);
        const sims = cfg.sims;
        let target = 0, stop = 0, open = 0, rSum = 0;
        const havePool = pastKeys.length >= 10;

        if (havePool) {
            for (let i = 0; i < sims; i++) {
                let price = plan.entry;
                let result = "open";
                let r = 0;
                for (let s = firstSlot; s < lastSlot; s++) {
                    const pool = slots.get(s);
                    if (!pool || !pool.length) continue;
                    const [hr, lr, cr] = pool[Math.floor(rand() * pool.length)];
                    const hi = price * (1 + hr), lo = price * (1 + lr);
                    const long = isLong(plan.side);
                    const hitStop = long ? lo <= plan.stop : hi >= plan.stop;
                    const hitTarget = long ? hi >= plan.target : lo <= plan.target;
                    if (hitStop) { result = "stop"; r = -1; break; }
                    if (hitTarget) { result = "target"; r = plan.rewardRisk; break; }
                    price = price * (1 + cr);
                }
                if (result === "open") r = (isLong(plan.side) ? price - plan.entry : plan.entry - price) / plan.riskPerUnit;
                if (result === "target") target++; else if (result === "stop") stop++; else open++;
                rSum += r;
            }
        }

        // History: the same rule on each past session (same side as today's trade).
        const hist = { sessions: pastKeys.length, fired: 0, target: 0, stop: 0, neither: 0, rSum: 0 };
        pastKeys.forEach((k) => {
            const sb = sessions.get(k);
            const range = openingRange(sb, k, cfg.orMinutes);
            if (!range) return;
            const after = sb.filter((b) => b.t >= range.endTs);
            const idx = after.findIndex((b) => (isLong(plan.side) ? b.c > range.high : b.c < range.low));
            if (idx < 0) return;
            const trig = after[idx];
            const closeTs = trig.t + BAR_MS;
            if (closeTs > range.endTs + cfg.entryWindowMinutes * 60000) return;
            const p = exitPlan(plan.side, trig.c, range, k, cfg);
            if (!p) return;
            hist.fired++;
            const out = walk(p, after.slice(idx + 1), p.flatByTs);
            hist.rSum += out.r;
            if (out.result === "target") hist.target++; else if (out.result === "stop") hist.stop++; else hist.neither++;
        });

        // Round-trip fees expressed in R, so the verdict is net of costs.
        const feeR = (2 * FEE_RATE * plan.entry) / plan.riskPerUnit;
        const mcExpectancyR = havePool ? rSum / sims - feeR : null;
        const histExpectancyR = hist.fired ? hist.rSum / hist.fired - feeR : null;

        let verdict;
        if (!havePool) verdict = "not-enough-history";
        else if (hist.fired >= 10 && mcExpectancyR > 0.1 && histExpectancyR > 0.1) verdict = "positive-edge";
        else if (mcExpectancyR < -0.1 || (hist.fired >= 10 && histExpectancyR < -0.1)) verdict = "negative-edge";
        else verdict = "coin-flip";

        const pct = (n, d) => (d ? round((n / d) * 100, 1) : null);
        return {
            sims: havePool ? sims : 0,
            seed: cfg.seed,
            lookbackSessions: pastKeys.length,
            targetFirstPct: pct(target, sims),
            stopFirstPct: pct(stop, sims),
            openAtCloseSharePct: pct(open, sims),
            expectancyR: mcExpectancyR === null ? null : round(mcExpectancyR, 3),
            feeR: round(feeR, 3),
            history: {
                sessions: hist.sessions,
                fired: hist.fired,
                target: hist.target,
                stop: hist.stop,
                neither: hist.neither,
                expectancyR: histExpectancyR === null ? null : round(histExpectancyR, 3),
            },
            verdict,
        };
    }

    /* -----------------------------
       Backtest: the same opening-range rule on every complete UTC day in the bars.
       Per trade: costs in R (fee both sides + slippage), position sized so the loss at the stop is
       riskPct of equity but never more than positionCapPct of equity in notional, compounding.
       Also reshuffles the trade order 1,000 times to show how much of the result is sequence luck.
    ----------------------------- */
    function maxDrawdownOf(eq) {
        let peak = eq[0] || 1, dd = 0;
        for (let i = 0; i < eq.length; i++) {
            if (eq[i] > peak) peak = eq[i];
            const d = peak > 0 ? (peak - eq[i]) / peak : 0;
            if (d > dd) dd = d;
        }
        return dd;
    }

    function backtest(bars, optsIn) {
        const o = Object.assign({ sides: "both", targetR: 1, stop: "or-mid", feePct: 0.1, slipBps: 2, riskPct: 1, positionCapPct: 50, split: 0.7, shuffles: 1000, seed: 11 }, optsIn || {});
        const cfg = Object.assign({}, DEFAULTS, { targetR: o.targetR, stop: o.stop });
        const sessions = groupBySession(bars);
        const keys = Array.from(sessions.keys()).sort((a, b) => a - b);
        const days = keys.filter((k) => sessions.get(k).length >= 280); // complete days only
        const trades = [];
        let dayCount = 0;
        days.forEach((k) => {
            dayCount++;
            const sb = sessions.get(k);
            const range = openingRange(sb, k, cfg.orMinutes);
            if (!range) return;
            const after = sb.filter((b) => b.t >= range.endTs);
            const idx = after.findIndex((b) => b.c > range.high || (o.sides === "both" && b.c < range.low));
            if (idx < 0) return;
            const trig = after[idx];
            if (trig.t + BAR_MS > range.endTs + cfg.entryWindowMinutes * 60000) return;
            const side = trig.c > range.high ? "long" : "short";
            const plan = exitPlan(side, trig.c, range, k, cfg);
            if (!plan) return;
            const out = walk(plan, after.slice(idx + 1), plan.flatByTs);
            const costR = (2 * (o.feePct / 100) * plan.entry + 2 * (o.slipBps / 10000) * plan.entry) / plan.riskPerUnit;
            const netR = out.r - costR;
            const riskFrac = plan.riskPerUnit / plan.entry;
            const notionalFrac = Math.min(o.riskPct / 100 / riskFrac, o.positionCapPct / 100);
            trades.push({ day: k, side, entry: plan.entry, stop: plan.stop, target: plan.target, result: out.result, r: out.r, netR, ret: notionalFrac * riskFrac * netR });
        });

        const run = (list) => {
            const eq = [1];
            list.forEach((t) => eq.push(Math.max(0, eq[eq.length - 1] * (1 + t.ret))));
            return eq;
        };
        const eq = run(trades);
        const n = trades.length;
        const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
        const winsList = trades.filter((t) => t.netR > 0);
        const grossWin = sum(winsList, (t) => t.ret);
        const grossLoss = -sum(trades.filter((t) => t.netR <= 0), (t) => t.ret);
        let streak = 0, worstStreak = 0;
        trades.forEach((t) => { streak = t.netR > 0 ? 0 : streak + 1; if (streak > worstStreak) worstStreak = streak; });
        const k = Math.floor(n * o.split);
        const part = (list) => ({ trades: list.length, expectancyR: list.length ? round(sum(list, (t) => t.netR) / list.length, 3) : null, returnPct: round((run(list).pop() - 1) * 100, 1) });

        // reshuffle the order of the same trades
        const rand = mulberry32(o.seed);
        const finals = [], dds = [];
        if (n >= 10) {
            const rets = trades.map((t) => t.ret);
            for (let s = 0; s < o.shuffles; s++) {
                const a = rets.slice();
                for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
                const e = [1];
                a.forEach((r) => e.push(Math.max(0, e[e.length - 1] * (1 + r))));
                finals.push(e[e.length - 1] - 1);
                dds.push(maxDrawdownOf(e));
            }
            finals.sort((a, b) => a - b); dds.sort((a, b) => a - b);
        }
        const q = (arr, p) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))] : null);

        // buy and hold over the same complete days
        const first = days.length ? sessions.get(days[0])[0].o : null;
        const lastBars = days.length ? sessions.get(days[days.length - 1]) : [];
        const lastClose = lastBars.length ? lastBars[lastBars.length - 1].c : null;
        const bhSeries = days.map((d) => { const b = sessions.get(d); return b[b.length - 1].c / first; });

        const pctOf = (name) => (n ? round((trades.filter((t) => t.result === name).length / n) * 100, 1) : null);
        return {
            days: dayCount,
            trades: n,
            firedPct: dayCount ? round((n / dayCount) * 100, 1) : null,
            winRatePct: n ? round((winsList.length / n) * 100, 1) : null,
            targetPct: pctOf("target"), stopPct: pctOf("stop"), flatPct: pctOf("open"),
            expectancyR: n ? round(sum(trades, (t) => t.netR) / n, 3) : null,
            profitFactor: grossLoss > 0 ? round(grossWin / grossLoss, 2) : (grossWin > 0 ? null : 0),
            totalReturnPct: round((eq[eq.length - 1] - 1) * 100, 1),
            maxDrawdownPct: round(maxDrawdownOf(eq) * 100, 1),
            longestLosingStreak: worstStreak,
            inSample: part(trades.slice(0, k)),
            outOfSample: part(trades.slice(k)),
            shuffled: finals.length ? { p5Pct: round(q(finals, 0.05) * 100, 1), medianPct: round(q(finals, 0.5) * 100, 1), p95Pct: round(q(finals, 0.95) * 100, 1), medianMaxDrawdownPct: round(q(dds, 0.5) * 100, 1), p95MaxDrawdownPct: round(q(dds, 0.95) * 100, 1) } : null,
            buyHoldPct: first && lastClose ? round((lastClose / first - 1) * 100, 1) : null,
            buyHoldMaxDrawdownPct: bhSeries.length ? round(maxDrawdownOf(bhSeries) * 100, 1) : null,
            equity: eq,
            dayList: days,
            buyHoldSeries: bhSeries,
            trades_: trades,
            firstDay: days[0] || null,
            lastDay: days[days.length - 1] || null,
        };
    }

    /* -----------------------------
       Budget manager (position sizing) and Risk manager (the gate)
    ----------------------------- */
    function computeLiqPrice(side, entry, leverage) {
        const cushion = 1 / leverage - MAINT_MARGIN_RATE;
        if (cushion <= 0) return side === "long" ? entry * 1.001 : entry * 0.999;
        return side === "long" ? entry * (1 - cushion) : entry * (1 + cushion);
    }

    // Day-trade order: longs default to spot, shorts need futures. Returns sizing for the loss limit.
    function sizePosition(plan, account, cfgIn, opts) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const o = opts || {};
        const market = o.market || (isLong(plan.side) ? "spot" : "futures");
        const leverage = market === "futures" ? Math.min(MAX_AI_LEVERAGE, Math.max(1, o.leverage || cfg.leverage)) : 1;
        const equity = Math.max(0, account.equity || account.cash || 0);
        const maxLossUsd = o.maxLossUsd || (equity * cfg.maxLossPct) / 100;
        const feeEachSide = FEE_RATE;
        // qty such that (risk per unit + fees on entry and exit) * qty = maxLoss
        const lossPerUnit = plan.riskPerUnit + plan.entry * feeEachSide + plan.stop * feeEachSide;
        let qty = lossPerUnit > 0 ? maxLossUsd / lossPerUnit : 0;
        const capNotional = (equity * cfg.positionCapPct) / 100;
        if (qty * plan.entry > capNotional) qty = capNotional / plan.entry;
        const cashAvail = account.cash || 0;
        // spot needs the whole notional + fee in cash; futures needs margin + fee
        const needPerUnit = market === "futures" ? plan.entry / leverage + plan.entry * feeEachSide : plan.entry * (1 + feeEachSide);
        if (qty * needPerUnit > cashAvail) qty = cashAvail / needPerUnit;
        qty = Math.floor(qty * 1e6) / 1e6;
        const notional = qty * plan.entry;
        const lossAtStop = qty * lossPerUnit;
        return {
            market,
            leverage,
            qty,
            notionalUsd: round(notional, 2),
            marginUsd: round(market === "futures" ? notional / leverage : notional, 2),
            lossAtStopUsd: round(lossAtStop, 2),
            gainAtTargetUsd: round(qty * (Math.abs(plan.target - plan.entry) - plan.entry * feeEachSide - plan.target * feeEachSide), 2),
            maxLossUsd: round(maxLossUsd, 2),
            liqPrice: market === "futures" ? round(computeLiqPrice(plan.side, plan.entry, leverage)) : null,
        };
    }

    function dayStats(state, now) {
        const start = sessionStart(now);
        const today = (state.trades || []).filter((t) => t.ts >= start);
        const opened = today.filter((t) => t.type === "open" || t.side === "buy").length;
        const realized = today
            .filter((t) => t.side === "sell" || ["close", "tp", "sl", "liquidated"].includes(t.type))
            .reduce((s, t) => s + (t.realizedPnl || 0), 0);
        return { opened, realized };
    }

    // PASS/BLOCK per check, with the reason. Nothing reaches the paper account unless all pass.
    function riskCheck(plan, sizing, state, equity, now, cfgIn) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const checks = [];
        const add = (name, ok, detail) => checks.push({ name, ok: !!ok, detail });
        const { opened, realized } = dayStats(state, now);
        const dailyLimit = (equity * cfg.dailyLossLimitPct) / 100;

        add("Stop is set", plan.stop > 0, `Stop at ${round(plan.stop)}`);
        add(
            "Loss at stop fits max loss",
            sizing.qty > 0 && sizing.lossAtStopUsd <= sizing.maxLossUsd + 0.005,
            `$${sizing.lossAtStopUsd} at the stop vs $${sizing.maxLossUsd} allowed`
        );
        add(
            "Daily loss limit",
            realized > -dailyLimit,
            `Realized today ${realized >= 0 ? "+" : "-"}$${Math.abs(round(realized, 2))}, limit -$${round(dailyLimit, 2)}`
        );
        add("Trades per day", opened < cfg.maxTradesPerDay, `${opened} opened today, max ${cfg.maxTradesPerDay}`);
        add("Reward to risk", plan.rewardRisk >= cfg.minRewardRisk, `${plan.rewardRisk}R target, minimum ${cfg.minRewardRisk}R`);
        add("Before the flat-by time", now < plan.flatByTs, "Positions are closed before the session ends");
        add(
            "Position size",
            sizing.notionalUsd <= (equity * cfg.positionCapPct) / 100 + 0.01,
            `$${sizing.notionalUsd} notional, cap $${round((equity * cfg.positionCapPct) / 100, 2)}`
        );
        add("Enough cash", sizing.qty > 0, sizing.qty > 0 ? `$${sizing.marginUsd} needed` : "Not enough cash for even a small position");
        if (sizing.market === "futures") {
            const pastLiq = isLong(plan.side) ? plan.stop <= sizing.liqPrice : plan.stop >= sizing.liqPrice;
            add("Stop before liquidation", !pastLiq, `Estimated liquidation ${sizing.liqPrice}`);
            add("Leverage cap", sizing.leverage <= MAX_AI_LEVERAGE, `${sizing.leverage}x, AI day trades are capped at ${MAX_AI_LEVERAGE}x`);
        }
        return { pass: checks.every((c) => c.ok), checks };
    }

    /* -----------------------------
       One call that runs the whole chain for one symbol (pure: bars + account in, report out)
    ----------------------------- */
    function analyze(symbol, bars, state, account, now, cfgIn) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const entry = checkEntry(bars, now, cfg);
        const report = {
            symbol,
            status: entry.status,
            sessionStartTs: entry.sessionStart,
            range: entry.range
                ? { high: round(entry.range.high), low: round(entry.range.low), mid: round(entry.range.mid) }
                : null,
            side: entry.side || null,
            entry: entry.entry ? round(entry.entry) : null,
            triggerTs: entry.triggerTs || null,
            overRangePct: entry.overRangePct === undefined ? null : entry.overRangePct,
            plan: null,
            timeMachine: null,
            sizing: null,
            risk: null,
        };
        if (entry.status !== "triggered") return report;
        const plan = exitPlan(entry.side, entry.entry, entry.range, now, cfg);
        if (!plan) return report;
        report.plan = {
            stop: round(plan.stop),
            target: round(plan.target),
            riskPerUnit: round(plan.riskPerUnit),
            rewardRisk: plan.rewardRisk,
            flatByTs: plan.flatByTs,
        };
        report.timeMachine = timeMachine(bars, plan, entry.triggerTs, now, cfg);
        const sizing = sizePosition(plan, account, cfg);
        report.sizing = sizing;
        report.risk = riskCheck(plan, sizing, state, account.equity, now, cfg);
        report._plan = plan; // not sent to the server
        return report;
    }

    // Scanner: which coins have already closed a 5-minute bar outside today's opening range.
    function scanRows(rows, now, cfgIn) {
        const out = [];
        rows.forEach((r) => {
            const e = checkEntry(r.bars, now, cfgIn);
            if (e.status === "triggered") {
                out.push({ symbol: r.symbol, side: e.side, overRangePct: e.overRangePct, volumeUsd: r.volumeUsd || null });
            }
        });
        return out.sort((a, b) => b.overRangePct - a.overRangePct);
    }

    /* -----------------------------
       Paper-account action: open_daytrade (preview + apply). Registered into cwAiTrades so it goes
       through the same Confirm card, the same re-validation and the same persistence.
       action: { type, symbol, side, market?, leverage?, entry, stop, target }
       The sizing is RECOMPUTED here from the visitor's real account at confirm time; the numbers
       the AI saw are only a proposal.
    ----------------------------- */
    const fmtUsd = (n) => `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const fmtPrice = (n) => (n < 1 ? n.toFixed(6) : n.toLocaleString("en-US", { maximumFractionDigits: 2 }));

    function equityOf(state, quotes, ai) {
        const ctx = ai.buildTradesContext(state, quotes);
        return ctx.account.equity;
    }

    function buildOrder(state, action, quotes, ai, now, cfgIn) {
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const q = quotes[action.symbol];
        if (!q || !q.price) return { ok: false, error: "Live price unavailable right now — try again in a moment." };
        if (!(action.side === "long" || action.side === "short")) return { ok: false, error: "Unknown side." };
        const long = isLong(action.side);
        const live = q.price;
        const risk = Math.abs(action.entry - action.stop);
        if (!(risk > 0) || (long ? action.stop >= action.entry : action.stop <= action.entry)) {
            return { ok: false, error: "The stop must sit on the losing side of the entry." };
        }
        if (long ? live <= action.stop : live >= action.stop) return { ok: false, error: "Price is already through the stop. This setup is dead." };
        if (long ? live >= action.target : live <= action.target) return { ok: false, error: "Price is already at the target. The move has happened." };
        if (Math.abs(live - action.entry) > cfg.maxSlipOfRisk * risk) {
            return { ok: false, error: "Price has moved too far from the trigger since the plan was made. Ask for a fresh scan." };
        }
        const market = action.market === "futures" || !long ? "futures" : "spot";
        const equity = equityOf(state, quotes, ai);
        // size at the live fill price, with the plan's stop and target kept as planned
        const ref = { side: action.side, entry: live, stop: action.stop, target: action.target, riskPerUnit: Math.abs(live - action.stop), rewardRisk: Math.abs(action.target - action.entry) / risk, flatByTs: flatByTs(now, cfg) };
        const sizing = sizePosition(ref, { equity, cash: state.cash || 0 }, cfg, { market, leverage: action.leverage });
        const risk2 = riskCheck(ref, sizing, state, equity, now, cfg);
        return { ok: true, plan: ref, sizing, risk: risk2, market, equity };
    }

    function previewDayTrade(state, action, quotes, ai, now) {
        const o = buildOrder(state, action, quotes, ai, now || Date.now());
        if (!o.ok) return o;
        const s = o.sizing;
        if (!o.risk.pass) {
            const failed = o.risk.checks.filter((c) => !c.ok).map((c) => `${c.name} (${c.detail})`).join("; ");
            return { ok: false, error: `Risk check blocked this trade: ${failed}.` };
        }
        const where = s.market === "futures" ? `${s.leverage}x ${action.side.toUpperCase()} futures` : "spot buy";
        return {
            ok: true,
            title: `Paper day trade: ${where} ${action.symbol}`,
            detail:
                `${s.qty} ${action.symbol} (${fmtUsd(s.notionalUsd)} notional${s.market === "futures" ? `, ${fmtUsd(s.marginUsd)} margin` : ""}) at about ${fmtPrice(o.plan.entry)}. ` +
                `Stop ${fmtPrice(action.stop)} = about ${fmtUsd(-s.lossAtStopUsd)} (fees included); target ${fmtPrice(action.target)} = about ${fmtUsd(s.gainAtTargetUsd)}. ` +
                `Close it before 23:55 UTC. All risk checks passed. Practice money only.`,
        };
    }

    function applyDayTrade(state, action, quotes, ai, now) {
        now = now || Date.now();
        const o = buildOrder(state, action, quotes, ai, now);
        if (!o.ok) return { ok: false, error: o.error };
        if (!o.risk.pass) return { ok: false, error: "Risk check blocked this trade." };
        const s = o.sizing;
        const q = quotes[action.symbol];
        const bid = q.bid || q.price, ask = q.ask || q.price;
        const long = isLong(action.side);
        const fill = ai._math.estimateFillPrice(long ? "buy" : "sell", q.price, bid, ask, s.notionalUsd);
        const id = `${now}_${Math.random().toString(36).slice(2, 7)}`;
        const notional = s.qty * fill;
        const fee = notional * FEE_RATE;
        if (s.market === "spot") {
            const cost = notional + fee;
            if (cost > (state.cash || 0) + 1e-9) return { ok: false, error: "Not enough cash." };
            state.cash = (state.cash || 0) - cost;
            const h = state.holdings.find((x) => x.symbol === action.symbol);
            if (h) {
                const newQty = h.qty + s.qty;
                h.avgCost = (h.qty * h.avgCost + cost) / newQty;
                h.qty = newQty;
                h.tpPrice = action.target;
                h.slPrice = action.stop;
            } else {
                state.holdings.push({ symbol: action.symbol, qty: s.qty, avgCost: cost / s.qty, tpPrice: action.target, slPrice: action.stop });
            }
            state.trades.unshift({ id, ts: now, symbol: action.symbol, side: "buy", type: "market", qty: s.qty, price: fill, value: notional, fee, realizedPnl: null, tag: "ai-daytrade" });
            return { ok: true, message: `Bought ${s.qty} ${action.symbol} with stop and target attached.`, changed: ["cash", "holdings", "trades"] };
        }
        const margin = notional / s.leverage;
        if (margin + fee > (state.cash || 0) + 1e-9) return { ok: false, error: "Not enough free cash for the margin." };
        const liq = computeLiqPrice(action.side, fill, s.leverage);
        if (long ? action.stop <= liq : action.stop >= liq) return { ok: false, error: "The stop would sit past the liquidation price." };
        state.cash = (state.cash || 0) - (margin + fee);
        state.futuresPositions.push({
            id, ts: now, symbol: action.symbol, side: action.side, entryPrice: fill, qty: s.qty, leverage: s.leverage,
            margin, notional, liqPrice: liq, tpPrice: action.target, slPrice: action.stop,
            fundingPaid: 0, lastFundingTs: now, trailPct: null, trailRef: null, tag: "ai-daytrade",
        });
        state.trades.unshift({ id: `${id}_open`, ts: now, symbol: action.symbol, side: action.side, type: "open", qty: s.qty, price: fill, value: notional, fee, realizedPnl: null, leverage: s.leverage, tag: "ai-daytrade" });
        return { ok: true, message: `Opened ${s.leverage}x ${action.side.toUpperCase()} ${action.symbol} with stop and target attached.`, changed: ["cash", "futuresPositions", "trades"] };
    }

    function register() {
        if (root.cwAiTrades && typeof root.cwAiTrades.registerAction === "function") {
            root.cwAiTrades.registerAction("open_daytrade", {
                label: "Open paper day trade",
                neededSymbols: (action) => [action.symbol],
                preview: (state, action, quotes, now) => previewDayTrade(state, action, quotes, root.cwAiTrades, now),
                apply: (state, action, quotes, now) => applyDayTrade(state, action, quotes, root.cwAiTrades, now),
            });
        }
    }

    /* -----------------------------
       Live data (browser only): Binance public klines + 24h tickers. No key needed.
    ----------------------------- */
    const SKIP = /^(USDC|FDUSD|TUSD|USDP|DAI|BUSD|EUR|AEUR|WBTC|USDE|PAXG|XUSD)$|UP$|DOWN$|BULL$|BEAR$/;

    async function getJson(url, ms) {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), (ms || 9000) + 5000); // room for the backup address
        try {
            const res = await (window.cwBinanceFetch ? window.cwBinanceFetch(url, ms, ctrl.signal) : fetch(url, { signal: ctrl.signal }));
            return res.ok ? await res.json() : null;
        } catch (e) {
            return null;
        } finally {
            clearTimeout(t);
        }
    }

    async function fetchBars(symbol, limit) {
        const rows = await getJson(`https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}USDT&interval=5m&limit=${limit || 1000}`);
        if (!Array.isArray(rows)) return [];
        return rows.map((k) => ({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5] }));
    }

    // Binance caps one request at 1000 bars (about 3.5 days). The Time Machine wants ~59 sessions,
    // so it pages backwards: 17,000 bars = 17 requests, only for the one coin being planned.
    async function fetchHistory(symbol, sessions) {
        const want = (sessions + 1) * 288;
        let all = [];
        let end = Date.now();
        while (all.length < want) {
            const rows = await getJson(`https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}USDT&interval=5m&limit=1000&endTime=${end}`, 12000);
            if (!Array.isArray(rows) || !rows.length) break;
            const bars = rows.map((k) => ({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5] }));
            all = bars.concat(all);
            end = bars[0].t - 1;
            if (rows.length < 1000) break;
        }
        const seen = new Set();
        return all.filter((b) => (seen.has(b.t) ? false : (seen.add(b.t), true)));
    }

    async function topUniverse(n) {
        const rows = await getJson("https://api.binance.com/api/v3/ticker/24hr");
        if (!Array.isArray(rows)) return [];
        return rows
            .filter((r) => r.symbol.endsWith("USDT") && !SKIP.test(r.symbol.replace(/USDT$/, "")))
            .map((r) => ({ symbol: r.symbol.replace(/USDT$/, ""), volumeUsd: parseFloat(r.quoteVolume) || 0 }))
            .filter((r) => /^[A-Z0-9]{1,15}$/.test(r.symbol))
            .sort((a, b) => b.volumeUsd - a.volumeUsd)
            .slice(0, n || 30);
    }

    async function scanLive(n, now) {
        const uni = await topUniverse(n || 30);
        const rows = await Promise.all(
            uni.map(async (u) => ({ symbol: u.symbol, volumeUsd: u.volumeUsd, bars: await fetchBars(u.symbol, 120) }))
        );
        return { scanned: uni.length, setups: scanRows(rows, now || Date.now()).slice(0, 8) };
    }

    // Everything the AI is given for a day-trade question. Built in the browser from live public
    // data; the server only sanitises it. `ai` is cwAiTrades (account state + quotes).
    async function buildContext(symbol, ai, cfgIn) {
        const now = Date.now();
        const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
        const state = ai.readState(localStorage);
        const quotes = await ai.fetchQuotes(Array.from(new Set(ai.neededSymbols(state).concat([symbol]))));
        const ctx = ai.buildTradesContext(state, quotes, now);
        const account = { equity: ctx.account.equity || state.cash || 0, cash: state.cash || 0 };
        const [scan, bars] = await Promise.all([scanLive(30, now), fetchHistory(symbol, cfg.lookbackSessions)]);
        const rep = analyze(symbol, bars, state, account, now, cfg);
        delete rep._plan;
        const stats = dayStats(state, now);
        return {
            asOfTs: now,
            sessionNote: "Crypto trades 24/7, so the session is the UTC day. Opening range = first 15 minutes after 00:00 UTC; flat by 23:55 UTC.",
            limits: {
                maxLossPct: cfg.maxLossPct,
                dailyLossLimitPct: cfg.dailyLossLimitPct,
                maxTradesPerDay: cfg.maxTradesPerDay,
                positionCapPct: cfg.positionCapPct,
                maxLeverage: MAX_AI_LEVERAGE,
            },
            today: { tradesOpened: stats.opened, realizedPnlUsd: round(stats.realized, 2) },
            scan: { universe: scan.scanned, setups: scan.setups },
            selected: rep,
        };
    }

    register();

    root.cwDayTrader = {
        DEFAULTS,
        MAX_AI_LEVERAGE,
        sessionStart,
        openingRange,
        checkEntry,
        exitPlan,
        timeMachine,
        sizePosition,
        riskCheck,
        analyze,
        backtest,
        fetchHistory,
        scanRows,
        computeLiqPrice,
        dayStats,
        register,
        buildContext,
        scanLive,
        _previewDayTrade: previewDayTrade,
        _applyDayTrade: applyDayTrade,
    };
})(typeof window !== "undefined" ? window : globalThis);