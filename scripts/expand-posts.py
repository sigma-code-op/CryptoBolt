#!/usr/bin/env python3
"""Insert long-form depth sections into posts/*.md. Idempotent: skips a post if its first new heading is already present.
Run from project root: python3 scripts/expand-posts.py   then: node scripts/build-blog.js"""
import re, pathlib, importlib.util, glob, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
DEPTH = {}
for f in sorted(glob.glob(str(ROOT / 'scripts' / 'post_depth_*.py'))):
    spec = importlib.util.spec_from_file_location('m', f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    DEPTH.update(m.DEPTH)
for slug, (anchor, md) in DEPTH.items():
    p = ROOT / 'posts' / (slug + '.md')
    raw = p.read_bytes().decode('utf8'); crlf = '\r\n' in raw
    s = raw.replace('\r\n', '\n')
    md = md.strip('\n')
    first = re.search(r'^## .*$', md, re.M).group(0)
    if first in s:
        print('skip', slug); continue
    i = s.rfind('\n' + anchor)
    block = md + '\n\n'
    s = (s[:i + 1] + block + s[i + 1:]) if i != -1 else (s.rstrip('\n') + '\n\n' + md + '\n')
    if crlf: s = s.replace('\n', '\r\n')
    p.write_bytes(s.encode('utf8')); print('ok', slug)