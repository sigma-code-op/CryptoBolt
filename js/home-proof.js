/*
 * Landing page: verifiable proof strip.
 *  - Live GitHub numbers (stars, last commit) from GitHub's public API, cached for an hour in
 *    localStorage so repeat visitors do not use up the anonymous rate limit. Stars only show once there
 *    are at least 10; below that the strip shows commit activity and a "view the code" link instead of a
 *    small number that would not help. If the API is unreachable the strip simply keeps its static link.
 *  - Keeps the copyright year current, so the footer never disagrees with the offer dates.
 */
(function () {
    'use strict';
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

    var box = document.getElementById('proof-github');
    if (!box) return;
    var KEY = 'cb_gh_proof_v1', TTL = 60 * 60 * 1000;

    function ago(iso) {
        var d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
        if (!isFinite(d) || d < 0) return null;
        if (d === 0) return 'today';
        if (d === 1) return 'yesterday';
        if (d < 60) return d + ' days ago';
        return 'on ' + new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    }
    function render(info) {
        var parts = [];
        if (info.stars >= 10) parts.push('<span class="pf-stat"><b>&#9733; ' + info.stars.toLocaleString() + '</b> stars</span>');
        var when = info.pushed ? ago(info.pushed) : null;
        if (when) parts.push('<span class="pf-stat">Last commit <b>' + when + '</b></span>');
        if (!parts.length) return;
        var s = box.querySelector('.pf-live'); if (!s) return;
        s.innerHTML = parts.join('<span class="pf-dot" aria-hidden="true">&middot;</span>');
    }
    try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.at < TTL) { render(c); return; } } catch (e) { /* ignore */ }
    fetch('https://api.github.com/repos/sigma-code-op/CryptoBolt', { headers: { Accept: 'application/vnd.github+json' } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
            var info = { stars: d.stargazers_count || 0, pushed: d.pushed_at || null, at: Date.now() };
            try { localStorage.setItem(KEY, JSON.stringify(info)); } catch (e) { /* storage blocked */ }
            render(info);
        }).catch(function () { /* keep the static strip */ });
})();