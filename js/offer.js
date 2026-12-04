/* New Year Offer: countdown + automatic expiry.
   Offer runs 30 days from 4 Dec 2026 and ends 3 Jan 2027, 23:59:59 Pakistan time (UTC+5).
   To change the end date, edit END below (keep the +05:00 offset) and the "3 January 2027" text on the pages. */
(function () {
    'use strict';
    var END = new Date('2027-01-03T23:59:59+05:00').getTime();
    var START = new Date('2026-12-04T00:00:00+05:00').getTime();

    var offers = document.querySelectorAll('[data-ny-offer]');
    var fulls = document.querySelectorAll('[data-ny-count]');
    var clocks = document.querySelectorAll('[data-ny-clock]');
    var bars = document.querySelectorAll('[data-ny-bar]');

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function expire() {
        for (var i = 0; i < offers.length; i++) offers[i].parentNode && offers[i].parentNode.removeChild(offers[i]);
        // price blocks fall back to the plain price
        var wasEls = document.querySelectorAll('[data-ny-was]');
        for (var j = 0; j < wasEls.length; j++) wasEls[j].parentNode && wasEls[j].parentNode.removeChild(wasEls[j]);
        document.documentElement.classList.add('ny-ended');
    }

    function tick() {
        var left = END - Date.now();
        if (left <= 0) { expire(); return false; }
        var d = Math.floor(left / 86400000);
        var h = Math.floor(left % 86400000 / 3600000);
        var m = Math.floor(left % 3600000 / 60000);
        var s = Math.floor(left % 60000 / 1000);

        fulls.forEach(function (box) {
            var vals = { d: String(d), h: pad(h), m: pad(m), s: pad(s) };
            ['d', 'h', 'm', 's'].forEach(function (k) {
                var el = box.querySelector('[data-u="' + k + '"]');
                if (el && el.textContent !== vals[k]) {
                    el.textContent = vals[k];
                    var unit = el.parentNode;
                    unit.classList.remove('is-tick');
                    void unit.offsetWidth;
                    unit.classList.add('is-tick');
                }
            });
        });
        var pct = Math.max(0, Math.min(100, left / (END - START) * 100));
        bars.forEach(function (bar) {
            var f = bar.querySelector('.ny-bar-fill'); if (f) f.style.setProperty('--p', pct.toFixed(2) + '%');
            var t = bar.querySelector('[data-ny-bar-text]'); if (t) t.textContent = Math.ceil(pct) + '% of the offer left';
        });
        clocks.forEach(function (c) {
            c.textContent = d + 'd ' + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
        });
        return true;
    }

    if (!offers.length && !fulls.length && !clocks.length && !bars.length) return;
    if (!tick()) return;
    var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000);
})();