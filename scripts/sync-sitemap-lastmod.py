#!/usr/bin/env python3
"""Set each sitemap <lastmod> to the date the page's *main content* last changed.

Google only trusts <lastmod> when it is consistently accurate, so this ignores edits to the
nav, footer, <head>, scripts and asset versions: it walks the page's git history and finds the
newest commit where at least MIN_WORDS words inside <main> changed. Uncommitted content edits
count as today. A lastmod is only ever moved forward, never back.

Usage (repo root, needs git and beautifulsoup4 + lxml):
    python3 scripts/sync-sitemap-lastmod.py          # update sitemap.xml
    python3 scripts/sync-sitemap-lastmod.py --check  # list changes, write nothing
Run it right before committing a content change."""
import datetime, difflib, os, re, subprocess, sys
from bs4 import BeautifulSoup

MIN_WORDS = 25
ORIGIN = 'https://cryptobolt.io'
TODAY = datetime.date.today().isoformat()


def git(*a):
    return subprocess.run(['git', *a], capture_output=True, text=True, encoding='utf8').stdout


def words(html):
    s = BeautifulSoup(html, 'lxml')
    m = s.find('main') or s.body
    if not m:
        return []
    for t in m(['script', 'style', 'nav', 'noscript']):
        t.decompose()
    return m.get_text(' ').split()


def material(a, b):
    if a == b:
        return False
    ops = difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
    return sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in ops if op != 'equal') >= MIN_WORDS


def content_date(f):
    prev, prev_date = words(open(f, encoding='utf8').read()), TODAY
    for line in git('log', '--format=%H %cs', '--', f).splitlines():
        h, d = line.split()
        old = words(git('show', f'{h}:{f}'))
        if material(old, prev):
            return prev_date
        prev, prev_date = old, d
    return prev_date


def main():
    check = '--check' in sys.argv
    sm = open('sitemap.xml', encoding='utf8', newline='').read()
    out, n = sm, 0
    for m in re.finditer(r'<loc>' + re.escape(ORIGIN) + r'/([^<]*)</loc>(\s*)<lastmod>([^<]+)</lastmod>', sm):
        slug, old = m.group(1), m.group(3)
        f = (slug or 'index') + '.html'
        if not os.path.exists(f):
            continue
        new = content_date(f)
        if new > old[:10]:
            n += 1
            print(f'{f}: {old} -> {new}')
            out = out.replace(m.group(0), m.group(0).replace(f'<lastmod>{old}</lastmod>', f'<lastmod>{new}</lastmod>'), 1)
    if not check and out != sm:
        open('sitemap.xml', 'w', encoding='utf8', newline='').write(out)
    print(f'{n} lastmod value(s) {"would change" if check else "updated"}.')


if __name__ == '__main__':
    main()