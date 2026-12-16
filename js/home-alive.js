/* Home page "alive" layer: live price tape, cursor light on cards, one gentle entrance per block.
   Content is never hidden unless this script runs (html.rv-on), and reduced-motion users get no movement. */
(function () {
    'use strict';
    var doc = document, root = doc.documentElement;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- live tape ---------- */
    var tape = doc.querySelector('[data-tape]');
    var track = doc.getElementById('hp-tape-track');
    if (tape && track) {
        var originals = Array.prototype.slice.call(track.children);
        var syms = originals.map(function (a) { return a.querySelector('b').textContent.trim() + 'USDT'; });
        // duplicate once so the loop is seamless (copies are hidden from screen readers)
        originals.forEach(function (a) { var c = a.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.appendChild(c); });
        var fmt = function (p) {
            var d = p >= 1000 ? 2 : p >= 1 ? 3 : 5;
            return p.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
        };
        var hosts = ['https://data-api.binance.vision', 'https://api.binance.com'];
        var load = function (i) {
            i = i || 0;
            if (i >= hosts.length) return;
            fetch(hosts[i] + '/api/v3/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(syms)), { cache: 'no-store' })
                .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
                .then(function (rows) {
                    var by = {};
                    rows.forEach(function (r) { by[r.symbol] = r; });
                    Array.prototype.forEach.call(track.children, function (a) {
                        var r = by[a.querySelector('b').textContent.trim() + 'USDT'];
                        if (!r) return;
                        var pct = +r.priceChangePercent;
                        a.querySelector('[data-p]').textContent = '$' + fmt(+r.lastPrice);
                        var c = a.querySelector('[data-c]');
                        c.textContent = (pct >= 0 ? '+' : '−') + Math.abs(pct).toFixed(2) + '%';
                        c.className = pct >= 0 ? 'is-pos' : 'is-neg';
                    });
                })
                .catch(function () { load(i + 1); });
        };
        load();
        setInterval(function () { if (!doc.hidden) load(); }, 30000);
    }

    /* ---------- cursor light on cards ---------- */
    if (!reduce && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
        doc.addEventListener('pointermove', function (e) {
            var card = e.target.closest && e.target.closest('.hp-card, .hp-q, .hp-rule, .hp-step');
            if (!card) return;
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }, { passive: true });
    }

    /* ---------- one entrance per block ---------- */
    if (reduce || !('IntersectionObserver' in window)) return;
    var blocks = doc.querySelectorAll('.hp-section .hp-head, .hp-steps, .hp-bento, .hp-qgrid, .hp-learn, .hp-rules, .hp-posts, .hp-faq-wrap, .hp-offer, .hp-cta');
    if (!blocks.length) return;
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('rv-in'); io.unobserve(en.target); }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(blocks, function (el) {
        el.classList.add('rv');
        if (el.getBoundingClientRect().top < vh) el.classList.add('rv-in');
        else io.observe(el);
    });
    root.classList.add('rv-on');
    // fast scrolls can skip an observer frame: anything already scrolled past is shown too
    var ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            ticking = false;
            var h = window.innerHeight;
            Array.prototype.forEach.call(blocks, function (el) {
                if (!el.classList.contains('rv-in') && el.getBoundingClientRect().top < h) el.classList.add('rv-in');
            });
        });
    }, { passive: true });
    // printing shows everything
    window.addEventListener('beforeprint', function () { Array.prototype.forEach.call(blocks, function (el) { el.classList.add('rv-in'); }); });
})();