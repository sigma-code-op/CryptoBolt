/*
 * Landing page: interactive "Live AI read" card.
 *
 * Replaces the static BTC/USDT screenshot-style card. Pick BTC, ETH or SOL and the card:
 *   1. pulls live candles (Binance, with Bybit/OKX fallbacks, see js/exchange-feeds.js) and computes the
 *      MEASURED numbers in the browser: price, 24h change, RSI(14), EMA20 vs EMA50 trend, ATR %.
 *      It also shows the Fear & Greed index and, where reachable, the perp funding rate.
 *   2. shows a plain rule-based read of those numbers, instantly, no key and no account.
 *   3. on click, asks the real two-pass AI pipeline (POST /api/ai-insight, CryptoBolt's shared free key)
 *      for an interpretation, and shows it clearly labelled as AI interpretation, separate from the
 *      measured data. If the shared key is off or used up, it says so and links to the full AI page.
 *
 * Nothing here predicts price. Failures degrade to a short message, never a blank card.
 */
(function () {
    'use strict';
    var root = document.getElementById('home-ai-demo');
    if (!root || typeof CBFeeds === 'undefined') return;

    var API = 'https://api.cryptobolt.io';
    var $ = function (sel) { return root.querySelector(sel); };
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var state = { coin: 'BTC', data: null, busy: false, token: 0 };

    /* ---------- maths (pure) ---------- */
    function sma(a, n) { if (a.length < n) return null; var s = 0, i; for (i = a.length - n; i < a.length; i++) s += a[i]; return s / n; }
    function emaLast(a, n) {
        if (a.length < n) return null;
        var k = 2 / (n + 1), e = 0, i; for (i = 0; i < n; i++) e += a[i]; e /= n;
        for (i = n; i < a.length; i++) e = a[i] * k + e * (1 - k);
        return e;
    }
    function rsiLast(c, n) {
        if (c.length <= n) return null;
        var g = 0, l = 0, i, d, ag, al;
        for (i = 1; i <= n; i++) { d = c[i] - c[i - 1]; if (d > 0) g += d; else l -= d; }
        ag = g / n; al = l / n;
        for (i = n + 1; i < c.length; i++) { d = c[i] - c[i - 1]; ag = (ag * (n - 1) + (d > 0 ? d : 0)) / n; al = (al * (n - 1) + (d < 0 ? -d : 0)) / n; }
        return al === 0 ? 100 : 100 - 100 / (1 + ag / al);
    }
    function atrLast(cs, n) {
        var tr = [], i; for (i = 1; i < cs.c.length; i++) tr.push(Math.max(cs.h[i] - cs.l[i], Math.abs(cs.h[i] - cs.c[i - 1]), Math.abs(cs.l[i] - cs.c[i - 1])));
        if (tr.length < n) return null; var a = 0; for (i = 0; i < n; i++) a += tr[i]; a /= n;
        for (i = n; i < tr.length; i++) a = (a * (n - 1) + tr[i]) / n; return a;
    }
    function measure(cs) {
        var c = cs.c, n = c.length; if (n < 60) return null;
        var price = c[n - 1], ago = c[Math.max(0, n - 25)], hi = Math.max.apply(null, cs.h.slice(-24)), lo = Math.min.apply(null, cs.l.slice(-24));
        var vol24 = cs.v ? cs.v.slice(-24).reduce(function (a, b) { return a + b; }, 0) : 0, e20 = emaLast(c, 20), e50 = emaLast(c, 50), r = rsiLast(c, 14), atr = atrLast(cs, 14);
        return { price: price, change24h: (price - ago) / ago * 100, high24h: hi, low24h: lo, vol24: vol24, ema20: e20, ema50: e50, rsi: r, atrPct: atr ? atr / price * 100 : null,
            swingHigh: Math.max.apply(null, cs.h.slice(-48)), swingLow: Math.min.apply(null, cs.l.slice(-48)), closes: c.slice(-40), ma7: sma(c, 7), ma25: sma(c, 25) };
    }
    function localRead(m) {
        var up = m.ema20 > m.ema50, bits = [];
        bits.push('The 1-hour trend is ' + (up ? 'up' : 'down') + ': the 20 EMA is ' + (up ? 'above' : 'below') + ' the 50 EMA.');
        if (m.rsi >= 70) bits.push('RSI is ' + m.rsi.toFixed(0) + ', stretched to the upside.');
        else if (m.rsi <= 30) bits.push('RSI is ' + m.rsi.toFixed(0) + ', stretched to the downside.');
        else bits.push('RSI is ' + m.rsi.toFixed(0) + ', neither stretched nor weak.');
        if (m.atrPct !== null) bits.push('Typical hourly swing is about ' + m.atrPct.toFixed(2) + '% of price' + (m.atrPct > 1.2 ? ', which is on the volatile side.' : '.'));
        return bits.join(' ');
    }
    function fmtPrice(p) { return '$' + p.toLocaleString(undefined, { minimumFractionDigits: p < 1 ? 4 : 2, maximumFractionDigits: p < 1 ? 5 : 2 }); }

    /* ---------- rendering ---------- */
    function setMeasured(html) { $('.aid-measured').innerHTML = html; }
    function skeleton() { setMeasured('<div class="aid-skel"><i></i><i></i><i></i><i></i></div>'); $('.aid-local').textContent = ''; }
    function showMeasured(m, src, fg, fund) {
        var chg = m.change24h, chip = function (label, val, cls) { return '<div class="aid-chip' + (cls ? ' ' + cls : '') + '"><span>' + label + '</span><b>' + val + '</b></div>'; };
        setMeasured(
            chip('Price', fmtPrice(m.price)) +
            chip('24h', (chg >= 0 ? '+' : '') + chg.toFixed(2) + '%', chg >= 0 ? 'aid-up' : 'aid-down') +
            chip('RSI 14 (1h)', m.rsi.toFixed(0)) +
            chip('Trend (1h)', m.ema20 > m.ema50 ? 'Up' : 'Down', m.ema20 > m.ema50 ? 'aid-up' : 'aid-down') +
            (m.atrPct !== null ? chip('ATR 14', m.atrPct.toFixed(2) + '%') : '') +
            (fg !== null ? chip('Fear & Greed', String(fg)) : '') +
            (fund !== null ? chip('Funding', (fund >= 0 ? '+' : '') + fund.toFixed(4) + '%') : ''));
        $('.aid-local').innerHTML = '<span class="aid-label">Measured in your browser</span> ' + esc(localRead(m)) + ' <span class="aid-src">Data: ' + esc(src) + '</span>';
    }

    /* ---------- data ---------- */
    function getFearGreed() {
        return fetch('https://api.alternative.me/fng/?limit=1').then(function (r) { return r.json(); }).then(function (d) { var v = parseInt(d && d.data && d.data[0] && d.data[0].value, 10); return isFinite(v) ? v : null; }).catch(function () { return null; });
    }
    function getFunding(coin) {
        return fetch('https://fapi.binance.com/fapi/v1/premiumIndex?symbol=' + coin + 'USDT').then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) { var v = parseFloat(d.lastFundingRate); return isFinite(v) ? v * 100 : null; }).catch(function () { return null; });
    }
    function load(coin) {
        var token = ++state.token;
        state.coin = coin; state.data = null;
        skeleton(); resetAI();
        Promise.all([CBFeeds.fetchCandles(coin + 'USDT', '1h', 120), getFearGreed(), getFunding(coin)]).then(function (res) {
            if (token !== state.token) return;
            var m = measure(res[0].cs);
            if (!m) throw new Error('not enough candles');
            state.data = { m: m, fg: res[1], fund: res[2], src: res[0].source };
            showMeasured(m, res[0].source, res[1], res[2]);
            $('.aid-run').disabled = false;
        }).catch(function () {
            if (token !== state.token) return;
            setMeasured('<p class="aid-msg">Live data is not reachable from your network right now. The full terminal may still work: <a href="app">open it</a>.</p>');
        });
    }

    /* ---------- AI step ---------- */
    function resetAI() { var b = $('.aid-ai'); b.innerHTML = ''; b.classList.add('hidden'); $('.aid-run').disabled = true; $('.aid-run').textContent = 'Get the AI read (free)'; }
    function buildContext(d) {
        var m = d.m;
        return { asset: state.coin + 'USDT', market: 'spot', interval: '1h', price: m.price, change24hPct: m.change24h, high24h: m.high24h, low24h: m.low24h,
            volume24hUSDT: m.vol24, recentSwingHigh: m.swingHigh, recentSwingLow: m.swingLow, ma7: m.ma7, ma25: m.ma25, rsi14: m.rsi,
            recentClosesTrend: m.closes, atrPct: m.atrPct, fundingRatePct: d.fund };
    }
    function showAI(result, sources) {
        var box = $('.aid-ai'), t = String(result.trend || '').toLowerCase();
        var cls = /bull/.test(t) ? 'aid-up' : (/bear/.test(t) ? 'aid-down' : '');
        var rows = '';
        if (result.support || result.resistance) rows += '<div class="aid-kv"><span>Support</span><b>' + esc(result.support || '—') + '</b><span>Resistance</span><b>' + esc(result.resistance || '—') + '</b></div>';
        if (result.keyRisk) rows += '<p class="aid-risk"><b>Key risk:</b> ' + esc(result.keyRisk) + '</p>';
        box.innerHTML = '<div class="aid-label aid-label-ai">AI interpretation <em>(not measured data, not advice)</em></div>' +
            '<div class="aid-trend ' + cls + '">' + esc(result.trend || 'Neutral') + (result.confidence ? ' · confidence ' + esc(result.confidence) : '') + '</div>' +
            '<p class="aid-summary">' + esc(result.summary) + '</p>' + rows +
            (sources && sources.length ? '<p class="aid-src">Grounded in ' + sources.length + ' live news item' + (sources.length === 1 ? '' : 's') + ' and the Fear &amp; Greed index.</p>' : '') +
            '<a class="aid-more" href="ai">Ask your own question in AI Research &rarr;</a>';
        box.classList.remove('hidden');
    }
    function showAIError(msg, retry) {
        var box = $('.aid-ai');
        box.innerHTML = '<p class="aid-msg">' + esc(msg) + '</p>' + (retry ? '<button type="button" class="aid-retry">Try again</button> ' : '') + '<a class="aid-more" href="ai">Open AI Research (use your own free key) &rarr;</a>';
        box.classList.remove('hidden');
        var r = box.querySelector('.aid-retry'); if (r) r.addEventListener('click', runAI);
    }
    async function getAuthHeader() {
        try { var c = window.cwAuth && window.cwAuth.isConfigured() && window.cwAuth.getClient(); if (!c) return {}; var s = await c.auth.getSession(); var t = s && s.data && s.data.session && s.data.session.access_token; return t ? { authorization: 'Bearer ' + t } : {}; } catch (e) { return {}; }
    }
    async function runAI() {
        if (state.busy || !state.data) return;
        state.busy = true; var btn = $('.aid-run'); btn.disabled = true; btn.textContent = 'Researching…';
        $('.aid-ai').classList.add('hidden');
        var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 45000);
        try {
            var headers = Object.assign({ 'content-type': 'application/json', 'x-use-house-key': '1' }, await getAuthHeader());
            var res = await fetch(API + '/api/ai-insight', { method: 'POST', headers: headers, body: JSON.stringify({ context: buildContext(state.data) }), signal: ctl.signal });
            var body = await res.json().catch(function () { return null; });
            if (!res.ok) {
                var code = body && body.code;
                if (res.status === 429 || code === 'house_rate_limited') showAIError('The free shared AI is busy or you used this hour\'s free reads. Add your own free Groq key for unlimited use.', false);
                else if (code === 'house_key_disabled' || res.status === 403 || res.status === 503) showAIError('The shared free AI key is switched off at the moment.', false);
                else showAIError((body && body.error) || 'The AI service could not answer just now.', true);
                return;
            }
            if (!body || !body.result || !body.result.summary) { showAIError('The AI returned an unexpected answer.', true); return; }
            showAI(body.result, body.sources);
            btn.textContent = 'Refresh AI read';
        } catch (e) {
            showAIError(e && e.name === 'AbortError' ? 'The AI took too long. Try again.' : 'Could not reach the AI service.', true);
        } finally { clearTimeout(timer); state.busy = false; btn.disabled = false; if (btn.textContent === 'Researching…') btn.textContent = 'Get the AI read (free)'; }
    }

    /* ---------- wiring ---------- */
    [].forEach.call(root.querySelectorAll('.aid-tab'), function (b) {
        b.addEventListener('click', function () {
            [].forEach.call(root.querySelectorAll('.aid-tab'), function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
            load(b.getAttribute('data-coin'));
        });
    });
    $('.aid-run').addEventListener('click', runAI);

    // Start loading only when the card scrolls near the viewport, so it never slows the first paint.
    function start() { load('BTC'); }
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' });
        io.observe(root);
    } else start();
})();