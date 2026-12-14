#!/usr/bin/env python3
"""Idempotent SEO hardening pass. Run from repo root: python3 scripts/seo-extreme.py
- adds max-image-preview:large to indexable pages that lack it
- adds theme-color where missing
- adds BreadcrumbList JSON-LD to pages that lack one
- moves sitemap <lastmod> forward to a page's JSON-LD dateModified when that is newer
  (scripts/sync-sitemap-lastmod.py sets it from real content changes in git)
Preserves CRLF line endings."""
import re, glob, json, os
ORIGIN = 'https://cryptobolt.io'
def rd(f): return open(f, encoding='utf8', newline='').read()
def wr(f, s): open(f, 'w', encoding='utf8', newline='').write(s)

CRUMBS = {  # file -> [(name, path)] between Home and the page itself
 'bitcoin.html': [], 'ethereum.html': [], 'solana.html': [],
 'ai-crypto-research.html': [('AI research assistant', '/ai')],
 'crypto-paper-trading.html': [], 'crypto-trading-terminal.html': [],
 'editorial-policy.html': [('About', '/about')],
 'crypto-pro-tools.html': [], 'videos.html': [],
 'leverage-liquidation-explained-video.html': [('Videos', '/videos')],
 'order-book-explained-video.html': [('Videos', '/videos')],
 'paper-trading-how-it-works-video.html': [('Videos', '/videos')],
 'position-sizing-1-percent-rule-video.html': [('Videos', '/videos')],
}
SHORT = {'bitcoin.html': 'Bitcoin price', 'ethereum.html': 'Ethereum price', 'solana.html': 'Solana price',
         'crypto-paper-trading.html': 'Crypto paper trading', 'crypto-trading-terminal.html': 'Crypto trading terminal',
         'crypto-pro-tools.html': 'Pro tools', 'videos.html': 'Videos', 'editorial-policy.html': 'Editorial policy'}
changes = []
for f in sorted(glob.glob('*.html')):
    s = rd(f); o = s
    noindex = re.search(r'<meta[^>]+name="robots"[^>]*noindex', s, re.I)
    if not noindex:
        s = re.sub(r'(<meta name="robots" content=")([^"]*)(")',
                   lambda m: m.group(0) if 'max-image-preview' in m.group(2) else f'{m.group(1)}{m.group(2)}, max-image-preview:large{m.group(3)}', s, count=1)
        if 'name="theme-color"' not in s:
            s = s.replace('<meta name="viewport"', '<meta name="theme-color" content="#0b0e11">\r\n    <meta name="viewport"', 1) if '\r\n' in s else s.replace('<meta name="viewport"', '<meta name="theme-color" content="#0b0e11">\n    <meta name="viewport"', 1)
    if f in CRUMBS and '"BreadcrumbList"' not in s:
        t = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
        name = SHORT.get(f) or re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t.group(1))).strip()
        slug = f[:-5]
        items = [('CryptoBolt', '/')] + CRUMBS[f] + [(name, '/' + slug)]
        ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": i + 1, "name": n, "item": ORIGIN + (p if p != '/' else '/')} for i, (n, p) in enumerate(items)]}
        nl = '\r\n' if '\r\n' in s else '\n'
        tag = '    <script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>' + nl
        i = s.find('<script type="application/ld+json">')
        if i == -1: i = s.find('</head>')
        else: i = s.rfind(nl, 0, i) + len(nl)
        s = s[:i] + tag + s[i:]
    if s != o: wr(f, s); changes.append(f)
print('pages changed:', len(changes))

# sitemap lastmod sync
sm = rd('sitemap.xml'); n = 0
for f in glob.glob('*.html'):
    m = re.search(r'"dateModified":\s*"(\d{4}-\d{2}-\d{2})', rd(f))
    if not m: continue
    slug = f[:-5]; loc = ORIGIN + ('/' if slug == 'index' else '/' + slug)
    pat = re.compile(r'(<loc>' + re.escape(loc) + r'</loc>\s*<lastmod>)([^<]+)(</lastmod>)')
    mm = pat.search(sm)
    if mm and m.group(1) > mm.group(2):  # only move forward; see scripts/sync-sitemap-lastmod.py
        sm = pat.sub(lambda x: x.group(1) + m.group(1) + x.group(3), sm, 1); n += 1
wr('sitemap.xml', sm); print('sitemap lastmod synced:', n)