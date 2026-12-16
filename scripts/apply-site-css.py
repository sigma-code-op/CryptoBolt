#!/usr/bin/env python3
"""Point every public page at the single v3 stylesheet (css/dist/site.css).

Public pages used to load bundle-marketing.css (tailwind + styles + ui-elevate +
home + live + extras + trust) plus mega-nav.css, theme.css and per-page files
(course, certificate, offer, video, engage, home-proof). All of that now lives in
css/dist/site.css, built by `npm run build:site-css`.

What this script does to each public page (and templates/*.html), idempotently:
  - removes the old stylesheet <link>s listed in OLD_CSS and puts one
    <link rel="stylesheet" href="css/dist/site.css?v=..."> where the first was
  - swaps the Inter / Space Grotesk / JetBrains Mono preloads for IBM Plex Sans
  - drops js/live.js (decorative motion layer, retired in v3)
  - sets <meta name="theme-color"> to the v3 page colour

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
SITE_VERSION = "20261215v3"  # bump when css/site-core.css, css/site-finish.css or a module changes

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
    r'[ \t]*<link rel="preload" href="/assets/fonts/(inter-latin-wght|space-grotesk-latin-wght|jetbrains-mono-latin-wght)\.woff2"[^>]*>[ \t]*\r?\n?')
PLEX_PRELOAD = '<link rel="preload" href="/assets/fonts/ibm-plex-sans-var.woff2" as="font" type="font/woff2" crossorigin>'
LIVE_RE = re.compile(r'[ \t]*<script src="/?js/live\.js[^"]*"( defer)?></script>[ \t]*\r?\n?')
THEME_COLOR_RE = re.compile(r'<meta name="theme-color" content="[^"]*">')
THEME_COLOR = '<meta name="theme-color" content="#0b1426">'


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

    # fonts: one preload for the variable Plex Sans, right before the stylesheet
    t = OLD_FONT_RE.sub("", t)
    t = re.sub(r'[ \t]*' + re.escape(PLEX_PRELOAD) + r'[ \t]*\r?\n?', "", t)
    i = t.index(link)
    line_start = t.rfind("\n", 0, i) + 1
    t = t[:line_start] + "    " + PLEX_PRELOAD + eol + t[line_start:]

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