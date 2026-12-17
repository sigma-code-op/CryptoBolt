#!/usr/bin/env python3
"""Point every public page at the single v4 stylesheet (css/dist/site.css).

Public pages used to load bundle-marketing.css (tailwind + styles + ui-elevate +
home + live + extras + trust) plus mega-nav.css, theme.css and per-page files
(course, certificate, offer, video, engage, home-proof). All of that now lives in
css/dist/site.css, built by `npm run build:site-css`.

What this script does to each public page (and templates/*.html), idempotently:
  - removes the old stylesheet <link>s listed in OLD_CSS and puts one
    <link rel="stylesheet" href="css/dist/site.css?v=..."> where the first was
  - swaps every older font preload for the v4 pair (Geist body, Bricolage Grotesque headlines)
  - drops js/live.js (decorative motion layer, retired in v3)
  - sets <meta name="theme-color"> to the v4 page colour
  - removes the calculator <style> rules that used to be pasted into each page
    (they now live in css/site-finish.css; page-specific rules such as the
    backtester's bt-* are kept)
  - adds js/site-fx.js (nav glow, cursor light, card reveal; optional) after theme.js

Terminal pages (app, trade, ai, account, invest) are never touched.
It also runs at the end of scripts/apply-mega-nav.py, so `npm run build:nav`
keeps everything in step after any page generator runs.

Usage:  python3 scripts/apply-site-css.py [--check]
"""
import glob
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SITE_VERSION = "20261216v6"  # bump when css/site-core.css, css/site-finish.css or a module changes
FX_VERSION = "20261216"

TERMINAL = {"app.html", "trade.html", "ai.html", "account.html", "invest.html"}

OLD_CSS = [
    "css/dist/bundle-marketing.css", "css/dist/bundle-index.css",
    "css/mega-nav.css", "css/theme.css", "css/video.css", "css/engage.css",
    "css/course.css", "css/certificate.css", "css/offer.css", "css/home-proof.css",
    "css/trust.css", "css/live.css", "css/page-extras.css", "css/article-extras.css",
    "css/home-extras.css", "css/styles.css", "css/home.css", "css/ui-elevate.css",
    "css/tailwind.css",
]
LINK_RE = re.compile(
    r'[ \t]*<link rel="stylesheet" href="/?(%s)(\?[^"]*)?"\s*/?>[ \t]*\r?\n?'
    % "|".join(re.escape(c) for c in OLD_CSS))
SITE_RE = re.compile(r'<link rel="stylesheet" href="/?css/dist/site\.css(\?[^"]*)?"\s*/?>')
OLD_FONT_RE = re.compile(
    r'[ \t]*<link rel="preload" href="/assets/fonts/(inter-latin-wght|space-grotesk-latin-wght|jetbrains-mono-latin-wght|ibm-plex-sans-var|geist-latin-wght|bricolage-grotesque-latin-wght)\.woff2"[^>]*>[ \t]*\r?\n?')
FONT_PRELOADS = [
    '<link rel="preload" href="/assets/fonts/geist-latin-wght.woff2" as="font" type="font/woff2" crossorigin>',
    '<link rel="preload" href="/assets/fonts/bricolage-grotesque-latin-wght.woff2" as="font" type="font/woff2" crossorigin>',
]
LIVE_RE = re.compile(r'[ \t]*<script src="/?js/live\.js[^"]*"( defer)?></script>[ \t]*\r?\n?')
THEME_COLOR_RE = re.compile(r'<meta name="theme-color" content="[^"]*">')
THEME_COLOR = '<meta name="theme-color" content="#05070d">'


# ----------------------------------------------------------------- inline calculator CSS
STYLE_RE = re.compile(r'[ \t]*<style>(.*?)</style>[ \t]*\r?\n?', re.S)
# selectors whose rules now live in css/site-finish.css
DROP_SEL = re.compile(r'^\s*(\.lc-[\w-]+|\.mk-article\s+(table|th|td|caption))\b')


def _split_rules(css):
    """Split a flat or @media-nested stylesheet into top-level (header, body) pairs."""
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            break
        depth, k = 1, j + 1
        while k < n and depth:
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        out.append((css[i:j].strip(), css[j + 1:k - 1]))
        i = k
    return out


def _keep_rule(header):
    sels = [x for x in header.split(",") if x.strip()]
    if not sels:
        return False
    # keep anything that is not purely a ported selector; keep backtester (bt-) rules
    return not all(DROP_SEL.match(x) and "bt-" not in x for x in sels)


def _filter(css):
    parts = []
    for header, body in _split_rules(css):
        if header.startswith("@media"):
            inner = _filter(body)
            if inner:
                parts.append("%s{%s}" % (header, inner))
        elif _keep_rule(header):
            parts.append("%s{%s}" % (header, body))
    return "".join(parts)


def strip_calc_css(t):
    """Remove the per-page calculator rules (now central). Pages without them are untouched."""
    def one(m):
        css = m.group(1)
        if ".lc-calc{" not in css and ".lc-grid{" not in css:
            return m.group(0)
        rest = _filter(re.sub(r"/\*.*?\*/", "", css, flags=re.S))
        if not rest.strip():
            return ""
        return "    <style>%s</style>\n" % rest
    return STYLE_RE.sub(one, t)


def add_fx_script(t, eol):
    tag = '<script src="/js/site-fx.js?v=%s" defer></script>' % FX_VERSION
    t = re.sub(r'[ \t]*<script src="/?js/site-fx\.js[^"]*" defer></script>[ \t]*\r?\n?', "", t)
    m = re.search(r'<script src="/?js/theme\.js[^"]*" defer></script>[ \t]*\r?\n?', t)
    if m:
        return t[:m.end()] + tag + eol + t[m.end():]
    if "</body>" in t:
        return t.replace("</body>", tag + eol + "</body>", 1)
    return t


def eol_of(t):
    return "\r\n" if "\r\n" in t else "\n"


def process(t, name=""):
    if '<body class="mk"' not in t and 'class="mk"' not in t:
        return t
    eol = eol_of(t)
    link = '<link rel="stylesheet" href="/css/dist/site.css?v=%s">' % SITE_VERSION

    # stylesheets: remember where the first old/site link was, drop them all, put one back
    first = None
    for rx in (LINK_RE, SITE_RE):
        m = rx.search(t)
        if m and (first is None or m.start() < first):
            first = m.start()
    if first is not None:
        first = t.rfind("\n", 0, first) + 1  # start of that line
    t = LINK_RE.sub("", t)
    t = re.sub(r'[ \t]*' + SITE_RE.pattern + r'[ \t]*\r?\n?', "", t)
    if first is None or first > len(t):
        first = t.index("</head>") if "</head>" in t else t.index("<body")
    t = t[:first] + "    " + link + eol + t[first:]

    # fonts: Geist (body) and Bricolage Grotesque (headlines), right before the stylesheet
    t = OLD_FONT_RE.sub("", t)
    i = t.index(link)
    line_start = t.rfind("\n", 0, i) + 1
    t = t[:line_start] + "".join("    " + p + eol for p in FONT_PRELOADS) + t[line_start:]

    t = strip_calc_css(t)
    t = add_fx_script(t, eol)
    t = LIVE_RE.sub("", t)
    t = THEME_COLOR_RE.sub(THEME_COLOR, t)
    return t


def files():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
        if os.path.basename(f) in TERMINAL:
            continue
        out.append(f)
    out += sorted(glob.glob(os.path.join(ROOT, "templates", "*.html")))
    return out


def main():
    check = "--check" in sys.argv
    changed = []
    for f in files():
        with open(f, encoding="utf8", newline="") as fh:
            old = fh.read()
        new = process(old, os.path.basename(f))
        if new != old:
            changed.append(os.path.relpath(f, ROOT))
            if not check:
                with open(f, "w", encoding="utf8", newline="") as fh:
                    fh.write(new)
    print("%s %d file(s) for site.css" % ("would change" if check else "updated", len(changed)))
    if check and changed:
        print("  " + "\n  ".join(changed))
        sys.exit(1)


if __name__ == "__main__":
    main()