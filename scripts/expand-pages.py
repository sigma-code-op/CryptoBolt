#!/usr/bin/env python3
"""Insert long-form guide sections into static pages. Idempotent via <!-- long:start --> ... <!-- long:end --> markers.
Pages in PAGES are inserted inside the first <article class="mk-article"> (before its </article>).
Pages in WRAPPED are inserted as their own <article class="mk-article"> just before <!-- trust-block --> (or </main>).
Pages in VIDEO are inserted before the closing </article> of <article class="cb-video">.
Run from project root: python3 scripts/expand-pages.py"""
import re, pathlib, importlib.util, glob
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES, WRAPPED, VIDEO = {}, {}, {}
for f in sorted(glob.glob(str(ROOT / 'scripts' / 'page_depth_*.py'))):
    spec = importlib.util.spec_from_file_location('m', f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    PAGES.update(getattr(m, 'PAGES', {})); WRAPPED.update(getattr(m, 'WRAPPED', {})); VIDEO.update(getattr(m, 'VIDEO', {}))
def wrap(h): return '<!-- long:start -->\r\n<div class="cb-longform">\r\n' + h.strip().replace('\n', '\r\n') + '\r\n</div>\r\n<!-- long:end -->\r\n'
def apply(slug, html, mode):
    p = ROOT / (slug + '.html'); s = p.read_text(encoding='utf8')
    s = re.sub(r'<(article class="mk-article"(?: id="in-depth")?|section class="ai-depth")>\r?\n<!-- long:start -->.*?<!-- long:end -->\r?\n</(?:article|section)>\r?\n', '', s, flags=re.S)  # drop old wrapper
    s = re.sub(r'<!-- long:start -->.*?<!-- long:end -->\r?\n?', '', s, flags=re.S)  # replace on re-run
    blk = wrap(html)
    if mode == 'page':
        i = s.find('<article class="mk-article"'); j = s.find('</article>', i)
        assert i != -1 and j != -1, slug
        s = s[:j] + blk + s[j:]
    elif mode == 'video':
        i = s.find('<article class="cb-video"'); j = s.find('</article>', i)
        assert i != -1 and j != -1, slug
        s = s[:j] + blk + s[j:]
    else:
        blk = ('<section class="ai-depth">\r\n' + blk + '</section>\r\n') if slug == 'ai' else ('<article class="mk-article">\r\n' + blk + '</article>\r\n')
        j = s.find('<!-- trust-block -->')
        if j == -1: j = s.rfind('</main>')
        assert j != -1, slug
        s = s[:j] + blk + s[j:]
    p.write_text(s, encoding='utf8', newline=''); print('ok', slug)
for k, v in PAGES.items(): apply(k, v, 'page')
for k, v in WRAPPED.items(): apply(k, v, 'wrapped')
# Watch pages (/...-video) stay lean on purpose: Google only indexes a video on a page that is mainly
# that one video, so the long-form text lives on the written guides instead. Re-running this script
# strips any long-form block from them; the text is kept in scripts/page_depth_video.py.
for k in VIDEO:
    p = ROOT / (k + '.html'); s = p.read_text(encoding='utf8')
    t = re.sub(r'<!-- long:start -->.*?<!-- long:end -->\r?\n?', '', s, flags=re.S)
    if t != s: p.write_text(t, encoding='utf8', newline=''); print('stripped long-form from', k)