/* CryptoBolt v4: small, optional visual effects. The site works the same without this file.
   - nav gets a glowing underline once the page scrolls
   - glass cards follow the cursor with a soft light (sets --mx / --my)
   - cards below the fold ease in as they scroll into view
   Nothing here changes content, links or layout, and it all stands down for
   prefers-reduced-motion. */
(function () {
    'use strict';
    var doc = document, root = doc.documentElement;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. nav state
    var nav = doc.querySelector('.mk-nav');
    if (nav) {
        var onScroll = function () { nav.classList.toggle('is-scrolled', (window.scrollY || root.scrollTop) > 8); };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // 2. cursor light
    var LIT = '.mk-card, .mk-blog-card, .mk-step, .eg2-card, .ext-card, .cc-row, .cc-links a, .mk-more-grid > *, .px-example, .cb-widget, .eb-part, .eb-step, .cc-how li, .cc-facts div, .gg-card';
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine && !reduce) {
        var cards = doc.querySelectorAll(LIT);
        for (var i = 0; i < cards.length; i++) cards[i].classList.add('fx-lit');
        var raf = 0, ev = null;
        doc.addEventListener('pointermove', function (e) {
            ev = e;
            if (raf) return;
            raf = requestAnimationFrame(function () {
                raf = 0;
                var t = ev && ev.target && ev.target.closest ? ev.target.closest('.fx-lit') : null;
                if (!t) return;
                var r = t.getBoundingClientRect();
                t.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
                t.style.setProperty('--my', (ev.clientY - r.top) + 'px');
            });
        }, { passive: true });
    }

    // 3. scroll reveal (only for cards that start below the fold; everything shows after 3 s regardless)
    if (!reduce && 'IntersectionObserver' in window) {
        var SEL = '.mk-bento > *, .mk-blog-grid > *, .mk-steps > *, .mk-more-grid > *, .eg2-grid > *, .ext-grid > *, .cc-how > li, .cc-row, .cc-links > a, .eb-parts > *, .eb-steps > *, .mk-feature-row, .px-example, .cb-myth > div, .mk-gloss-item';
        var vh = window.innerHeight || 800;
        var items = [], nodes = doc.querySelectorAll(SEL);
        for (var j = 0; j < nodes.length; j++) {
            var n = nodes[j];
            if (n.classList.contains('rv') || n.closest('.hp-hero')) continue;
            if (n.getBoundingClientRect().top < vh) continue;
            n.classList.add('fx');
            n.style.setProperty('--fx-d', ((items.length % 4) * 70) + 'ms');
            items.push(n);
        }
        if (items.length) {
            root.classList.add('fx-on');
            var show = function (el) { el.classList.add('fx-in'); };
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
            items.forEach(function (el) { io.observe(el); });
            setTimeout(function () { items.forEach(show); }, 3000);
        }
    }
})();