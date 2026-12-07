/* =========================================================
   Day-trade lab on the Crypto Backtester page: the opening-range breakout used by the
   CryptoBolt AI paper day trader (js/ai-daytrader.js), run on up to 90 days of real
   Binance 5-minute candles with fees, slippage, a 1,000-run reshuffle and an
   in-sample / out-of-sample split. Everything runs in the browser.
   ========================================================= */
(function () {
    "use strict";
    var dt = window.cwDayTrader;
    var $ = function (id) { return document.getElementById(id); };
    if (!dt || !$("orb-run")) return;

    var DAY = 86400000;
    var cache = { symbol: "", sessions: 0, bars: null };
    var lastText = "";

    var pctS = function (x, d) { return x === null || x === undefined || !isFinite(x) ? "—" : (x >= 0 ? "+" : "") + x.toFixed(d === undefined ? 1 : d) + "%"; };
    var plain = function (x, d) { return x === null || x === undefined || !isFinite(x) ? "—" : x.toFixed(d === undefined ? 1 : d) + "%"; };
    var cls = function (x) { return x < 0 ? ' class="lc-neg"' : ""; };
    var dateS = function (ts) { var d = new Date(ts); return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + d.getUTCDate()).slice(-2); };
    var rS = function (x) { return x === null || x === undefined ? "—" : (x >= 0 ? "+" : "") + x.toFixed(2) + "R"; };

    function status(msg, bad) {
        var s = $("orb-status");
        s.textContent = msg;
        s.className = "lc-warning" + (bad ? "" : " bt-ok");
        s.style.display = msg ? "block" : "none";
    }

    function coin() {
        var custom = ($("orb-custom").value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/USDT$/, "");
        return custom || $("orb-coin").value;
    }

    function opts() {
        function num(id, d) { var v = parseFloat($(id).value); return isFinite(v) ? v : d; }
        return {
            sides: $("orb-sides").value,
            targetR: num("orb-target", 1),
            stop: $("orb-stop").value,
            feePct: Math.max(0, num("orb-fee", 0.1)),
            slipBps: Math.max(0, num("orb-slip", 2)),
            riskPct: Math.min(5, Math.max(0.1, num("orb-risk", 1)))
        };
    }

    async function load() {
        var symbol = coin();
        var sessions = parseInt($("orb-days").value, 10) || 60;
        if (cache.bars && cache.symbol === symbol && cache.sessions >= sessions) return cache.bars;
        status("Downloading " + sessions + " days of 5-minute " + symbol + " candles from Binance (about " + Math.ceil((sessions + 1) * 288 / 1000) + " requests)…");
        var bars = await dt.fetchHistory(symbol, sessions);
        if (!bars.length) throw new Error("Couldn't download candles for " + symbol + ". Check the ticker (for example BTC, ETH or SOL) and try again.");
        cache = { symbol: symbol, sessions: sessions, bars: bars };
        return bars;
    }

    function curve(res, o) {
        var W = 760, H = 260, pad = 36, n = res.dayList.length, i, x;
        if (n < 2) return "";
        var byDay = {};
        res.trades_.forEach(function (t) { byDay[t.day] = t; });
        var eq = [], e = 1;
        for (i = 0; i < n; i++) { var t = byDay[res.dayList[i]]; if (t) e = Math.max(0, e * (1 + t.ret)); eq.push(e); }
        var bh = res.buyHoldSeries, lo = Infinity, hi = -Infinity;
        for (i = 0; i < n; i++) { lo = Math.min(lo, eq[i], bh[i], 1); hi = Math.max(hi, eq[i], bh[i], 1); }
        hi = Math.max(hi, lo * 1.01);
        var X = function (j) { return pad + (W - pad - 8) * j / (n - 1); };
        var Y = function (v) { return H - 24 - (H - 40) * (v - lo) / (hi - lo); };
        var line = function (arr) { return arr.map(function (v, j) { return X(j).toFixed(1) + "," + Y(v).toFixed(1); }).join(" "); };
        var k = Math.floor(res.trades * 0.7), split = 0;
        if (k > 0 && k < res.trades_.length) { split = res.dayList.indexOf(res.trades_[k].day); }
        var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Opening-range day-trade equity curve compared with buy and hold" style="width:100%;height:auto;max-width:100%">';
        if (split > 0) {
            s += '<rect x="' + X(split).toFixed(1) + '" y="8" width="' + (X(n - 1) - X(split)).toFixed(1) + '" height="' + (H - 32) + '" fill="rgba(245,158,11,.10)"/>';
            s += '<text x="' + (X(split) + 6).toFixed(1) + '" y="22" fill="#F59E0B" font-size="11">out-of-sample (last 30% of trades)</text>';
        }
        s += '<line x1="' + pad + '" y1="' + Y(1).toFixed(1) + '" x2="' + (W - 8) + '" y2="' + Y(1).toFixed(1) + '" stroke="rgba(237,239,243,.25)" stroke-dasharray="4 4"/>';
        s += '<polyline fill="none" stroke="#8B93A3" stroke-width="1.5" points="' + line(bh) + '"/>';
        s += '<polyline fill="none" stroke="#22C58C" stroke-width="2" points="' + line(eq) + '"/>';
        s += '<text x="' + pad + '" y="' + (H - 6) + '" fill="#8B93A3" font-size="11">' + dateS(res.dayList[0]) + '</text><text x="' + (W - 8) + '" y="' + (H - 6) + '" fill="#8B93A3" font-size="11" text-anchor="end">' + dateS(res.dayList[n - 1]) + "</text>";
        s += '<text x="' + (W - 8) + '" y="' + (H - 22) + '" fill="#8B93A3" font-size="11" text-anchor="end">green = day-trade strategy (' + o.riskPct + '% risk per trade), grey = buy and hold</text></svg>';
        return s;
    }

    function stat(big, label, neg) { return '<div class="lc-stat"><b' + (neg ? ' class="lc-neg"' : "") + ">" + big + "</b><span>" + label + "</span></div>"; }

    function notes(res, o, symbol) {
        var out = [];
        if (res.trades < 30) out.push("Only " + res.trades + " trades. Under about 30 trades, a win rate or expectancy is mostly luck. Pick a longer history before drawing any conclusion.");
        if (res.expectancyR !== null && res.expectancyR <= 0) out.push("After fees and slippage the average trade lost " + Math.abs(res.expectancyR).toFixed(2) + "R. This setup did not have an edge on " + symbol + " over this period.");
        else if (res.expectancyR !== null) out.push("After fees and slippage the average trade made " + res.expectancyR.toFixed(2) + "R. That is a result on past candles, not a promise.");
        var a = res.inSample, b = res.outOfSample;
        if (a.trades >= 10 && b.trades >= 5) {
            if (a.expectancyR > 0 && b.expectancyR <= 0) out.push("It worked in the first 70% of trades but not the last 30%. That is the classic sign of a pattern that only fit the past.");
            else if (a.expectancyR > 0 && b.expectancyR > 0) out.push("Positive in both the first 70% and the last 30% of trades, which is a better sign, though not proof.");
            else if (a.expectancyR <= 0 && b.expectancyR <= 0) out.push("Negative in both parts of the history.");
        }
        if (res.buyHoldPct !== null && res.totalReturnPct < res.buyHoldPct) out.push("It earned less than simply holding " + symbol + " over the same days (" + pctS(res.buyHoldPct) + "), though a day trade is only in the market for part of each day and with a fraction of the account.");
        if (res.shuffled) out.push("Reshuffling the same trades 1,000 times gives a final result between " + pctS(res.shuffled.p5Pct) + " and " + pctS(res.shuffled.p95Pct) + " (5th to 95th percentile). The gap is order luck, not skill.");
        out.push("The longest losing streak was " + res.longestLosingStreak + " trades in a row. Ask yourself whether you would still follow the rule after that.");
        return out;
    }

    function render(res, o, symbol, days) {
        var o2 = res;
        var h = "";
        h += stat(pctS(res.totalReturnPct), "Return at " + o.riskPct + "% risk per trade", res.totalReturnPct < 0);
        h += stat(pctS(res.buyHoldPct), "Buy and hold, same days", res.buyHoldPct < 0);
        h += stat("-" + plain(res.maxDrawdownPct), "Max drawdown (buy and hold -" + plain(res.buyHoldMaxDrawdownPct) + ")", true);
        h += stat(rS(res.expectancyR), "Average trade after costs", res.expectancyR < 0);
        h += stat(String(res.trades), "Trades on " + res.days + " days · fired " + plain(res.firedPct, 0), false);
        h += stat(plain(res.winRatePct, 0), "Win rate · target " + plain(res.targetPct, 0) + ", stop " + plain(res.stopPct, 0) + ", flat " + plain(res.flatPct, 0), false);
        $("orb-stats").innerHTML = h;
        $("orb-chart").innerHTML = curve(res, o);

        var split = '<div class="lc-tbl-wrap"><table><thead><tr><th>Part</th><th>Trades</th><th>Average trade</th><th>Return</th></tr></thead><tbody>' +
            "<tr><td>First 70% of trades (in-sample)</td><td>" + res.inSample.trades + "</td><td" + cls(res.inSample.expectancyR) + ">" + rS(res.inSample.expectancyR) + "</td><td" + cls(res.inSample.returnPct) + ">" + pctS(res.inSample.returnPct) + "</td></tr>" +
            "<tr><td>Last 30% of trades (out-of-sample)</td><td>" + res.outOfSample.trades + "</td><td" + cls(res.outOfSample.expectancyR) + ">" + rS(res.outOfSample.expectancyR) + "</td><td" + cls(res.outOfSample.returnPct) + ">" + pctS(res.outOfSample.returnPct) + "</td></tr>" +
            (res.shuffled ? "<tr><td>1,000 reshuffles (5th / median / 95th)</td><td>" + res.trades + "</td><td>median worst drawdown " + plain(res.shuffled.medianMaxDrawdownPct) + "</td><td>" + pctS(res.shuffled.p5Pct) + " / " + pctS(res.shuffled.medianPct) + " / " + pctS(res.shuffled.p95Pct) + "</td></tr>" : "") +
            "</tbody></table></div>";
        $("orb-split").innerHTML = split;

        $("orb-notes").innerHTML = notes(res, o, symbol).map(function (x) { return "<li>" + x.replace(/[<>&]/g, "") + "</li>"; }).join("");

        var rows = res.trades_.slice(-12).reverse().map(function (t) {
            return "<tr><td>" + dateS(t.day) + "</td><td>" + (t.side === "long" ? "Long" : "Short") + "</td><td>" + t.entry.toLocaleString("en-US", { maximumFractionDigits: 4 }) + "</td><td>" + t.result + "</td><td" + cls(t.netR) + ">" + rS(t.netR) + "</td></tr>";
        }).join("");
        $("orb-trades").innerHTML = '<div class="lc-tbl-wrap"><table><thead><tr><th>Day (UTC)</th><th>Side</th><th>Entry</th><th>Exit</th><th>Result after costs</th></tr></thead><tbody>' + rows + "</tbody></table></div><p class=\"lc-note\">Showing the last " + Math.min(12, res.trades) + " of " + res.trades + " trades.</p>";

        lastText = "Opening-range day trade on " + symbol + ", " + res.days + " UTC days of real Binance 5-minute candles, " + o.targetR + "R target, " + o.riskPct + "% risk per trade, fees and slippage included: " +
            res.trades + " trades, " + plain(res.winRatePct, 0) + " win rate, average " + rS(res.expectancyR) + " per trade, " + pctS(res.totalReturnPct) + " return vs " + pctS(res.buyHoldPct) + " buy and hold. Tested on CryptoBolt: https://cryptobolt.org/crypto-backtester";
        $("orb-results").classList.remove("hidden");
    }

    async function run() {
        var btn = $("orb-run");
        btn.disabled = true;
        try {
            var symbol = coin();
            var bars = await load();
            status("Running the opening-range rule on every day…");
            await new Promise(function (r) { setTimeout(r, 20); });
            var o = opts();
            var sessions = parseInt($("orb-days").value, 10) || 60;
            var from = Math.floor(Date.now() / DAY) * DAY - sessions * DAY;
            var res = dt.backtest(bars.filter(function (b) { return b.t >= from; }), o);
            if (!res.trades) { status("No breakout trades fired in this period for " + symbol + ". Try a longer history or both sides.", true); return; }
            render(res, o, symbol, sessions);
            status("Done. Remember: this is a replay of past candles with assumed costs, not a forecast.");
        } catch (e) {
            status(e && e.message ? e.message : "Something went wrong. Please try again.", true);
        } finally {
            btn.disabled = false;
        }
    }

    // Tries a few targets and stops on the same candles. Picking the winner of a table like this is
    // exactly how a backtest gets overfitted, and the page says so next to the results.
    async function compare() {
        var btn = $("orb-compare");
        btn.disabled = true;
        try {
            var symbol = coin();
            var bars = await load();
            var o = opts();
            var sessions = parseInt($("orb-days").value, 10) || 60;
            var from = Math.floor(Date.now() / DAY) * DAY - sessions * DAY;
            var slice = bars.filter(function (b) { return b.t >= from; });
            var rows = "";
            [1, 1.5, 2].forEach(function (tr) {
                ["or-mid", "or-edge"].forEach(function (st) {
                    var r = dt.backtest(slice, Object.assign({}, o, { targetR: tr, stop: st, shuffles: 0 }));
                    rows += "<tr><td>" + tr + "R target · stop at " + (st === "or-mid" ? "range midpoint" : "far side of range") + "</td><td>" + r.trades + "</td><td>" + plain(r.winRatePct, 0) + "</td><td" + cls(r.expectancyR) + ">" + rS(r.expectancyR) + "</td><td" + cls(r.totalReturnPct) + ">" + pctS(r.totalReturnPct) + "</td><td" + cls(r.outOfSample.expectancyR) + ">" + rS(r.outOfSample.expectancyR) + "</td></tr>";
                });
            });
            $("orb-compare-out").innerHTML = '<div class="lc-tbl-wrap"><table><thead><tr><th>Setting</th><th>Trades</th><th>Win rate</th><th>Average trade</th><th>Return</th><th>Out-of-sample average</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="lc-note">Six settings tested on the same candles. If you now pick the best row, you have tuned the strategy to this history, so the real test is the out-of-sample column and then paper trading. A setting that only wins in one column is probably noise.</p>';
            $("orb-compare-out").classList.remove("hidden");
        } catch (e) {
            status(e && e.message ? e.message : "Something went wrong. Please try again.", true);
        } finally {
            btn.disabled = false;
        }
    }

    $("orb-run").addEventListener("click", run);
    $("orb-compare").addEventListener("click", compare);
    var copy = $("orb-copy");
    if (copy) copy.addEventListener("click", function () {
        if (!lastText) return;
        var done = function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy this result to share"; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastText).then(done, function () { window.prompt("Copy this result:", lastText); });
        else window.prompt("Copy this result:", lastText);
    });
    [].forEach.call(document.querySelectorAll("[data-orb-preset]"), function (b) {
        b.addEventListener("click", function () {
            var p = b.getAttribute("data-orb-preset").split(",");
            $("orb-coin").value = p[0]; $("orb-custom").value = ""; $("orb-days").value = p[1]; $("orb-sides").value = p[2]; $("orb-target").value = p[3];
            run();
        });
    });
})();