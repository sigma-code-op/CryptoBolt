#!/usr/bin/env python3
"""Annotated candlestick diagrams for the Trading Course Pro playbooks.

Each playbook gets TWO charts drawn from made-up prices that match the worked example in the lesson:
a setup that works and the same setup failing. Used by course_pro_content.py. Pure inline SVG (no images,
no external files), so it is protected by the same paywall as the lesson text.
"""
import random

UP, DN, TXT, DIM, BG = '#14d38a', '#ff6b6b', '#e6f0ee', '#8da1a6', '#0d1317'
ENTRY, STOP, TGT, ZONE = '#4fd8e8', '#ff6b6b', '#14d38a', '#7c9cff'


def candles_from_closes(closes, start_open, seed, wick=(0.25, 0.8), overrides=None):
    """Build OHLC from a path of closes. overrides: {index: dict(h=.., l=.., o=..)} to pin key candles."""
    rnd = random.Random(seed)
    out, prev = [], start_open
    for i, c in enumerate(closes):
        o = prev
        h = max(o, c) + rnd.uniform(*wick)
        l = min(o, c) - rnd.uniform(*wick)
        ov = (overrides or {}).get(i, {})
        o = ov.get('o', o)
        h = ov.get('h', max(h, o, c))
        l = ov.get('l', min(l, o, c))
        out.append((o, h, l, c))
        prev = c
    return out


def chart(candles, *, title, lines=(), zones=(), marks=(), caption='', ok=True):
    """lines: (price, label, color)  zones: (p1, p2, label)  marks: (candle_index, price, text, anchor 'above'|'below')"""
    W, H = 600, 340
    left, right, top, bot = 14, 168, 34, 22
    plot_w, plot_h = W - left - right, H - top - bot
    prices = [x for c in candles for x in c[1:3]] + [p for p, _, _ in lines] + [z for a, b, _ in zones for z in (a, b)]
    lo, hi = min(prices) - 3.0, max(prices) + 1.6
    y = lambda p: top + (hi - p) / (hi - lo) * plot_h
    n = len(candles)
    step = plot_w / n
    bw = max(4, step * 0.58)
    x = lambda i: left + step * (i + 0.5)
    s = [f'<svg viewBox="0 0 {W} {H}" class="cp-svg" role="img" aria-labelledby="t{abs(hash(title)) % 99999}">',
         f'<title id="t{abs(hash(title)) % 99999}">{title}. {caption}</title>',
         f'<rect x="0" y="0" width="{W}" height="{H}" rx="12" fill="{BG}" stroke="#25323a"/>',
         f'<text x="{left}" y="22" fill="{UP if ok else DN}" font-size="15" font-weight="700">{"WORKS" if ok else "FAILS"}</text>'
         f'<text x="{left + 62}" y="22" fill="{TXT}" font-size="15" font-weight="600">{title}</text>']
    for a, b, label in zones:
        s.append(f'<rect x="{left}" y="{y(max(a, b)):.1f}" width="{plot_w}" height="{abs(y(a) - y(b)):.1f}" fill="{ZONE}" opacity="0.14"/>')
        s.append(f'<text x="{left + 8}" y="{y(max(a, b)) - 5:.1f}" fill="{ZONE}" font-size="13" font-weight="600">{label}</text>')
    for p, label, col in lines:
        s.append(f'<line x1="{left}" x2="{left + plot_w}" y1="{y(p):.1f}" y2="{y(p):.1f}" stroke="{col}" stroke-width="1.6" stroke-dasharray="6 5"/>')
        s.append(f'<text x="{left + plot_w + 8}" y="{y(p) + 5:.1f}" fill="{col}" font-size="14" font-weight="700">{label}</text>')
    for i, (o, h, l, c) in enumerate(candles):
        col = UP if c >= o else DN
        s.append(f'<line x1="{x(i):.1f}" x2="{x(i):.1f}" y1="{y(h):.1f}" y2="{y(l):.1f}" stroke="{col}" stroke-width="1.6"/>')
        top_y, body_h = y(max(o, c)), max(1.6, abs(y(o) - y(c)))
        s.append(f'<rect x="{x(i) - bw / 2:.1f}" y="{top_y:.1f}" width="{bw:.1f}" height="{body_h:.1f}" fill="{col}"/>')
    for i, price, text, where in marks:
        cx, cy = x(i), y(price)
        dy = -26 if where == 'above' else 46
        ty = cy + dy
        s.append(f'<line x1="{cx:.1f}" x2="{cx:.1f}" y1="{cy + (-6 if where == "above" else 6):.1f}" y2="{ty + (6 if where == "above" else -15):.1f}" stroke="{TXT}" stroke-width="1.2"/>')
        anchor = 'middle'
        tx = min(max(cx, left + 40), left + plot_w - 40)
        s.append(f'<text x="{tx:.1f}" y="{ty:.1f}" fill="{TXT}" font-size="14" font-weight="700" text-anchor="{anchor}">{text}</text>')
    s.append('</svg>')
    cap = f'<figcaption>{caption}</figcaption>' if caption else ''
    return f'<figure class="cp-fig">{"".join(s)}{cap}</figure>'


def check(cond, msg):
    if not cond:
        raise AssertionError('diagram data check failed: ' + msg)


# ------------------------------------------------------------------ 1. trend pullback (entry 100, stop 97, targets 103 / 106)
_trend_pre = [90, 91.2, 90.4, 92, 93.4, 95, 94.4, 96.6, 98.2, 99.6, 101.1, 102.4, 101.2, 99.8, 98.7, 98.2]
_trend_entry = [100.0]
_trend_win = [101.0, 102.1, 101.6, 103.6, 104.6, 105.6, 106.4]
_trend_fail = [99.2, 98.3, 97.0, 95.8, 94.9]


def trend_pair():
    ov = {len(_trend_pre): dict(o=98.3, l=97.8, h=100.3)}
    win = candles_from_closes(_trend_pre + _trend_entry + _trend_win, 89, 11, overrides={**ov, 22: dict(h=106.2), 11: dict(h=103.0)})
    fail = candles_from_closes(_trend_pre + _trend_entry + _trend_fail, 89, 11, overrides={**ov, 11: dict(h=103.0), 18: dict(l=96.6)})
    ei = len(_trend_pre)
    check(min(c[2] for c in win[12:ei + 1]) >= 97.2, 'trend win pullback low must stay above the stop')
    check(win[-1][1] >= 106, 'trend win reaches target')
    check(min(c[2] for c in fail[ei + 1:]) <= 97, 'trend fail hits the stop')
    common_lines = [(100, 'Entry 100', ENTRY), (97, 'Stop 97', STOP)]
    a = chart(win, title='Trend pullback, long', ok=True,
              lines=common_lines + [(103, 'Target 1: 103', TGT), (106, 'Target 2: 106', TGT)], zones=[(96.5, 98.5, 'Pullback area')],
              marks=[(ei, 98.3, 'Entry candle closes up', 'below')],
              caption='Uptrend, a calm pullback into the old breakout area, then a candle closing back up. Stop sits under the pullback low (1R risk); target 2 is +2R.')
    b = chart(fail, title='Trend pullback, long', ok=False,
              lines=common_lines + [(103, 'Target 1: 103', TGT)], zones=[(96.5, 98.5, 'Pullback area')],
              marks=[(ei, 98.3, 'Same entry', 'below')],
              caption='Same setup, but the pullback keeps going and breaks the pullback low. The stop is hit: a normal -1R loss. This is the trend ending, which is why the stop exists.')
    return a, b


# ------------------------------------------------------------------ 2. range reaction (support 99, resistance 109, entry 100, stop 98, targets 104 / 109)
_range_pre = [104, 106.5, 108.5, 107.4, 105.2, 102.8, 100.6, 99.8, 101.6, 104, 106.8, 108.4, 107.4, 105.4, 103, 101, 100.2]
_range_entry = [100.0]
_range_win = [101.8, 103.2, 104.4, 106.0, 107.5, 108.7]
_range_fail = [99.0, 98.0, 96.6, 95.4, 94.6]


def range_pair():
    ei = len(_range_pre)
    ov = {ei: dict(o=99.6, l=98.4, h=100.4)}
    win = candles_from_closes(_range_pre + _range_entry + _range_win, 103, 5, overrides={**ov, 7: dict(l=99.2), 1: dict(h=107.6), 11: dict(h=109.1)})
    fail = candles_from_closes(_range_pre + _range_entry + _range_fail, 103, 5, overrides={**ov, 7: dict(l=99.2), 11: dict(h=109.1), ei + 2: dict(l=97.4)})
    check(min(c[2] for c in win[ei + 1:]) > 98.0, 'range win stays above stop')
    check(any(c[1] >= 104 for c in win[ei + 1:]), 'range win reaches target 1')
    check(min(c[2] for c in fail[ei + 1:]) <= 98, 'range fail hits stop')
    lines = [(100, 'Entry 100', ENTRY), (98, 'Stop 98', STOP), (104, 'Target 1: 104', TGT)]
    zones = [(98.9, 99.7, 'Support'), (108.7, 109.5, 'Resistance')]
    a = chart(win, title='Range reaction at support', ok=True, lines=lines, zones=zones,
              marks=[(ei, 98.4, 'Wick below, close back inside', 'below')],
              caption='Price wicks under support and closes back inside the range. Stop under the wick (1R risk), first target in the middle of the range (+2R), second at the opposite edge.')
    b = chart(fail, title='Range reaction at support', ok=False, lines=lines, zones=zones,
              marks=[(ei, 98.4, 'Same entry', 'below')],
              caption='Same setup, but support finally breaks and price closes below the range. The stop is hit for -1R. After several touches the level is weaker, not stronger.')
    return a, b


# ------------------------------------------------------------------ 3. breakout + retest (level 99, entry 100, stop 98, target 106)
_bo_pre = [95.2, 96.8, 95.4, 97.6, 96.2, 98.4, 96.9, 97.8, 95.8, 98.0, 96.5, 98.3, 97.1]
_bo_break = [101.8]
_bo_retest = [101.0, 100.1, 99.6]
_bo_entry = [100.0]
_bo_win = [101.6, 103.0, 102.4, 104.6, 105.5, 106.4]
_bo_fail = [99.4, 98.2, 97.0, 96.2]


def breakout_pair():
    bi = len(_bo_pre)
    ei = bi + 1 + len(_bo_retest)
    ov = {bi: dict(h=102.2), bi + 3: dict(l=98.9), ei: dict(o=99.5, l=99.2, h=100.5)}
    base = _bo_pre + _bo_break + _bo_retest + _bo_entry
    win = candles_from_closes(base + _bo_win, 95.4, 9, overrides={**ov, len(base) + 5: dict(h=106.3)})
    fail = candles_from_closes(base + _bo_fail, 95.4, 9, overrides={**ov, len(base) + 2: dict(l=97.4)})
    check(min(c[2] for c in win[ei + 1:]) > 98.0, 'breakout win stays above stop')
    check(win[-1][1] >= 106, 'breakout win reaches target')
    check(min(c[2] for c in fail[ei + 1:]) <= 98, 'breakout fail hits stop')
    lines = [(100, 'Entry 100', ENTRY), (98, 'Stop 98', STOP), (106, 'Target: 106', TGT)]
    zones = [(98.7, 99.4, 'Old resistance')]
    a = chart(win, title='Breakout and retest, long', ok=True, lines=lines, zones=zones,
              marks=[(bi, 102.2, 'Breakout close', 'above'), (ei, 99.2, 'Retest holds', 'below')],
              caption='A close above a level that held, a pullback that holds the level as support, then a candle closing up. Stop is back inside the old range (1R); the target is +3R.')
    b = chart(fail, title='Breakout and retest, long', ok=False, lines=lines, zones=zones,
              marks=[(bi, 102.2, 'Breakout close', 'above'), (ei, 99.2, 'Looks like a hold', 'below')],
              caption='Same picture at entry, but the retest fails and price falls back inside the old range. This is a failed (fake) breakout: -1R. Many breakouts fail, which is why size stays small.')
    return a, b


FIGS = {'trend': trend_pair(), 'range': range_pair(), 'breakout': breakout_pair()}

if __name__ == '__main__':
    for k, (a, b) in FIGS.items():
        print(k, len(a), len(b))