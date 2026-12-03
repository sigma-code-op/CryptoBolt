#!/usr/bin/env python3
"""Add the byline / review / disclosure box to calculators, tools, course lessons and video pages.

Articles get theirs from templates/post-template.html (build:blog). Run this AFTER any script that
regenerates the other pages (build-course.py, build-bot-pages.mjs, build-videos.py), because those
overwrite the block. Idempotent: pages that already have it are skipped.

  python3 scripts/add-trust-blocks.py            # review date = today
  python3 scripts/add-trust-blocks.py 2026-12-03 # or pass your own
"""
import datetime, glob, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
iso = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().isoformat()
d = datetime.date.fromisoformat(iso)
human = f"{d.day} {d.strftime('%B %Y')}"
MARK = '<!-- trust-block -->'

def kind(name):
    if name.endswith('-calculator.html') or name in ('crypto-backtester.html',):
        return 'tool'
    if name.startswith('course-') and name not in ('course-pro.html',):
        return 'lesson'
    if name.endswith('-video.html'):
        return 'video'
    if name in ('bitcoin.html', 'ethereum.html', 'solana.html'):
        return 'coin'
    return None

SUB = {
    'tool': 'The formulas on this page are recomputed by automated tests, and results are estimates for planning, not predictions. ',
    'lesson': 'This lesson is educational and does not promise profit. ',
    'video': 'This video page is educational and does not promise profit. ',
    'coin': 'Prices are read live from Binance and can be delayed or wrong; check the exchange before acting. ',
}

n = 0
for f in sorted(glob.glob(str(ROOT / '*.html'))):
    p = pathlib.Path(f)
    k = kind(p.name)
    if not k:
        continue
    s = open(p, encoding='utf-8', newline='').read()
    block = (
        f'{MARK}\r\n<div class="tr-page"><aside class="tr-box" aria-label="About this page">\r\n'
        f'<p class="tr-line"><strong>Written and maintained by <a href="about">Harman</a></strong>, founder and developer of CryptoBolt. '
        f'Last reviewed <time datetime="{iso}">{human}</time>.</p>\r\n'
        f'<p class="tr-sub">{SUB[k]}Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own '
        f'ebooks and course; neither changes what is written. See the <a href="editorial-policy">editorial policy</a>. '
        f'Found a mistake? <a href="contact">Tell us</a>.</p>\r\n</aside></div>\r\n'
    )
    if MARK in s:
        s2 = re.sub(re.escape(MARK) + r'.*?</aside></div>\r\n', lambda m: block, s, count=1, flags=re.S)
    else:
        if '</main>' not in s:
            continue
        s2 = s.replace('</main>', block + '</main>', 1)
    if s2 != s:
        open(p, 'w', encoding='utf-8', newline='').write(s2)
        n += 1
print(f'Trust block written to {n} pages (review date {iso}).')