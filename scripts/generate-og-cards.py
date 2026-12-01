#!/usr/bin/env python3
"""
CryptoBolt: generate the page-level social preview cards (1200x630) that mirror the
Figma file "CryptoBolt - Mobile Terminal & Social Cards" (page "Social Cards").

  pip install pillow
  FONT_DIR=/path/to/fonts python3 scripts/generate-og-cards.py

Writes assets/og/<slug>.png for: home, terminal, ai-research, paper-trading,
liquidation-calculator, bitcoin, ethereum, solana.
(Per-article cards come from scripts/generate-og-images.py.)

Fonts (all OFL, not bundled): put these in FONT_DIR, or the script falls back to DejaVu.
  SpaceGrotesk[wght].ttf, Inter[opsz,wght].ttf, JetBrainsMono-Regular.ttf, JetBrainsMono-Bold.ttf

Everything is drawn at 2x and downsampled for smooth edges.
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "og")
FONT_DIR = os.environ.get("FONT_DIR", os.path.join(os.path.dirname(__file__), "fonts"))
S = 2  # supersampling factor
W, H = 1200, 630

BG, PANEL, PANEL2 = "#0a0b0f", "#12141b", "#151822"
LINE, GREEN, RED = "#97b1b7", "#14d38a", "#ff4d6a"
CYAN, AMBER, TEXT, DIM = "#4fd8e8", "#ffb020", "#eaf3f1", "#8da1a6"
CHART_BG = "#0d1016"
UP = [40, 44, 41, 52, 49, 60, 57, 68, 64, 76, 72, 83, 80, 92, 88, 100]


def rgb(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(round(a * 255)))


def _set_weight(f, wght):
    """Set the wght axis on a variable font; other axes (e.g. opsz) keep a sensible value.
    Static fonts raise on get_variation_axes(), which we ignore."""
    try:
        axes = f.get_variation_axes()
    except Exception:
        return
    vals = []
    for a in axes:
        name = a["name"].decode() if isinstance(a["name"], bytes) else str(a["name"])
        if "eight" in name:
            vals.append(max(a["minimum"], min(a["maximum"], wght)))
        else:
            vals.append(max(a["minimum"], min(a["maximum"], 14)))
    f.set_variation_by_axes(vals)


_cache = {}


def font(kind, size, weight=None):
    """kind: grotesk | inter | mono ; weight: wght value for variable fonts, or 'bold' for mono."""
    key = (kind, size, weight)
    if key in _cache:
        return _cache[key]
    px = int(round(size * S))
    f = None
    try:
        if kind == "grotesk":
            f = ImageFont.truetype(os.path.join(FONT_DIR, "SpaceGrotesk[wght].ttf"), px)
            _set_weight(f, weight or 700)
        elif kind == "inter":
            f = ImageFont.truetype(os.path.join(FONT_DIR, "Inter[opsz,wght].ttf"), px)
            _set_weight(f, weight or 400)
        else:
            name = "JetBrainsMono-Bold.ttf" if weight == "bold" else "JetBrainsMono-Regular.ttf"
            f = ImageFont.truetype(os.path.join(FONT_DIR, name), px)
            _set_weight(f, 700 if weight == "bold" else 400)
    except OSError:
        path = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf" % ("-Bold" if (weight in ("bold",) or (isinstance(weight, int) and weight >= 600)) else "")
        try:
            f = ImageFont.truetype(path, px)
        except OSError:
            f = ImageFont.load_default()
    _cache[key] = f
    return f


class Canvas:
    def __init__(self):
        self.img = Image.new("RGBA", (W * S, H * S), rgb(BG))

    # ---- primitives (coordinates in 1x units) ----
    def _layer(self):
        return Image.new("RGBA", self.img.size, (0, 0, 0, 0))

    def rrect(self, x, y, w, h, r, fill=None, stroke=None, sw=1):
        lay = self._layer()
        d = ImageDraw.Draw(lay)
        box = (x * S, y * S, (x + w) * S - 1, (y + h) * S - 1)
        d.rounded_rectangle(box, radius=r * S, fill=fill, outline=stroke, width=int(sw * S) if stroke else 0)
        self.img.alpha_composite(lay)

    def ellipse(self, x, y, w, h, fill):
        lay = self._layer()
        ImageDraw.Draw(lay).ellipse((x * S, y * S, (x + w) * S, (y + h) * S), fill=fill)
        self.img.alpha_composite(lay)

    def glow(self, x, y, d, color, alpha, blur):
        lay = self._layer()
        ImageDraw.Draw(lay).ellipse((x * S, y * S, (x + d) * S, (y + d) * S), fill=rgb(color, alpha))
        lay = lay.filter(ImageFilter.GaussianBlur(blur * S))
        self.img.alpha_composite(lay)

    def poly(self, pts, fill):
        lay = self._layer()
        ImageDraw.Draw(lay).polygon([(px * S, py * S) for px, py in pts], fill=fill)
        self.img.alpha_composite(lay)

    def line(self, pts, fill, width):
        lay = self._layer()
        d = ImageDraw.Draw(lay)
        sp = [(px * S, py * S) for px, py in pts]
        d.line(sp, fill=fill, width=int(width * S), joint="curve")
        r = width * S / 2
        for px, py in (sp[0], sp[-1]):
            d.ellipse((px - r, py - r, px + r, py + r), fill=fill)
        self.img.alpha_composite(lay)

    def text(self, x, top, s, f, fill, lh=None, anchor="l", tracking=0.0):
        """Draw text so that its line box (height lh, default font height) starts at `top`, like Figma."""
        asc, desc = f.getmetrics()
        base_h = (asc + desc) / S
        lh = lh or base_h
        baseline = (top + (lh - base_h) / 2) * S + asc
        d = ImageDraw.Draw(self.img)
        if anchor == "r":
            x = x - self.tw(s, f, tracking)
        if tracking:
            cx = x * S
            for ch in s:
                d.text((cx, baseline), ch, font=f, fill=fill, anchor="ls")
                cx += d.textlength(ch, font=f) + tracking * S
        else:
            d.text((x * S, baseline), s, font=f, fill=fill, anchor="ls")

    def tw(self, s, f, tracking=0.0):
        d = ImageDraw.Draw(self.img)
        return d.textlength(s, font=f) / S + tracking * len(s)

    def lh(self, f):
        asc, desc = f.getmetrics()
        return (asc + desc) / S

    def wrap(self, s, f, max_w):
        lines, cur = [], ""
        for word in s.split():
            trial = (cur + " " + word).strip()
            if self.tw(trial, f) <= max_w:
                cur = trial
            else:
                lines.append(cur)
                cur = word
        lines.append(cur)
        return lines

    def save(self, path):
        out = self.img.convert("RGB").resize((W, H), Image.LANCZOS)
        out.save(path, optimize=True)


# ---------------- reusable pieces ----------------
def pill(c, x, y, label, color, mono=False):
    f = font("mono", 15, "bold") if mono else font("inter", 15, 600)
    w = c.tw(label, f) + 24
    h = c.lh(f) + 10
    c.rrect(x, y, w, h, h / 2, fill=rgb(color, 0.14), stroke=rgb(color, 0.5), sw=1)
    c.text(x + 12, y + 5, label, f, rgb(color))
    return w, h


def chart(c, x, y, w, h, color=GREEN):
    c.rrect(x, y, w, h, 12, fill=rgb(CHART_BG))
    for i in range(1, 4):
        yy = y + i * h / 4
        c.line([(x + 6, yy), (x + w - 6, yy)], rgb(LINE, 0.1), 1)
    mn, mx = min(UP), max(UP)
    pts = []
    for i, v in enumerate(UP):
        px = x + i * (w / (len(UP) - 1))
        py = y + h - 12 - ((v - mn) / (mx - mn)) * (h - 28)
        pts.append((px, py))
    c.line(pts, rgb(color), 3)


def price_row(c, x, y, w, sym, price, chg, color):
    c.text(x, y, sym, font("mono", 18, "bold"), rgb(DIM))
    c.text(x, y + 26, price, font("mono", 40, "bold"), rgb(color))
    pf = font("mono", 15, "bold")
    pw = c.tw(chg, pf) + 24
    pill(c, x + w - pw, y + 25, chg, color, mono=True)
    return 79


def panel(c, x, y, w, h):
    c.rrect(x, y, w, h, 20, fill=rgb(PANEL), stroke=rgb(LINE, 0.22), sw=1)


# ---------------- visuals (x,y = panel top-left) ----------------
def v_home(c, x, y, w):
    rows = [("Live prices", "BTC, ETH, SOL and more, streaming", CYAN),
            ("Paper trading", "Practice futures with simulated funds", GREEN),
            ("AI research", "Reports with sources and timestamps", AMBER)]
    cy = y
    for a, b, col in rows:
        c.rrect(x, cy, w, 90, 18, fill=rgb(PANEL), stroke=rgb(LINE, 0.22), sw=1)
        c.rrect(x + 20, cy + 19, 52, 52, 12, fill=rgb(col, 0.16), stroke=rgb(col, 0.5), sw=1)
        c.ellipse(x + 20 + 18, cy + 19 + 18, 16, 16, rgb(col))
        c.text(x + 88, cy + 19, a, font("inter", 24, 700), rgb(TEXT))
        c.text(x + 88, cy + 19 + 33, b, font("inter", 16, 400), rgb(DIM))
        cy += 104


def v_terminal(c, x, y, w):
    panel(c, x, y, w, 411)
    ix, iw, cy = x + 22, w - 44, y + 22
    cy += price_row(c, ix, cy, iw, "BTC/USDT", "67,412.50", "+2.31%", GREEN) + 14
    chart(c, ix, cy, iw, 170)
    cy += 170 + 14
    for a, b, col in (("67,412.5", "0.730", GREEN), ("67,418.0", "0.412", RED)):
        c.rrect(ix, cy, iw, 38, 8, fill=rgb(col, 0.08))
        f = font("mono", 17)
        c.text(ix + 10, cy + 8, a, f, rgb(col))
        c.text(ix + iw - 10, cy + 8, b, f, rgb(TEXT), anchor="r")
        cy += 38 + 14


def v_ai(c, x, y, w):
    panel(c, x, y, w, 303)
    ix, iw, cy = x + 22, w - 44, y + 22
    c.text(ix, cy + 2, "AI research · BTC", font("inter", 22, 700), rgb(TEXT))
    pf = font("inter", 15, 600)
    pw = c.tw("Report", pf) + 24
    pill(c, ix + iw - pw, cy + 1, "Report", CYAN)
    cy += 30 + 14
    for a, b in (("Market data", "12:04 UTC"), ("Indicators", "RSI · MACD · funding"), ("News items", "6 sources")):
        c.rrect(ix, cy, iw, 48, 12, fill=rgb(PANEL2))
        c.line([(ix + 14, cy + 25), (ix + 19, cy + 30), (ix + 28, cy + 19)], rgb(GREEN), 2.6)
        c.text(ix + 48, cy + 12, a, font("inter", 19, 600), rgb(TEXT))
        c.text(ix + iw - 14, cy + 15, b, font("mono", 15), rgb(DIM), anchor="r")
        cy += 48 + 14
    w1, _ = pill(c, ix, cy, "Measured data", CYAN)
    pill(c, ix + w1 + 10, cy, "AI interpretation", AMBER)


def v_paper(c, x, y, w):
    panel(c, x, y, w, 411)
    ix, iw, cy = x + 22, w - 44, y + 22
    t = "BTCUSDT Long"
    tf = font("inter", 22, 700)
    c.text(ix, cy + 2, t, tf, rgb(TEXT))
    px = ix + c.tw(t, tf) + 10
    pill(c, px, cy + 1, "10x", AMBER, mono=True)
    pf = font("inter", 15, 600)
    pw = c.tw("Paper", pf) + 24
    pill(c, ix + iw - pw, cy + 1, "Paper", CYAN)
    cy += 30 + 14
    c.text(ix, cy, "Unrealized PnL", font("inter", 15), rgb(DIM))
    c.text(ix, cy + 18, "+$578.10", font("mono", 52, "bold"), rgb(GREEN))
    cy += 89 + 14
    chart(c, ix, cy, iw, 110)
    cy += 110 + 14
    for a, b in (("Entry", "65,100.0"), ("Mark", "67,412.5"), ("Liq. price", "59,240.0")):
        c.text(ix, cy, a, font("inter", 17), rgb(DIM))
        c.text(ix + iw, cy, b, font("mono", 17), rgb(RED if a == "Liq. price" else TEXT), anchor="r")
        cy += 21 + 14


def v_calc(c, x, y, w):
    panel(c, x, y, w, 431)
    ix, iw, cy = x + 22, w - 44, y + 22
    c.text(ix, cy, "Position", font("inter", 20, 700), rgb(TEXT))
    cy += 24 + 14
    for a, b in (("Entry price", "67,000"), ("Leverage", "20x"), ("Side", "Long")):
        c.rrect(ix, cy, iw, 56, 12, fill=rgb(PANEL2), stroke=rgb(LINE, 0.18), sw=1)
        c.text(ix + 16, cy + 17, a, font("inter", 18), rgb(DIM))
        c.text(ix + iw - 16, cy + 15, b, font("mono", 20, "bold"), rgb(TEXT), anchor="r")
        cy += 56 + 14
    c.rrect(ix, cy, iw, 146, 14, fill=rgb(RED, 0.1), stroke=rgb(RED, 0.5), sw=1)
    c.text(ix + 18, cy + 16, "Liquidation price", font("inter", 16), rgb(DIM))
    c.text(ix + 18, cy + 40, "63,830.00", font("mono", 42, "bold"), rgb(RED))
    c.text(ix + 18, cy + 108, "4.73% below entry", font("mono", 16), rgb(DIM))


def v_fields(title, rows, out_label, out_value, out_sub, color):
    def draw(c, x, y, w):
        panel(c, x, y, w, 431)
        ix, iw, cy = x + 22, w - 44, y + 22
        c.text(ix, cy, title, font("inter", 20, 700), rgb(TEXT))
        cy += 24 + 14
        for a, b in rows:
            c.rrect(ix, cy, iw, 56, 12, fill=rgb(PANEL2), stroke=rgb(LINE, 0.18), sw=1)
            c.text(ix + 16, cy + 17, a, font("inter", 18), rgb(DIM))
            c.text(ix + iw - 16, cy + 15, b, font("mono", 20, "bold"), rgb(TEXT), anchor="r")
            cy += 56 + 14
        c.rrect(ix, cy, iw, 146, 14, fill=rgb(color, 0.1), stroke=rgb(color, 0.5), sw=1)
        c.text(ix + 18, cy + 16, out_label, font("inter", 16), rgb(DIM))
        c.text(ix + 18, cy + 40, out_value, font("mono", 42, "bold"), rgb(color))
        c.text(ix + 18, cy + 108, out_sub, font("mono", 16), rgb(DIM))
    return draw


def v_hub(c, x, y, w):
    panel(c, x, y, w, 431)
    ix, iw, cy = x + 22, w - 44, y + 22
    for name, tag in (("Liquidation price", "Risk"), ("Position size", "Sizing"), ("Futures profit & ROE", "Reward"), ("Funding fee", "Carry")):
        c.rrect(ix, cy, iw, 80, 14, fill=rgb(PANEL2), stroke=rgb(LINE, 0.18), sw=1)
        c.text(ix + 18, cy + 26, name, font("inter", 22, 700), rgb(TEXT))
        c.text(ix + iw - 18, cy + 28, tag, font("mono", 18, "bold"), rgb(GREEN), anchor="r")
        cy += 80 + 16


def v_live(name, sym, price, chg, col, vol):
    def draw(c, x, y, w):
        panel(c, x, y, w, 411)
        ix, iw, cy = x + 22, w - 44, y + 22
        cy += price_row(c, ix, cy, iw, sym, price, chg, col) + 14
        chart(c, ix, cy, iw, 230, col)
        cy += 230 + 14
        w1, _ = pill(c, ix, cy, vol, CYAN, mono=True)
        pill(c, ix + w1 + 10, cy, "Fear & Greed 64", AMBER)
    return draw


CARDS = [
    # slug, eyebrow, title, subtitle, visual, panel_w, panel_h
    ("home", "Free crypto terminal", "Live charts, paper trading & AI research",
     "One screen for prices, practice futures and data-grounded AI analysis.", v_home, 420, 298),
    ("terminal", "Trading terminal", "Charts, order book & indicators in one view",
     "Interval, indicator and compare tools with a live order book.", v_terminal, 440, 411),
    ("ai-research", "Crypto AI research", "Research Bitcoin & altcoins with grounded data",
     "Every report shows its sources, timestamps and indicators.", v_ai, 440, 303),
    ("paper-trading", "Paper trading", "Practice crypto futures with zero risk",
     "Simulated funds, per-coin leverage limits and live prices.", v_paper, 440, 411),
    ("liquidation-calculator", "Free tool", "Liquidation price calculator",
     "Check how far price can move against a futures position.", v_calc, 440, 431),
    ("bitcoin", "Bitcoin (BTC)", "Bitcoin price today",
     "Live BTC/USDT, funding rate and open interest.",
     v_live("btc", "BTC/USDT", "67,412.50", "+2.31%", GREEN, "24h Vol 1.2B"), 440, 411),
    ("ethereum", "Ethereum (ETH)", "Ethereum price today",
     "Live ETH/USDT, funding rate and open interest.",
     v_live("eth", "ETH/USDT", "3,305.40", "+1.84%", GREEN, "24h Vol 640M"), 440, 411),
    ("solana", "Solana (SOL)", "Solana price today",
     "Live SOL/USDT, funding rate and open interest.",
     v_live("sol", "SOL/USDT", "151.92", "+3.07%", GREEN, "24h Vol 210M"), 440, 411),
    ("position-size-calculator", "Free tool", "Position size calculator",
     "Size a crypto trade from your risk, entry and stop-loss.",
     v_fields("Trade", (("Balance", "5,000"), ("Risk", "1%"), ("Stop-loss", "63,700")), "Position size", "0.0385 BTC", "$50 at risk · $2,500 notional", GREEN), 440, 431),
    ("crypto-profit-calculator", "Free tool", "Crypto futures profit calculator",
     "Net PnL, ROE and fees for a leveraged long or short.",
     v_fields("Trade", (("Entry", "60,000"), ("Exit", "63,000"), ("Leverage", "10x")), "Net profit", "+$489.75", "ROE +48.98% after fees", GREEN), 440, 431),
    ("altcoin-profit-calculator", "Free tool", "Crypto profit calculator by coin",
     "Net profit, ROI and break-even for FET, NEAR, ANKR and more.",
     v_fields("Trade", (("Invested", "$1,000"), ("Buy", "1.50"), ("Sell", "2.40")), "Net profit", "+$596.80", "ROI +59.68% after fees", GREEN), 440, 431),
    ("fet-profit-calculator", "Free tool", "FET profit calculator",
     "Net profit, ROI and break-even for a spot FET trade.",
     v_fields("Trade", (("Invested", "$1,000"), ("Buy", "0.20"), ("Sell", "0.32")), "Net profit", "+$596.80", "ROI +59.68% after fees", GREEN), 440, 431),
    ("near-profit-calculator", "Free tool", "NEAR profit calculator",
     "Net profit, ROI and break-even for a spot NEAR trade.",
     v_fields("Trade", (("Invested", "$1,000"), ("Buy", "2.00"), ("Sell", "2.50")), "Net profit", "+$247.50", "ROI +24.75% after fees", GREEN), 440, 431),
    ("ankr-profit-calculator", "Free tool", "ANKR profit calculator",
     "Net profit, ROI and break-even for a spot ANKR trade.",
     v_fields("Trade", (("Invested", "$1,000"), ("Buy", "0.02"), ("Sell", "0.028")), "Net profit", "+$397.20", "ROI +39.72% after fees", GREEN), 440, 431),
    ("dogecoin-profit-calculator", "Free tool", "Dogecoin profit calculator",
     "Net profit, ROI and break-even for a spot DOGE trade.",
     v_fields("Trade", (("Invested", "$1,000"), ("Buy", "0.15"), ("Sell", "0.195")), "Net profit", "+$297.40", "ROI +29.74% after fees", GREEN), 440, 431),
    ("funding-fee-calculator", "Free tool", "Funding fee calculator",
     "What a perpetual futures position pays or earns in funding.",
     v_fields("Position", (("Value", "10,000"), ("Rate / 8h", "0.01%"), ("Days held", "7")), "Funding paid", "-$21.00", "10.95% annualised", AMBER), 440, 431),
    ("dca-calculator", "Free tool", "Crypto DCA calculator",
     "Average cost and return from regular buys vs a lump sum.",
     v_fields("Plan", (("Per buy", "$200"), ("Buys", "10"), ("Price path", "50k to 40k")), "Average cost", "$44,772.77", "-10.66% vs -20.00% lump sum", GREEN), 440, 431),
    ("crypto-average-price-calculator", "Free tool", "Crypto average price calculator",
     "Combine several buys into one weighted entry price.",
     v_fields("Buys", (("0.1 @", "60,000"), ("0.2 @", "50,000"), ("0.3 @", "40,000")), "Average price", "$46,666.67", "0.6 coins \u00b7 $28,000 cost", GREEN), 440, 431),
    ("risk-reward-calculator", "Free tool", "Risk-reward ratio calculator",
     "Ratio, break-even win rate and expectancy for a trade.",
     v_fields("Trade", (("Entry", "65,000"), ("Stop", "63,700"), ("Target", "69,000")), "Risk-reward", "1 : 3.08", "Break-even win rate 24.5%", GREEN), 440, 431),
    ("liquidation-probability-calculator", "Original analysis", "Liquidation probability calculator",
     "The odds a leveraged position is liquidated, and how long it lasts.",
     v_fields("Position", (("Leverage", "10x"), ("Volatility", "45%"), ("Horizon", "7 days")), "Liquidation chance", "10.9%", "Max leverage for 5% risk: 8.3x", AMBER), 440, 431),
    ("risk-of-ruin-calculator", "Original analysis", "Risk of ruin calculator",
     "The odds of a deep drawdown from win rate, ratio and risk per trade.",
     v_fields("Plan", (("Win rate", "40%"), ("Reward", "1 : 2"), ("Risk/trade", "1%")), "30% drawdown chance", "0.18%", "Typical worst drawdown 11.8%", GREEN), 440, 431),
    ("crypto-pro-tools", "5 free pro tools", "Crypto pro trader tools",
     "Journal analyzer, challenge odds, safe leverage, live slippage, ladder planner.",
     v_fields("Funded challenge", (("Target", "10%"), ("Max DD", "10%"), ("Risk/trade", "1%")), "Chance to pass", "47.3%", "5,000 simulated attempts", GREEN), 440, 431),
    ("losing-streak-calculator", "Original analysis", "Losing streak calculator",
     "How many losses in a row are normal for your win rate.",
     v_fields("Plan", (("Win rate", "40%"), ("Trades", "100"), ("Risk/trade", "1%")), "Typical longest streak", "7 in a row", "1 run in 20 reaches 12", AMBER), 440, 431),
    ("crypto-staking-calculator", "Free tool", "Crypto staking rewards calculator",
     "Project rewards with compounding and convert APR to APY.",
     v_fields("Stake", (("Amount", "$10,000"), ("APR", "5%"), ("Years", "3")), "Projected balance", "$11,618.22", "APY 5.13% \u00b7 daily compounding", GREEN), 440, 431),
    ("impermanent-loss-calculator", "Free tool", "Impermanent loss calculator",
     "What a liquidity pool costs versus simply holding.",
     v_fields("Pool", (("Deposit", "$10,000"), ("Price change", "+100%"), ("Fees", "3%")), "Impermanent loss", "-5.72%", "$857.86 behind holding", AMBER), 440, 431),
    ("crypto-roi-calculator", "Free tool", "Crypto ROI calculator",
     "Net profit, ROI and break-even price, fees included.",
     v_fields("Trade", (("Buy", "2,000"), ("Sell", "2,600"), ("Fee/side", "0.1%")), "Net profit", "+$297.40", "ROI +29.74% after fees", GREEN), 440, 431),
    ("fibonacci-retracement-calculator", "Free tool", "Fibonacci retracement calculator",
     "Retracement and extension levels from any swing.",
     v_fields("Swing", (("High", "70,000"), ("Low", "50,000"), ("61.8% level", "57,640")), "38.2% retracement", "$62,360.00", "Uptrend \u00b7 range $20,000", CYAN), 440, 431),
    ("crypto-backtester", "Free tool", "Free crypto backtester",
     "Fees, leverage, out-of-sample test and Monte Carlo on real Binance candles.",
     v_fields("Backtest", (("Strategy", "EMA 12/26"), ("Leverage", "3x"), ("Fee/side", "0.05%")), "Out-of-sample return", "+250.5%", "Max drawdown -28.9% \u00b7 13 trades", GREEN), 440, 431),
    ("grid-bot-profit-calculator", "Original analysis", "Grid bot profit calculator",
     "Net profit per grid after fees, plus what happens when price leaves the range.",
     v_fields("Grid", (("Range", "50k-70k"), ("Grids", "20"), ("Fee/side", "0.1%")), "Net per grid cycle", "1.25-1.80%", "About $7.68 per completed cycle", GREEN), 440, 431),
    ("dca-bot-safety-order-calculator", "Original analysis", "DCA bot safety order calculator",
     "Capital needed, average entry and take-profit price for every safety order.",
     v_fields("Bot", (("Base / SO", "$100/$200"), ("Safety orders", "5"), ("Volume scale", "1.5")), "Capital needed", "$2,737.50", "Last order 11.16% below entry", AMBER), 440, 431),
    ("crypto-calculators", "Free tools", "Crypto trading calculators",
     "Eleven free calculators for trading, DCA and staking.", v_hub, 440, 431),
]


def render(slug, eyebrow, title, sub, visual, pw, ph):
    c = Canvas()
    c.glow(760, -260, 640, GREEN, 0.16, 70)
    c.rrect(40, 40, 1120, 550, 28, stroke=rgb(LINE, 0.22), sw=2)
    # brand
    c.rrect(80, 80, 48, 48, 12, fill=rgb(GREEN))
    k = 26 / 24
    bolt = [(13, 2), (4, 14), (11, 14), (10, 22), (19, 10), (12, 10)]
    c.poly([(80 + 11 + px * k, 80 + 11 + py * k) for px, py in bolt], rgb("#06120d"))
    bf = font("grotesk", 32, 700)
    c.text(142, 80, "CryptoBolt", bf, rgb(TEXT), lh=48)
    # text block
    ef, tf, sf = font("inter", 22, 700), font("grotesk", 60, 700), font("inter", 24, 400)
    tl, sl = c.wrap(title, tf, 560), c.wrap(sub, sf, 560)
    eh = round(c.lh(ef))
    block_h = eh + 18 + 66 * len(tl) + 18 + 34 * len(sl)
    top = max(150, round(300 - block_h / 2) + 10)
    c.text(80, top, eyebrow.upper(), ef, rgb(GREEN), tracking=2.2)
    ty = top + eh + 18
    for ln in tl:
        c.text(80, ty, ln, tf, rgb(TEXT), lh=66)
        ty += 66
    ty += 18
    for ln in sl:
        c.text(80, ty, ln, sf, rgb(DIM), lh=34)
        ty += 34
    c.text(80, 520, "cryptobolt.io", font("inter", 26, 700), rgb(CYAN))
    # visual
    visual(c, 1120 - pw, round((630 - ph) / 2) + 10, pw)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, slug + ".png")
    c.save(path)
    return path


if __name__ == "__main__":
    only = set(os.sys.argv[1:])
    for spec in CARDS:
        if only and spec[0] not in only:
            continue
        print("wrote", os.path.relpath(render(*spec), ROOT))