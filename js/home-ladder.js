/* Home page: the liquidation ladder.
   Shows, for a position opened at the live price, where isolated margin is liquidated at
   2x to 100x, and marks the rows whose distance is smaller than the coin's last-24h range.
   Formula (same as /liquidation-price-calculator, 0.5% maintenance margin):
     long  = entry * (1 - 1/L + mmr)        short = entry * (1 + 1/L - mmr)
   Data: Binance public 24h ticker over REST, then the miniTicker WebSocket for live updates.
   If Binance cannot be reached the ladder stays on an example price and says so. */
(function () {
    'use strict';
    var root = document.getElementById('hp-ladder');
    if (!root) return;

    var MMR = 0.005;
    var LEVS = [2, 5, 10, 25, 50, 100];
    var EXAMPLE = { BTCUSDT: 90000, ETHUSDT: 3000, SOLUSDT: 150 };
    var REST = ['https://data-api.binance.vision/api/v3/ticker/24hr?symbol=', 'https://api.binance.com/api/v3/ticker/24hr?symbol='];
    var WS = 'wss://stream.binance.com:9443/ws/';

    var $ = function (id) { return document.getElementById(id); };
    var priceEl = $('hp-price'), chgEl = $('hp-chg'), statusEl = $('hp-status'), pairEl = $('hp-pair'), rangeEl = $('hp-range');
    var rows = Array.prototype.slice.call(root.querySelectorAll('#hp-rows tr'));
    var custom = document.getElementById('hp-custom');
    var levInput = document.getElementById('hp-lev');
    var allRows = custom ? rows.concat([custom]) : rows;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var state = { sym: 'BTCUSDT', side: 'long', price: EXAMPLE.BTCUSDT, high: null, low: null, open: null, live: false };
    var sock = null, pending = null, lastPaint = 0, visible = true, onScreen = true, token = 0;

    function decimals(p) { return p >= 1000 ? 2 : p >= 10 ? 3 : 4; }
    function fmt(n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }

    function paint(prev) {
        var p = state.price, d = decimals(p), long = state.side === 'long';
        priceEl.textContent = fmt(p, d);
        if (prev && prev !== p && !reduce) {
            priceEl.classList.remove('is-up', 'is-down');
            void priceEl.offsetWidth;
            priceEl.classList.add(p > prev ? 'is-up' : 'is-down');
        }
        if (state.open) {
            var pct = (p / state.open - 1) * 100;
            chgEl.textContent = (pct >= 0 ? '+' : '−') + Math.abs(pct).toFixed(2) + '% in 24h';
            chgEl.className = 'hp-chg ' + (pct >= 0 ? 'is-pos' : 'is-neg');
        } else {
            chgEl.textContent = '';
        }
        // the 24h range as a share of price: the size of an ordinary day
        var dayMove = state.high && state.low ? (state.high - state.low) / p : null;
        var anyInside = false;
        if (custom) {
            var cl = Math.max(1, Math.min(125, parseFloat(levInput.value) || 1));
            custom.setAttribute('data-lev', String(cl));
        }
        allRows.forEach(function (tr) {
            var L = +tr.getAttribute('data-lev');
            var dist = 1 / L - MMR;
            var liq = long ? p * (1 - dist) : p * (1 + dist);
            tr.querySelector('.hp-liq').textContent = fmt(liq, d);
            tr.querySelector('.hp-dist').textContent = (long ? '−' : '+') + (dist * 100).toFixed(2) + '%';
            tr.querySelector('.hp-bar i').style.setProperty('--w', Math.max(1, Math.min(100, dist / 0.495 * 100)).toFixed(1) + '%');
            var inside = dayMove !== null && dist < dayMove;
            tr.classList.toggle('is-inside', inside);
            if (inside && tr !== custom) anyInside = true;
            if (L <= 1 && long) { tr.querySelector('.hp-liq').textContent = 'none'; tr.querySelector('.hp-dist').textContent = 'no liquidation'; }
        });
        if (dayMove === null) {
            rangeEl.textContent = 'Every row assumes a position opened at the price above. More leverage leaves your margin a smaller move to absorb.';
        } else if (anyInside) {
            rangeEl.textContent = 'In the last 24 hours ' + pairEl.textContent.split('/')[0] + ' moved ' + (dayMove * 100).toFixed(1) +
                '% from low to high. Rows in red would not have survived a day like that.';
        } else {
            rangeEl.textContent = 'In the last 24 hours ' + pairEl.textContent.split('/')[0] + ' moved ' + (dayMove * 100).toFixed(1) +
                '% from low to high, a quiet day. Every row here would have survived it.';
        }
        root.setAttribute('data-state', state.live ? 'live' : 'example');
    }

    function setStatus(text) { statusEl.textContent = text; }

    function stopSocket() {
        if (sock) { try { sock.onclose = null; sock.close(); } catch (e) { /* closed */ } sock = null; }
    }

    function openSocket() {
        stopSocket();
        if (!visible || !onScreen || !state.live || !('WebSocket' in window)) return;
        var my = token;
        try { sock = new WebSocket(WS + state.sym.toLowerCase() + '@miniTicker'); } catch (e) { return; }
        sock.onmessage = function (ev) {
            if (my !== token) return;
            var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
            if (!m || !m.c) return;
            pending = m;
            var now = Date.now();
            if (now - lastPaint < 900) return; // at most about one repaint a second
            lastPaint = now;
            var prev = state.price;
            state.price = +pending.c; state.high = +pending.h; state.low = +pending.l; state.open = +pending.o;
            pending = null;
            paint(prev);
            setStatus('Live from Binance');
        };
        sock.onclose = function () { if (my === token) setTimeout(function () { if (my === token) openSocket(); }, 5000); };
    }

    function fetchTicker(sym, i) {
        i = i || 0;
        if (i >= REST.length) return Promise.reject(new Error('unreachable'));
        return fetch(REST[i] + sym, { cache: 'no-store' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).catch(function () { return fetchTicker(sym, i + 1); });
    }

    function load(sym) {
        token++;
        var my = token;
        stopSocket();
        state.sym = sym;
        pairEl.textContent = sym.replace('USDT', '') + '/USDT';
        setStatus('Connecting to Binance');
        fetchTicker(sym).then(function (t) {
            if (my !== token) return;
            state.price = +t.lastPrice; state.high = +t.highPrice; state.low = +t.lowPrice; state.open = +t.openPrice;
            state.live = true;
            paint();
            setStatus('Live from Binance');
            openSocket();
        }).catch(function () {
            if (my !== token) return;
            state.price = EXAMPLE[sym]; state.high = state.low = state.open = null; state.live = false;
            paint();
            setStatus('Binance is not reachable, so this is an example price');
        });
    }

    function press(group, btn) {
        Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    }

    root.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || !root.contains(b)) return;
        if (b.hasAttribute('data-sym')) {
            if (b.getAttribute('data-sym') === state.sym) return;
            press(b.parentNode, b);
            load(b.getAttribute('data-sym'));
        } else if (b.hasAttribute('data-side')) {
            press(b.parentNode, b);
            state.side = b.getAttribute('data-side');
            root.classList.toggle('is-short', state.side === 'short');
            paint();
        }
    });

    if (levInput) {
        levInput.addEventListener('input', function () { paint(); });
        levInput.addEventListener('change', function () {
            var v = Math.max(1, Math.min(125, Math.round(parseFloat(levInput.value) || 1)));
            levInput.value = v;
            paint();
        });
    }

    document.addEventListener('visibilitychange', function () {
        visible = !document.hidden;
        if (visible) openSocket(); else stopSocket();
    });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            onScreen = entries[0].isIntersecting;
            if (onScreen) { if (!sock) openSocket(); } else stopSocket();
        }).observe(root);
    }

    paint();
    load(state.sym);
})();