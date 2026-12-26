/* CryptoBolt design system v2 - "On this page" rail (2026-12-14)
   Long articles and calculator pages left the right half of wide screens empty.
   This builds a sticky table of contents (with reading progress and the current
   section highlighted) plus one relevant next step, from the page's own <h2>s.
   Styles live in css/theme.css; on screens under 1240px the rail is hidden by CSS. */
(function () {
    'use strict';
    var doc = document;
    var body = doc.body;
    if (!body || !body.classList.contains('mk')) return;
    // pages with their own side navigation or no long-form body
    if (doc.querySelector('.mk-hero, .cc-layout, .mk-gloss, .th-rail')) return;

    var heads = Array.prototype.slice.call(doc.querySelectorAll('main .mk-article > h2, main .cb-longform > h2'))
        .filter(function (h) { return h.offsetParent !== null && (h.textContent || '').trim().length > 1; });
    if (heads.length < 3) return;

    var used = {};
    Array.prototype.forEach.call(doc.querySelectorAll('[id]'), function (el) { used[el.id] = true; });
    function slug(text) {
        var base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section';
        var id = base, n = 2;
        while (used[id]) { id = base + '-' + n++; }
        used[id] = true;
        return id;
    }
    function label(h) {
        var t = (h.textContent || '').replace(/\s+/g, ' ').trim();
        return t.length > 64 ? t.slice(0, 61).replace(/\s+\S*$/, '') + '…' : t;
    }

    var path = location.pathname.toLowerCase();
    var isCalc = !!doc.querySelector('.lc-calc') || path.indexOf('calculator') !== -1;
    var cta = isCalc
        ? { href: '/app', title: 'Use it with live prices', text: 'See estimated liquidation and P&L next to real Binance prices in the free terminal.', go: 'Open the terminal →' }
        : { href: '/trade', title: 'Practise it risk-free', text: 'Try what you just read with $10,000 of virtual funds. No signup needed to look around.', go: 'Start paper trading →' };

    var rail = doc.createElement('aside');
    rail.className = 'th-rail';
    rail.setAttribute('aria-label', 'On this page');
    var box = doc.createElement('nav');
    box.className = 'th-rail-box';
    box.setAttribute('aria-label', 'Sections on this page');
    box.innerHTML = '<p class="th-rail-h"><span>On this page</span><span class="th-rail-pct">0%</span></p><div class="th-rail-bar"><i></i></div>';
    var list = doc.createElement('ol');
    var links = heads.map(function (h) {
        if (!h.id) h.id = slug(h.textContent || '');
        var li = doc.createElement('li');
        var a = doc.createElement('a');
        a.href = '#' + h.id;
        a.textContent = label(h);
        li.appendChild(a);
        list.appendChild(li);
        return a;
    });
    box.appendChild(list);
    rail.appendChild(box);
    var c = doc.createElement('a');
    c.className = 'th-rail-cta';
    c.href = cta.href;
    c.innerHTML = '<b></b><span></span><em></em>';
    c.querySelector('b').textContent = cta.title;
    c.querySelector('span').textContent = cta.text;
    c.querySelector('em').textContent = cta.go;
    rail.appendChild(c);
    body.appendChild(rail);

    var pct = rail.querySelector('.th-rail-pct');
    var bar = rail.querySelector('.th-rail-bar i');
    var hero = doc.querySelector('main > .mk-fhero, header.mk-fhero');
    var foot = doc.querySelector('.mk-footer');
    var heroIn = !!hero, footIn = false, blocked = false;
    body.classList.add('th-has-rail');

    function setVisible() { rail.classList.toggle('is-on', !heroIn && !footIn && !blocked); }

    // Wide blocks (card grids, related posts, banners) that reach into the rail's
    // column. Measured once (and again on resize/load) in page coordinates, so the
    // scroll handler only compares numbers.
    var wide = [];
    var main = doc.querySelector('main');
    function transparent(v) { return !v || v === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(v); }
    function measure() {
        wide = [];
        if (!main || window.innerWidth < 1240) return;
        var railLeft = rail.getBoundingClientRect().left || (window.innerWidth - 300);
        var y = window.scrollY || window.pageYOffset;
        var all = main.getElementsByTagName('*');
        for (var i = 0; i < all.length; i++) {
            var el = all[i];
            var r = el.getBoundingClientRect();
            if (r.width < 8 || r.height < 8 || r.right <= railLeft + 4) continue;
            if (el.querySelector && el.querySelector('.mk-article > h2, .cb-longform > h2')) continue;
            var cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || cs.display === 'none') continue;
            var painted = el.children.length === 0 || /^(IMG|TABLE|CANVAS|VIDEO|SVG|IFRAME|PRE)$/i.test(el.tagName) ||
                !transparent(cs.backgroundColor) || cs.backgroundImage !== 'none' ||
                parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderRightWidth) > 0;
            if (!painted) continue;
            wide.push([r.top + y, r.bottom + y]);
        }
    }

    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.target === hero) heroIn = e.isIntersecting;
                if (e.target === foot) footIn = e.isIntersecting;
            });
            setVisible();
        }, { rootMargin: '-80px 0px 0px 0px' });
        if (hero) io.observe(hero);
        if (foot) io.observe(foot);
    } else {
        heroIn = false;
        setVisible();
    }

    var firstBlock = heads[0].parentElement;
    var active = -1, ticking = false;
    function update() {
        ticking = false;
        var y = window.scrollY || window.pageYOffset;
        var vh = window.innerHeight;
        var start = heads[0].getBoundingClientRect().top + y - vh * 0.35;
        var end = (foot ? foot.getBoundingClientRect().top + y : doc.documentElement.scrollHeight) - vh;
        var p = end > start ? Math.min(1, Math.max(0, (y - start) / (end - start))) : 0;
        var n = Math.round(p * 100);
        pct.textContent = n + '%';
        bar.style.width = n + '%';
        // step aside while a wide block is next to the rail
        var rt = y + 96, rb = y + 104 + Math.min(rail.offsetHeight || 600, vh - 140) + 16, hit = false;
        for (var k = 0; k < wide.length; k++) {
            if (wide[k][0] < rb && wide[k][1] > rt) { hit = true; break; }
        }
        // Never show before the reader reaches the text it indexes. This reads the
        // live position, so late layout changes (search, filters, slow widgets)
        // cannot leave the rail sitting on the cards or tools above that text.
        if (firstBlock.getBoundingClientRect().top > 104) hit = true;
        if (hit !== blocked) { blocked = hit; setVisible(); }
        var cur = 0;
        for (var i = 0; i < heads.length; i++) {
            if (heads[i].getBoundingClientRect().top < 150) cur = i; else break;
        }
        if (cur !== active) {
            if (active >= 0) links[active].classList.remove('is-active');
            links[cur].classList.add('is-active');
            links[cur].setAttribute('aria-current', 'location');
            if (active >= 0) links[active].removeAttribute('aria-current');
            active = cur;
            // keep the highlighted item visible inside a long list
            var lr = links[cur].getBoundingClientRect(), br = list.getBoundingClientRect();
            if (lr.top < br.top || lr.bottom > br.bottom) list.scrollTop += lr.top - br.top - br.height / 2;
        }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    var mt = 0;
    function remeasure() { clearTimeout(mt); mt = setTimeout(function () { measure(); onScroll(); }, 150); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', remeasure, { passive: true });
    window.addEventListener('load', remeasure);
    setTimeout(remeasure, 1500); // widgets and covers that render late
    // any later change in the page's height moves blocks, so measure them again
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(body);
    measure();
    update();
})();