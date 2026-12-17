#!/usr/bin/env python3
"""Idempotent structured-data tidy-up. Run from the repo root: python3 scripts/seo-graph.py [--check]

What it does, on every indexable page:
  1. Merges duplicate WebPage nodes (a rich one plus an @id-only stub) into one node with a stable @id.
  2. Adds inLanguage and primaryImageOfPage (from og:image) to the WebPage node.
  3. Gives every calculator page a WebApplication node (free, browser-based, no ratings invented) and links
     it from the WebPage through mainEntity.
Preserves CRLF line endings. After running it, run `node scripts/build-csp.js` because the JSON-LD hashes in
each page's Content-Security-Policy change with the JSON-LD text.
"""
import re, glob, json, sys

ORIGIN = 'https://cryptobolt.io'
CHECK = '--check' in sys.argv
BLOCK = re.compile(r'[ \t]*<script type="application/ld\+json">(.*?)</script>[ \t]*(?:\r?\n)?', re.S)
SKIP_APP = {'crypto-calculators.html'}


def rd(f):
    return open(f, encoding='utf8', newline='').read()


def wr(f, s):
    open(f, 'w', encoding='utf8', newline='').write(s)


def types(n):
    t = n.get('@type')
    return t if isinstance(t, list) else [t]


def dump(node, nl):
    body = json.dumps(node, ensure_ascii=False, indent=2).replace('\n', nl + '    ')
    return '    <script type="application/ld+json">' + nl + '    ' + body + nl + '    </script>' + nl


def process(f):
    s = rd(f)
    if re.search(r'<meta[^>]+name="robots"[^>]*noindex', s, re.I):
        return s
    nl = '\r\n' if '\r\n' in s else '\n'
    slug = f[:-5]
    url = ORIGIN + ('/' if slug == 'index' else '/' + slug)
    blocks = []
    for m in BLOCK.finditer(s):
        try:
            blocks.append((m.start(), m.end(), json.loads(m.group(1))))
        except ValueError:
            return s
    pages = [b for b in blocks if isinstance(b[2], dict) and types(b[2]) == ['WebPage']]
    if not pages:
        return s
    og = re.search(r'<meta property="og:image" content="([^"]+)"', s)
    desc = re.search(r'<meta name="description" content="([^"]*)"', s)
    out = s
    edits = []  # (start, end, replacement)

    # 1. merge duplicate WebPage nodes
    keep = pages[0]
    for extra in pages[1:]:
        if extra[2].get('url') == keep[2].get('url') or not extra[2].get('url'):
            merged = dict(extra[2])
            merged.update(keep[2])
            keep = (keep[0], keep[1], merged)
            edits.append((extra[0], extra[1], ''))
    node = dict(keep[2])
    node.pop('@context', None)
    node = {'@context': 'https://schema.org', '@id': url + '#webpage', **{k: v for k, v in node.items() if k not in ('@context', '@id')}}
    node.setdefault('url', url)
    node.setdefault('inLanguage', 'en')
    if og and 'primaryImageOfPage' not in node:
        node['primaryImageOfPage'] = {'@type': 'ImageObject', 'url': og.group(1)}
    node.setdefault('publisher', {'@id': ORIGIN + '/#organization'})
    node.setdefault('isPartOf', {'@id': ORIGIN + '/#website'})

    # 3. calculator pages get a WebApplication node
    app_block = ''
    has_app = any(any(t in ('WebApplication', 'SoftwareApplication') for t in types(b[2])) for b in blocks if isinstance(b[2], dict))
    if 'calculator' in slug and f not in SKIP_APP and not has_app:
        h1 = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
        name = node.get('name') or re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h1.group(1))).strip()
        app = {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            '@id': url + '#app',
            'name': name,
            'url': url,
            'description': node.get('description') or (desc.group(1) if desc else name),
            'applicationCategory': 'FinanceApplication',
            'applicationSubCategory': 'Crypto calculator',
            'operatingSystem': 'Any (web browser)',
            'browserRequirements': 'Requires JavaScript',
            'isAccessibleForFree': True,
            'inLanguage': 'en',
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
            'publisher': {'@id': ORIGIN + '/#organization'},
        }
        node['mainEntity'] = {'@id': url + '#app'}
        app_block = dump(app, nl)

    edits.append((keep[0], keep[1], dump(node, nl) + app_block))
    for a, b, r in sorted(edits, key=lambda e: -e[0]):
        out = out[:a] + r + out[b:]
    return out


changed = []
for f in sorted(glob.glob('*.html')):
    s = rd(f)
    n = process(f)
    if n != s:
        changed.append(f)
        if not CHECK:
            wr(f, n)
print(('would change ' if CHECK else 'updated ') + str(len(changed)) + ' file(s)')
for f in changed:
    print('  ' + f)