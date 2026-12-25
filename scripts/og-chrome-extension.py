#!/usr/bin/env python3
"""Social card for /chrome-extension: writes assets/og/chrome-extension.png (1200x630).
Same layout as the calculator cards (text left, product panel right), using the real
popup screenshot. Run from the repo root: python3 scripts/og-chrome-extension.py"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, S = 1200, 630, 2
BG, LINE = (10, 11, 15), (42, 47, 58)
GREEN, CYAN, TEXT, DIM = (31, 207, 140), (79, 216, 232), (238, 241, 244), (146, 154, 168)
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
f = lambda p, n: ImageFont.truetype(p, n * S)

img = Image.new("RGB", (W * S, H * S), BG)
glow = Image.new("RGB", img.size, BG)
ImageDraw.Draw(glow).ellipse((700 * S, -300 * S, 1500 * S, 420 * S), fill=(14, 52, 44))
glow = glow.filter(ImageFilter.GaussianBlur(120 * S // 2))
img = Image.blend(img, glow, 0.95)
d = ImageDraw.Draw(img)
d.rounded_rectangle((40 * S, 40 * S, (W - 40) * S, (H - 40) * S), radius=28 * S, outline=LINE, width=2 * S)
d.rounded_rectangle((80 * S, 80 * S, 128 * S, 128 * S), radius=12 * S, fill=GREEN)
d.polygon([(x * S, y * S) for x, y in [(108, 88), (92, 112), (105, 112), (100, 122), (118, 98), (105, 98)]], fill=(6, 18, 13))
d.text((144 * S, 86 * S), "CryptoBolt", font=f(B, 32), fill=TEXT)
d.text((80 * S, 182 * S), "FREE CHROME EXTENSION", font=f(B, 22), fill=GREEN)
y = 222
for ln in ["Crypto prices,", "alerts & risk", "calculators"]:
    d.text((80 * S, y * S), ln, font=f(B, 54), fill=TEXT); y += 66
for ln in ["Live watchlist, price alerts and position", "size / liquidation tools in one popup."]:
    d.text((80 * S, (y + 14) * S), ln, font=f(R, 24), fill=DIM); y += 34
d.text((80 * S, 520 * S), "cryptobolt.io/chrome-extension", font=f(B, 26), fill=CYAN)

shot = Image.open(os.path.join(ROOT, "assets", "chrome-extension-prices.webp")).convert("RGB").crop((720, 45, 1181, 755))  # just the popup
pw = 357; ph = int(pw * shot.height / shot.width)
shot = shot.resize((pw * S, ph * S), Image.LANCZOS)
px, py = 740, (H - ph) // 2
shadow = Image.new("L", img.size, 0)
ImageDraw.Draw(shadow).rounded_rectangle(((px + 6) * S, (py + 14) * S, (px + pw + 6) * S, (py + ph + 14) * S), radius=18 * S, fill=150)
img.paste((0, 0, 0), mask=shadow.filter(ImageFilter.GaussianBlur(18 * S)))
mask = Image.new("L", shot.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, pw * S, ph * S), radius=16 * S, fill=255)
img.paste(shot, (px * S, py * S), mask)
ImageDraw.Draw(img).rounded_rectangle((px * S, py * S, (px + pw) * S, (py + ph) * S), radius=16 * S, outline=(70, 78, 92), width=2 * S)
img.resize((W, H), Image.LANCZOS).save(os.path.join(ROOT, "assets", "og", "chrome-extension.png"))
print("wrote assets/og/chrome-extension.png")