/*
 * CryptoBolt exchange feeds: read-only, public, no-key market data from several venues.
 *
 *  - fetchVenuePrices(base)  -> spot prices for one coin from Binance, Coinbase, Kraken, Bybit, OKX
 *                               and Hyperliquid (perp mid), all in parallel, each with its own timeout.
 *  - fetchCandles(sym, interval, limit) -> OHLC candles with a fallback chain so the page still works
 *                               where Binance is restricted: Binance -> Binance public data mirror ->
 *                               Bybit -> OKX.
 *  - summarize(rows)         -> spread / best / worst across venues (pure, unit-tested).
 *
 * Everything here is an unauthenticated public endpoint. No keys, no accounts, no trading.
 * Works in the browser (window.CBFeeds) and in Node (module.exports) so the maths can be tested.
 */
(function (root) {
    'use strict';

    var TIMEOUT_MS = 6000;

    function withTimeout(url, opts) {
        opts = opts || {};
        var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = ctl ? setTimeout(function () { ctl.abort(); }, TIMEOUT_MS) : null;
        if (ctl) opts.signal = ctl.signal;
        return fetch(url, opts).then(function (r) {
            if (timer) clearTimeout(timer);
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }, function (e) { if (timer) clearTimeout(timer); throw e; });
    }

    function num(x) { var v = parseFloat(x); return isFinite(v) && v > 0 ? v : null; }

    // Venue price readers. Each resolves to a positive number or rejects.
    var VENUES = [
        { id: 'binance', name: 'Binance', get: function (b) {
            return withTimeout('https://api.binance.com/api/v3/ticker/price?symbol=' + b + 'USDT')
                .catch(function () { return withTimeout('https://data-api.binance.vision/api/v3/ticker/price?symbol=' + b + 'USDT'); })
                .then(function (d) { return num(d && d.price); }); } },
        { id: 'coinbase', name: 'Coinbase', get: function (b) {
            return withTimeout('https://api.coinbase.com/v2/prices/' + b + '-USD/spot').then(function (d) { return num(d && d.data && d.data.amount); }); } },
        { id: 'kraken', name: 'Kraken', get: function (b) {
            var k = b === 'BTC' ? 'XBT' : b;
            return withTimeout('https://api.kraken.com/0/public/Ticker?pair=' + k + 'USD').then(function (d) {
                var res = d && d.result; if (!res) return null; var key = Object.keys(res)[0];
                return key ? num(res[key].c && res[key].c[0]) : null; }); } },
        { id: 'bybit', name: 'Bybit', get: function (b) {
            return withTimeout('https://api.bybit.com/v5/market/tickers?category=spot&symbol=' + b + 'USDT').then(function (d) {
                var l = d && d.result && d.result.list; return l && l[0] ? num(l[0].lastPrice) : null; }); } },
        { id: 'okx', name: 'OKX', get: function (b) {
            return withTimeout('https://www.okx.com/api/v5/market/ticker?instId=' + b + '-USDT').then(function (d) {
                return d && d.data && d.data[0] ? num(d.data[0].last) : null; }); } },
        { id: 'hyperliquid', name: 'Hyperliquid (perp)', get: function (b) {
            return withTimeout('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'allMids' }) })
                .then(function (d) { return d ? num(d[b]) : null; }); } }
    ];

    // Resolves to [{id,name,price|null}] in venue order. A venue that does not list the coin, is down
    // or is blocked in the visitor's region simply comes back with price:null.
    function fetchVenuePrices(base, skipIds) {
        base = String(base || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (!base) return Promise.resolve([]);
        skipIds = skipIds || [];
        return Promise.all(VENUES.filter(function (v) { return skipIds.indexOf(v.id) < 0; }).map(function (v) {
            return v.get(base).then(function (p) { return { id: v.id, name: v.name, price: p }; },
                function () { return { id: v.id, name: v.name, price: null }; });
        }));
    }

    // Pure: spread across the venues that answered. Reference = median, so one odd venue does not skew it.
    function summarize(rows) {
        var live = (rows || []).filter(function (r) { return r && r.price > 0; });
        if (live.length < 2) return { count: live.length, ok: false, rows: live };
        var sorted = live.slice().sort(function (a, b) { return a.price - b.price; });
        var mid = Math.floor(sorted.length / 2);
        var median = sorted.length % 2 ? sorted[mid].price : (sorted[mid - 1].price + sorted[mid].price) / 2;
        var lo = sorted[0], hi = sorted[sorted.length - 1];
        var withDelta = live.map(function (r) { return { id: r.id, name: r.name, price: r.price, deltaPct: (r.price - median) / median * 100 }; });
        return { count: live.length, ok: true, median: median, low: lo, high: hi, spreadPct: (hi.price - lo.price) / median * 100, rows: withDelta };
    }

    // Candles: returns {t,o,h,l,c} arrays (oldest first) of up to `limit` bars.
    var BYBIT_IV = { '1m': '1', '3m': '3', '5m': '5', '15m': '15', '30m': '30', '1h': '60', '2h': '120', '4h': '240', '6h': '360', '12h': '720', '1d': 'D', '1w': 'W' };
    var OKX_IV = { '1m': '1m', '3m': '3m', '5m': '5m', '15m': '15m', '30m': '30m', '1h': '1H', '2h': '2H', '4h': '4H', '6h': '6H', '12h': '12H', '1d': '1D', '1w': '1W' };

    function pack(rows, qvIndex) { // rows: [[t,o,h,l,c,...], ...] oldest first; qvIndex = column holding quote-currency volume
        var cs = { t: [], o: [], h: [], l: [], c: [], v: [] };
        rows.forEach(function (r) { cs.t.push(+r[0]); cs.o.push(+r[1]); cs.h.push(+r[2]); cs.l.push(+r[3]); cs.c.push(+r[4]); cs.v.push(qvIndex ? (+r[qvIndex] || 0) : 0); });
        return cs;
    }

    function fetchCandles(symbolUsdt, interval, limit) {
        var sym = String(symbolUsdt || 'BTCUSDT').toUpperCase(), lim = Math.min(Math.max(limit || 200, 20), 1000);
        var inst = sym.replace(/USDT$/, '') + '-USDT';
        var chain = [
            function () { return withTimeout('https://api.binance.com/api/v3/klines?symbol=' + sym + '&interval=' + interval + '&limit=' + lim).then(function (d) { return { source: 'Binance', cs: pack(d, 7) }; }); },
            function () { return withTimeout('https://data-api.binance.vision/api/v3/klines?symbol=' + sym + '&interval=' + interval + '&limit=' + lim).then(function (d) { return { source: 'Binance (public mirror)', cs: pack(d, 7) }; }); },
            function () {
                if (!BYBIT_IV[interval]) return Promise.reject(new Error('interval'));
                return withTimeout('https://api.bybit.com/v5/market/kline?category=spot&symbol=' + sym + '&interval=' + BYBIT_IV[interval] + '&limit=' + lim).then(function (d) {
                    var l = d && d.result && d.result.list; if (!l || !l.length) throw new Error('empty');
                    return { source: 'Bybit', cs: pack(l.slice().reverse(), 6) }; }); },
            function () {
                if (!OKX_IV[interval]) return Promise.reject(new Error('interval'));
                return withTimeout('https://www.okx.com/api/v5/market/candles?instId=' + inst + '&bar=' + OKX_IV[interval] + '&limit=' + Math.min(lim, 300)).then(function (d) {
                    var l = d && d.data; if (!l || !l.length) throw new Error('empty');
                    return { source: 'OKX', cs: pack(l.slice().reverse(), 7) }; }); }
        ];
        var i = 0;
        function next(lastErr) {
            if (i >= chain.length) return Promise.reject(lastErr || new Error('No exchange reachable'));
            return chain[i++]().catch(next);
        }
        return next();
    }

    var api = { VENUES: VENUES, fetchVenuePrices: fetchVenuePrices, summarize: summarize, fetchCandles: fetchCandles };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.CBFeeds = api;
})(typeof window !== 'undefined' ? window : this);