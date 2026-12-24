// ---------- Binance spot data with an automatic backup address ----------
// api.binance.com is blocked in some countries and on some networks. Binance also publishes the same
// spot market data on data-api.binance.vision, so a visitor who cannot reach the first gets the second.
// Once the main address has failed, the rest of the visit goes straight to the backup (no repeated waiting).
// Futures (fapi.binance.com) have no public backup and are passed through unchanged.
(function (root) {
    'use strict';
    var MAIN = 'https://api.binance.com', MIRROR = 'https://data-api.binance.vision';
    var WS_MAIN = 'wss://stream.binance.com:9443/ws/', WS_MIRROR = 'wss://data-stream.binance.vision/ws/';
    var KEY = 'cw_binance_mirror', FIRST_TRY_MS = 4500;
    var mirrorFirst = false, wsMirror = null; // wsMirror: null = follow the REST result
    try { mirrorFirst = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked */ }

    function remember(v) {
        mirrorFirst = v;
        try { if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) { /* storage blocked */ }
    }

    async function timed(url, ms, outer) {
        var ctrl = new AbortController(), stop = function () { ctrl.abort(); };
        var t = setTimeout(stop, ms);
        if (outer) { if (outer.aborted) stop(); else outer.addEventListener('abort', stop, { once: true }); }
        try { return await fetch(url, { signal: ctrl.signal }); } finally { clearTimeout(t); }
    }

    // 400 (unknown symbol) and 429 (slow down) are real answers, not a blocked address.
    var refused = function (res) { return res.status === 403 || res.status === 451 || res.status >= 500; };

    async function binanceFetch(url, ms, signal) {
        ms = ms || 9000;
        if (String(url).indexOf(MAIN + '/api/') !== 0) return timed(url, ms, signal);
        var path = url.slice(MAIN.length), startedOnMirror = mirrorFirst;
        var first = startedOnMirror ? MIRROR : MAIN, second = startedOnMirror ? MAIN : MIRROR, answer = null, error = null;
        try {
            answer = await timed(first + path, Math.min(ms, FIRST_TRY_MS), signal);
            if (!refused(answer)) return answer;
        } catch (e) {
            error = e;
            if (signal && signal.aborted) throw e;
        }
        try {
            var backup = await timed(second + path, ms, signal);
            if (!refused(backup)) { remember(!startedOnMirror); return backup; }
            return answer || backup;
        } catch (e2) {
            if (answer) return answer;
            throw error || e2;
        }
    }

    // Opens a spot stream. If a connection never opens, the next attempt uses the other address.
    function spotSocket(stream) {
        var useMirror = wsMirror === null ? mirrorFirst : wsMirror, opened = false, ws;
        try { ws = new WebSocket((useMirror ? WS_MIRROR : WS_MAIN) + stream); }
        catch (e) { wsMirror = !useMirror; throw e; }
        ws.addEventListener('open', function () { opened = true; wsMirror = useMirror; });
        ws.addEventListener('close', function (ev) { if (!opened && ev.code === 1006) wsMirror = !useMirror; });
        return ws;
    }

    root.cwBinanceFetch = binanceFetch;
    root.cwSpotSocket = spotSocket;
})(typeof window !== 'undefined' ? window : globalThis);