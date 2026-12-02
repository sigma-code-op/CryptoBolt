#!/usr/bin/env python3
"""Bump the ?v= cache-busting number on the CSS bundles in every HTML page.

  python3 scripts/bump-css-version.py            # uses today's date, e.g. 20261130
  python3 scripts/bump-css-version.py 20261201   # or pass your own number

Run it AFTER `npm run build:css-bundle` (which regenerates css/dist/*.css) so phones and browsers that
cached the old CSS download the new file. Only touches links like css/dist/bundle-marketing.css?v=123.
"""
import datetime
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ver = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().strftime('%Y%m%d')
pat = re.compile(r'(css/dist/bundle-(?:marketing|home|ai)\.css\?v=)\d+')
changed = 0
for f in [*ROOT.glob('*.html'), *ROOT.glob('templates/*.html')]:
    s = open(f, encoding='utf-8', newline='').read()
    n = pat.sub(lambda m: m.group(1) + ver, s)
    if n != s:
        open(f, 'w', encoding='utf-8', newline='').write(n)
        changed += 1
print(f'Set css bundle version to {ver} in {changed} HTML files.')