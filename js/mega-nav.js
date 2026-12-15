// ---------- CryptoBolt: mega-menu navigation ----------
// Desktop: hover (with a short close delay) or click/Enter/Space opens a panel;
// Esc, outside click or moving focus away closes it; ArrowDown moves into the panel.
// Mobile/tablet (<=1100px): burger opens a full-width sheet with one accordion per group.
// Markup comes from scripts/apply-mega-nav.py. Works without any other script.
(function () {
    'use strict';
    var nav = document.querySelector('.mk-nav');
    var bar = document.getElementById('mn-links');
    if (!nav || !bar) return;
    document.documentElement.classList.add('mn-js');

    var items = Array.prototype.slice.call(bar.querySelectorAll('.mn-item'));
    var burger = nav.querySelector('.mn-burger');
    var sheet = document.getElementById('mn-mobile');
    var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var closeTimer = null;
    var openItem = null;

    // Dim-the-page scrim (desktop only; CSS hides it on phones)
    var scrim = document.createElement('div');
    scrim.className = 'mn-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scrim);

    // ----- helpers -----
    function normPath(p) {
        p = (p || '/').replace(/\/index\.html$/, '/').replace(/\.html$/, '');
        if (p.length > 1) p = p.replace(/\/+$/, '');
        return p || '/';
    }
    function trigger(item) { return item.querySelector('.mn-trigger'); }
    function panel(item) { return item.querySelector('.mn-panel'); }

    function clamp(item) {
        var p = panel(item);
        if (!p) return;
        p.style.setProperty('--mn-shift', '0px');
        var r = p.getBoundingClientRect();
        var vw = document.documentElement.clientWidth;
        var m = 16, shift = 0;
        if (r.right > vw - m) shift = (vw - m) - r.right;
        if (r.left + shift < m) shift = m - r.left;
        p.style.setProperty('--mn-shift', Math.round(shift) + 'px');
    }

    function open(item) {
        if (openItem === item) return;
        if (openItem) close(openItem, false);
        clearTimeout(closeTimer);
        openItem = item;
        clamp(item);
        item.classList.add('is-open');
        trigger(item).setAttribute('aria-expanded', 'true');
        scrim.classList.add('is-on');
    }
    function close(item, hideScrim) {
        if (!item) return;
        item.classList.remove('is-open');
        item._pinned = false;
        trigger(item).setAttribute('aria-expanded', 'false');
        if (openItem === item) openItem = null;
        if (hideScrim !== false) scrim.classList.remove('is-on');
    }
    function closeAll() { close(openItem); }
    function scheduleClose(item) {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(function () { close(item); }, 140);
    }

    // ----- desktop wiring -----
    items.forEach(function (item) {
        var t = trigger(item);
        var p = panel(item);

        t.addEventListener('click', function (e) {
            e.preventDefault();
            // A menu that opened on hover stays open on click (and becomes "pinned");
            // clicking a pinned menu closes it. Keyboard/touch have no hover, so they toggle.
            if (item.classList.contains('is-open') && item._pinned) { close(item); return; }
            open(item);
            item._pinned = true;
        });
        if (canHover) {
            item.addEventListener('pointerenter', function (e) {
                if (e.pointerType === 'touch') return;
                clearTimeout(closeTimer);
                open(item);
            });
            item.addEventListener('pointerleave', function (e) {
                if (e.pointerType === 'touch') return;
                if (!item._pinned) scheduleClose(item);
            });
        }
        t.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                open(item);
                var first = p.querySelector('a');
                if (first) first.focus();
            }
        });
        // Arrow-key roving inside an open panel
        p.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            var links = Array.prototype.slice.call(p.querySelectorAll('a'));
            var i = links.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault();
            var n = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
            links[n].focus();
        });
        // Tabbing out of the whole group closes it
        item.addEventListener('focusout', function (e) {
            if (e.relatedTarget && item.contains(e.relatedTarget)) return;
            if (e.relatedTarget === null && document.hasFocus() === false) return;
            setTimeout(function () { if (!item.contains(document.activeElement)) close(item); }, 0);
        });
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (openItem) {
            var t = trigger(openItem);
            closeAll();
            t.focus();
        }
        if (sheet && sheet.classList.contains('is-open')) closeSheet(true);
    });
    document.addEventListener('pointerdown', function (e) {
        if (openItem && !openItem.contains(e.target)) closeAll();
        if (sheet && sheet.classList.contains('is-open') && !sheet.contains(e.target) && !(burger && burger.contains(e.target))) closeSheet(false);
    });
    scrim.addEventListener('click', closeAll);
    window.addEventListener('scroll', function () { if (openItem && !canHover) closeAll(); }, { passive: true });
    window.addEventListener('resize', function () {
        if (openItem) clamp(openItem);
        if (window.innerWidth > 1100) closeSheet(false);
        else closeAll();
    });

    // ----- mobile sheet -----
    function setNavHeight() {
        var h = Math.round(nav.getBoundingClientRect().bottom);
        if (sheet) sheet.style.setProperty('--mn-nav-h', Math.max(h, 0) + 'px');
    }
    function closeSheet(refocus) {
        if (!sheet || !burger) return;
        sheet.classList.remove('is-open');
        document.documentElement.classList.remove('mn-sheet-open');
        burger.setAttribute('aria-expanded', 'false');
        if (refocus) burger.focus();
    }
    if (burger && sheet) {
        burger.addEventListener('click', function () {
            var willOpen = !sheet.classList.contains('is-open');
            if (willOpen) setNavHeight();
            sheet.classList.toggle('is-open', willOpen);
            // the sheet now fills the screen, so stop the page scrolling under it
            document.documentElement.classList.toggle('mn-sheet-open', willOpen);
            burger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });
        Array.prototype.slice.call(sheet.querySelectorAll('.mn-acc-btn')).forEach(function (btn) {
            btn.addEventListener('click', function () {
                var acc = btn.parentNode;
                var willOpen = !acc.classList.contains('is-open');
                // one group open at a time keeps the sheet short
                Array.prototype.slice.call(sheet.querySelectorAll('.mn-acc.is-open')).forEach(function (a) {
                    a.classList.remove('is-open');
                    a.querySelector('.mn-acc-btn').setAttribute('aria-expanded', 'false');
                });
                acc.classList.toggle('is-open', willOpen);
                btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            });
        });
        Array.prototype.slice.call(sheet.querySelectorAll('a')).forEach(function (a) {
            a.addEventListener('click', function () { closeSheet(false); });
        });
    }

    // ----- mark the current page -----
    var here = normPath(location.pathname);
    Array.prototype.slice.call(document.querySelectorAll('.mn-card, .mn-link')).forEach(function (a) {
        var href = a.getAttribute('href') || '';
        if (/^https?:/i.test(href)) return;
        if (normPath(href.charAt(0) === '/' ? href : '/' + href) === here) {
            a.setAttribute('aria-current', 'page');
            var owner = a.closest('.mn-item');
            if (owner) trigger(owner).classList.add('is-current');
            var acc = a.closest('.mn-acc');
            if (acc) acc.querySelector('.mn-acc-btn').classList.add('is-current');
        }
    });
})();