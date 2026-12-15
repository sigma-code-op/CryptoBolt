#!/usr/bin/env python3
"""Apply the CryptoBolt mega-menu navigation to every marketing/content page.

Usage:  python3 scripts/apply-mega-nav.py            (from the repo root)
        python3 scripts/apply-mega-nav.py --check    (exit 1 if any page is out of date)

* Edit MENU below to change the navigation - that is the only place the links live.
* Safe to re-run: generated blocks are wrapped in <!-- mega-nav:... --> markers and are
  replaced in place, never duplicated.
* Touches every *.html in the repo root plus templates/*.html that contain <nav class="mk-nav">.
  (app, trade, invest, account and ai use their own app header and are left alone.)
* Run it again after any generator that writes whole pages (build-blog, build-course, ...).
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VERSION = "20261215"
THEME_VERSION = "20261215b"  # bump when css/theme.css or js/theme.js change

# ---------------------------------------------------------------- icons (lucide, 24x24)
ICONS = {
    "terminal": '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
    "bot": '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    "wallet": '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    "history": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    "calculator": '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
    "shield": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    "scale": '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    "alert": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    "cap": '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    "news": '<path d="M15 18h-5"/><path d="M18 14h-8"/><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="10" y="6" rx="1"/>',
    "glossary": '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="m8 13 4-7 4 7"/><path d="M9.1 11h5.7"/>',
    "book": '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    "rocket": '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    "file": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    "mail": '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
}
CHEV = '<svg class="mn-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>'
EXT = '<svg class="mn-ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>'


def icon(name):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true" focusable="false">%s</svg>' % ICONS[name])


# ---------------------------------------------------------------- the menu (edit here)
# cards  = (icon, title, description, href[, "new"])   -> big items, left column
# links  = (label, href[, "external"])                 -> plain list, right column
MENU = [
    {
        "id": "products", "label": "Products", "side": "Explore",
        "cards": [
            ("terminal", "Terminal", "Live charts, order book and funding data", "/app"),
            ("bot", "AI Research", "Ask about any coin, with sources shown", "/ai"),
            ("wallet", "Paper Trading", "Practise with $10,000 of virtual funds", "/trade"),
            ("history", "Backtester", "Test a strategy on real candles", "/crypto-backtester", "new"),
        ],
        "links": [
            ("Features", "/features"),
            ("Pro Tools", "/crypto-pro-tools"),
            ("Chrome extension", "/chrome-extension"),
            ("Invest", "/invest"),
            ("Bitcoin price", "/bitcoin"),
            ("Ethereum price", "/ethereum"),
            ("Solana price", "/solana"),
        ],
    },
    {
        "id": "tools", "label": "Tools", "side": "More calculators",
        "cards": [
            ("calculator", "All calculators", "Every free crypto calculator in one place", "/crypto-calculators"),
            ("shield", "Liquidation price", "Know your risk before you enter", "/liquidation-price-calculator"),
            ("scale", "Position size", "How much to risk on each trade", "/position-size-calculator"),
            ("alert", "Risk of ruin", "The odds your account survives", "/risk-of-ruin-calculator"),
        ],
        "links": [
            ("Profit calculator", "/crypto-profit-calculator"),
            ("DCA calculator", "/dca-calculator"),
            ("Staking calculator", "/crypto-staking-calculator"),
            ("Funding fee", "/funding-fee-calculator"),
            ("Grid bot profit", "/grid-bot-profit-calculator"),
            ("Hyperliquid size", "/hyperliquid-position-size-calculator"),
            ("DCA bot safety orders", "/dca-bot-safety-order-calculator"),
        ],
    },
    {
        "id": "learn", "label": "Learn", "side": "Popular guides",
        "cards": [
            ("cap", "Free trading course", "12 short lessons and a certificate", "/trading-course"),
            ("news", "Blog", "Plain-English guides on leverage and risk", "/blog"),
            ("glossary", "Glossary", "Crypto and market-data terms explained", "/glossary"),
            ("book", "Ebooks", "Beginner-friendly guides in PDF", "/ebook"),
        ],
        "links": [
            ("Trading Course Pro", "/trading-course-pro"),
            ("Videos", "/videos"),
            ("Fear &amp; Greed Index", "/fear-and-greed-index"),
            ("How to read an order book", "/how-to-read-an-order-book"),
            ("Spot vs futures", "/spot-vs-futures"),
            ("Bitcoin halving", "/bitcoin-halving-explained"),
        ],
    },
    {
        "id": "company", "label": "Company", "side": "Legal &amp; code",
        "cards": [
            ("info", "About", "Who builds CryptoBolt, and why", "/about"),
            ("rocket", "Releases", "What is new, shipped and fixed", "/releases"),
            ("file", "Editorial policy", "How we write and check our content", "/editorial-policy"),
            ("mail", "Contact", "Questions, feedback and orders", "/contact"),
        ],
        "links": [
            ("GitHub", "https://github.com/sigma-code-op/CryptoBolt", "external"),
            ("Privacy policy", "/privacy"),
            ("Terms of use", "/terms"),
        ],
    },
]

# ---------------------------------------------------------------- html builders
def card(c):
    name, title, desc, href = c[0], c[1], c[2], c[3]
    badge = ' <span class="mn-new">New</span>' if len(c) > 4 and c[4] == "new" else ""
    return ('<a class="mn-card" href="%s"><span class="mn-ico">%s</span>'
            '<span class="mn-txt"><strong>%s%s</strong><small>%s</small></span></a>'
            % (href, icon(name), title, badge, desc))


def link(l):
    if len(l) > 2 and l[2] == "external":
        return ('<a class="mn-link" href="%s" target="_blank" rel="noopener noreferrer">%s%s</a>' % (l[1], l[0], EXT))
    return '<a class="mn-link" href="%s">%s</a>' % (l[1], l[0])


def desktop_block():
    out = ['<div class="mn-links" id="mn-links">']
    for g in MENU:
        pid = "mn-p-" + g["id"]
        out.append('    <div class="mn-item">')
        out.append('        <button type="button" class="mn-trigger" aria-expanded="false" aria-haspopup="true" '
                   'aria-controls="%s">%s%s</button>' % (pid, g["label"], CHEV))
        out.append('        <div class="mn-panel" id="%s">' % pid)
        out.append('            <div class="mn-col-main">')
        out.extend("                " + card(c) for c in g["cards"])
        out.append('            </div>')
        out.append('            <div class="mn-col-side">')
        out.append('                <p class="mn-label">%s</p>' % g["side"])
        out.extend("                " + link(l) for l in g["links"])
        out.append('            </div>')
        out.append('        </div>')
        out.append('    </div>')
    out.append('</div>')
    return "\n".join(out)


def burger_block():
    return ('<button type="button" class="mk-burger mn-burger" aria-label="Menu" aria-expanded="false" '
            'aria-controls="mn-mobile"><span></span><span></span><span></span></button>')


def mobile_block():
    out = ['<div class="mn-mobile" id="mn-mobile">']
    for g in MENU:
        bid = "mn-m-" + g["id"]
        out.append('    <div class="mn-acc">')
        out.append('        <button type="button" class="mn-acc-btn" aria-expanded="false" aria-controls="%s">%s%s</button>'
                   % (bid, g["label"], CHEV))
        out.append('        <div class="mn-acc-body" id="%s">' % bid)
        out.extend("            " + card(c) for c in g["cards"])
        out.append('            <div class="mn-sub">')
        out.extend("                " + link(l) for l in g["links"])
        out.append('            </div>')
        out.append('        </div>')
        out.append('    </div>')
    out.append('    <div class="mn-mobile-cta">')
    out.append('        <a href="/app" class="mk-btn mk-btn-ghost">Sign in</a>')
    out.append('        <a href="/app" class="mk-btn mk-btn-primary">Launch Terminal</a>')
    out.append('    </div>')
    out.append('</div>')
    return "\n".join(out)


def mark(name, body):
    return "<!-- mega-nav:%s -->%s<!-- /mega-nav:%s -->" % (name, body, name)


# ---------------------------------------------------------------- page rewriting
NAV_RE = re.compile(r'(<nav class="mk-nav"[^>]*>)(.*?)(</nav>)', re.S)
LINKS_OLD = re.compile(r'<div class="mk-nav-links">.*?</div>', re.S)
BURGER_OLD = re.compile(r'[ \t]*<button type="button" class="mk-burger"[^>]*>.*?</button>[ \t]*(?:\r?\n)?', re.S)
PANEL_OLD = re.compile(r'<div class="mk-mobile-panel" id="mk-mobile-panel">.*?<div class="mk-mobile-panel-cta">.*?</div>\s*</div>', re.S)


def marker_re(name):
    return re.compile(r"<!-- mega-nav:%s -->.*?<!-- /mega-nav:%s -->" % (name, name), re.S)


def put(text, name, body, old_re, insert_at):
    """Replace the marked block; else replace the legacy block; else insert."""
    block = mark(name, body)
    m = marker_re(name)
    if m.search(text):
        return m.sub(lambda _: block, text, count=1)
    if old_re is not None and old_re.search(text):
        return old_re.sub(lambda _: block, text, count=1)
    return insert_at(text, block)


def eol_at(t, i):
    """Line ending of the line that contains index i (files here mix CRLF and LF)."""
    j = t.find("\n", i)
    return "\r\n" if j > 0 and t[j - 1] == "\r" else "\n"


def fit(block, eol):
    return block.replace("\n", eol)


def process(text):
    t = text
    start = t.find('<nav class="mk-nav"')
    if start < 0:
        return text
    eol = eol_at(t, start)

    m = NAV_RE.search(t)
    head, inner, tail = m.group(1), m.group(2), m.group(3)

    inner = put(inner, "links", fit(desktop_block(), eol), LINKS_OLD,
                lambda s, b: s.replace('<div class="mk-nav-cta">', b + eol + '    <div class="mk-nav-cta">', 1))
    # drop a legacy burger, then place the generated one at the end of the nav
    inner = BURGER_OLD.sub("", inner)
    inner = put(inner, "burger", burger_block(), None, lambda s, b: s.rstrip() + eol + "    " + b + eol)
    t = t[:m.start()] + head + inner + tail + t[m.end():]

    # mobile sheet sits right after </nav>
    t = put(t, "mobile", fit(mobile_block(), eol), PANEL_OLD,
            lambda s, b: s.replace("</nav>", "</nav>" + eol + b, 1))

    css = '<link rel="stylesheet" href="css/mega-nav.css?v=%s">' % VERSION
    js = '<script src="js/mega-nav.js?v=%s" defer></script>' % VERSION
    if "css/mega-nav.css" in t:
        t = re.sub(r'<link rel="stylesheet" href="css/mega-nav\.css[^"]*">', css, t)
    elif "</head>" in t:
        i = t.index("</head>")
        t = t[:i] + "    " + css + eol_at(t, i) + t[i:]
    else:  # a few legacy pages never close <head>; the link still lands in the head, before <body>
        i = t.index("<body")
        t = t[:i] + css + eol_at(t, i) + t[i:]
    if "js/mega-nav.js" in t:
        t = re.sub(r'<script src="js/mega-nav\.js[^"]*" defer></script>', js, t)
    else:
        i = t.index("</body>")
        t = t[:i] + js + eol_at(t, i) + t[i:]

    # Design system v2 (css/theme.css + js/theme.js) must load after every other
    # stylesheet, so it goes last in <head>; the script goes right after mega-nav.js.
    tcss = '<link rel="stylesheet" href="css/theme.css?v=%s">' % THEME_VERSION
    tjs = '<script src="js/theme.js?v=%s" defer></script>' % THEME_VERSION
    t = re.sub(r'[ \t]*<link rel="stylesheet" href="css/theme\.css[^"]*">\r?\n?', "", t)
    if "</head>" in t:
        i = t.index("</head>")
        t = t[:i] + "    " + tcss + eol_at(t, i) + t[i:]
    else:
        i = t.index("<body")
        t = t[:i] + tcss + eol_at(t, i) + t[i:]
    if "js/theme.js" in t:
        t = re.sub(r'<script src="js/theme\.js[^"]*" defer></script>', tjs, t)
    else:
        i = t.index(js) + len(js)
        t = t[:i] + eol_at(t, i) + tjs + t[i:]
    return t


def main():
    check = "--check" in sys.argv
    files = sorted(glob.glob(os.path.join(ROOT, "*.html")) + glob.glob(os.path.join(ROOT, "templates", "*.html")))
    changed, skipped = [], []
    for f in files:
        with open(f, encoding="utf8", newline="") as fh:
            old = fh.read()
        new = process(old)
        rel = os.path.relpath(f, ROOT)
        if new == old:
            if '<nav class="mk-nav"' not in old:
                skipped.append(rel)
            continue
        changed.append(rel)
        if not check:
            with open(f, "w", encoding="utf8", newline="") as fh:
                fh.write(new)
    print("%s %d file(s)" % ("would change" if check else "updated", len(changed)))
    if skipped:
        print("no .mk-nav (left alone): " + ", ".join(skipped))
    if check and changed:
        print("out of date:\n  " + "\n  ".join(changed))
        sys.exit(1)


if __name__ == "__main__":
    main()