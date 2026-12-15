#!/usr/bin/env python3
"""Give hand-written blog cards the same section cover image the blog uses.

The home page and the calculator pages carry static "More from the blog"
cards whose cover is just one icon on an empty 128px box. build-blog.js
already gives every post a section cover (assets/blog-covers/<section>.webp);
this copies that cover onto any static card that links to a post.
Cards that link to tools keep their icon (theme.css turns it into a tile).
Idempotent: run it again after any page generator. Usage:
    python3 scripts/apply-blog-covers.py
"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def post_sections():
    out = {}
    for md in glob.glob(os.path.join(ROOT, 'posts', '*.md')):
        slug = os.path.basename(md)[:-3]
        m = re.search(r'^section:\s*(.+)$', open(md, encoding='utf-8').read(), re.M)
        if m:
            out[slug] = re.sub(r'[^a-z]', '-', m.group(1).strip().lower())
    return out

CARD = re.compile(r'(<a href="(?P<href>[^"]+)" class="mk-blog-card">\s*)'
                  r'<div class="mk-blog-cover" style="(?P<style>[^"]*)"><i data-lucide="[^"]+"[^>]*></i></div>')

def main():
    sections = post_sections()
    changed = []
    for path in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
        src = open(path, encoding='utf-8', newline='').read()
        def swap(m):
            slug = m.group('href').split('#')[0].split('?')[0].strip('/').removesuffix('.html')
            sec = sections.get(slug)
            if not sec or not os.path.exists(os.path.join(ROOT, 'assets', 'blog-covers', sec + '.webp')):
                return m.group(0)
            return (f'{m.group(1)}<div class="mk-blog-cover mk-blog-cover-img" style="{m.group("style")}">'
                    f'<img src="assets/blog-covers/{sec}.webp" alt="" width="720" height="378" loading="lazy" decoding="async"></div>')
        out = CARD.sub(swap, src)
        if out != src:
            open(path, 'w', encoding='utf-8', newline='').write(out)
            changed.append(os.path.basename(path))
    print(f'{len(changed)} page(s) updated' + (': ' + ', '.join(changed) if changed else ''))

if __name__ == '__main__':
    main()