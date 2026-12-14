# Liquidation Price Calculator: Crypto Futures Long & Short

> Free crypto liquidation price calculator for long and short futures. Enter entry, leverage and margin mode to see where your position gets liquidated.

Source: https://cryptobolt.io/liquidation-price-calculator

Entry price (USD)

Leverage

Maintenance margin rate (%)

Margin mode

Estimate only — ignores trading fees and funding payments, and cross-margin liquidation depends on your whole wallet balance, not just this position. [Track real positions and estimated liquidation prices live in the terminal →](https://cryptobolt.io/app)

## What "liquidation price" means

A leveraged futures position is backed by a fraction of its full value — the margin. If the market moves against you far enough that your remaining margin can no longer cover the position's losses plus the exchange's maintenance margin requirement, the exchange force-closes the position. The price at which that happens is the liquidation price, and it's fixed the moment you open the position, not something that drifts based on sentiment.

## How to calculate liquidation price

For an isolated-margin position, the standard approximation is:

- **Long:** Liquidation price ≈ Entry price × (1 − 1/Leverage + Maintenance margin rate)
- **Short:** Liquidation price ≈ Entry price × (1 + 1/Leverage − Maintenance margin rate)

Higher leverage divides your margin thinner, so 1/Leverage shrinks and the liquidation price sits closer to entry. The maintenance margin rate is small on major pairs like BTC and ETH (often 0.4%–0.5% at lower leverage tiers) but climbs on lower-liquidity altcoins and at higher leverage tiers, so it's worth checking your exchange's actual tier table rather than assuming a flat number.

## Isolated vs cross margin

Isolated margin caps your risk at the margin assigned to that one position — lose it all, and only that position is liquidated. Cross margin pools your entire futures wallet balance as backing for every open position, which typically pushes each individual liquidation price further away, but it also means a bad move on one position can eat into the margin backing an unrelated position. Cross margin's real liquidation price depends on your total account state at the moment of the move, so treat the cross-margin estimate above as a rough anchor, not an exact number.

## Funding rate and fees aren't in this number

This calculator, like most public ones, uses the standard formula above and leaves out two things that move the real number slightly: trading fees (charged on entry and on the forced liquidation itself) and accumulated funding payments on a perpetual contract held across funding periods. Both nudge liquidation price a little closer to entry over time on a losing position. See [how funding rate works](https://cryptobolt.io/funding-rate-explained) for why that running cost matters over a multi-day hold.

## How likely is it that you reach the liquidation price?

The liquidation price tells you where the position ends; it does not tell you how likely that is. A 9.5% cushion is very different on a slow coin than on a volatile one, and very different over a day than over a month. The [liquidation probability calculator](https://cryptobolt.io/liquidation-probability-calculator) turns the distance into odds, the time it takes, and the highest leverage that fits a risk you accept.

## Plan the whole trade, not just the liquidation price

Liquidation price is one input. Use the [position size calculator](https://cryptobolt.io/position-size-calculator) to size a trade from your risk and stop-loss, the [futures profit calculator](https://cryptobolt.io/crypto-profit-calculator) to check reward against fees, and the [funding fee calculator](https://cryptobolt.io/funding-fee-calculator) to price in the cost of holding a perpetual position. All four live on the [crypto calculators](https://cryptobolt.io/crypto-calculators) page, and to see the odds of the price actually reaching your liquidation level within a set time, try the [liquidation probability calculator](https://cryptobolt.io/liquidation-probability-calculator). The same four quick checks are also built into the free [CryptoBolt Chrome extension](https://cryptobolt.io/chrome-extension).

[See estimated liquidation price update live next to your open positions in the terminal →](https://cryptobolt.io/app)

## The approximate formula

For an isolated long position, the liquidation price is roughly the entry price multiplied by (1 − 1 ÷ leverage + maintenance margin rate). With an entry of $100, leverage of 10x and a maintenance margin rate of 0.5%, that gives 100 × (1 − 0.10 + 0.005) = $90.50. For a short, the corresponding price is entry × (1 + 1 ÷ leverage − maintenance margin rate), here $109.50. Exchanges include fees, tiered margin rates and funding in their own calculations, so the actual figure on your exchange may differ somewhat. Treat the calculator as a good estimate and confirm on the order ticket.

## How leverage moves the line

At 2x leverage the long liquidation price is about half the entry price. At 5x it is about 80% of it, at 10x about 90%, at 20x about 95%, and at 50x about 98%. The higher the leverage, the less room the trade has to move against you, and at 50x an ordinary hourly wick can end it. The calculator makes this concrete by showing the percentage distance, which you can compare with how far the coin typically moves in a day.

## Why your stop must come before the liquidation price

If the liquidation price lies between your entry and your stop, the stop is useless, because the exchange will close the position first. A stop only protects you if it triggers earlier. A well-formed trade therefore places the stop at the level where the idea is wrong, checks that the liquidation price is comfortably beyond it, and chooses the leverage and margin to make that true. If it cannot be made true, the position is too big or the leverage too high.

## Isolated and cross margin

In isolated mode, the liquidation price depends only on the margin assigned to the position. In cross mode, the whole balance supports it, so the liquidation price is further away but the loss can reach the entire account. The calculator is most accurate for isolated positions. See [spot versus perpetual futures](https://cryptobolt.io/spot-vs-futures) for a comparison of the two modes.

After checking liquidation, size the trade from your stop with the [position size calculator](https://cryptobolt.io/position-size-calculator), and estimate holding costs with the [funding fee calculator](https://cryptobolt.io/funding-fee-calculator). You can see how forced closures cluster in the market in [open interest explained](https://cryptobolt.io/open-interest-explained).

Check your understanding

## Worked example: a 10x position opened at $60,000

Entry / leverage / maintenance margin

$60,000 / 10x / 0.5%

Long liquidation price

$54,300

Distance below entry

9.5%

Short liquidation price

$65,700

Distance above entry

9.5%

At 25x, long liquidation

$57,900

A 9.5% dip is a normal week for crypto. At 25x the cushion falls to 3.5% and the price only has to fall to $57,900.

### Mistakes this calculator helps you catch

- Setting a stop-loss beyond the liquidation price.
- Using cross margin without knowing that other positions share the same balance.
- Forgetting fees and funding, which move the real number slightly.

### Rule of thumb

Put the stop well inside the liquidation price. If liquidation happens first, you did not have a stop.

FAQ

## Liquidation price calculator FAQ

### How is liquidation price calculated?

For isolated margin, it's approximately entry price × (1 − 1/leverage + maintenance margin rate) for a long, or entry price × (1 + 1/leverage − maintenance margin rate) for a short. Real exchange formulas also factor in fees and, on some venues, unrealized funding.

### What's the difference between isolated and cross margin liquidation?

Isolated margin only risks the margin assigned to that one position. Cross margin shares your whole futures wallet balance across positions — usually a further-away liquidation price, but a loss on one position can now draw down margin backing another.

### Does higher leverage mean a closer liquidation price?

Yes. Liquidation price moves closer to entry as leverage increases, since less price movement wipes out the smaller margin behind a higher-leverage position.

### Is this calculator exact?

No — it's an estimate using the standard isolated-margin formula, ignoring fees and funding. Use it to plan position size before opening a trade, not to time an exit; your exchange's own figure on an open position is the accurate one.

Keep reading

## More from the blog

Mechanics · 5 min read

### Spot vs. perpetual futures: what actually changes

Ownership, leverage, funding, and why one has liquidation risk and the other doesn't.

Read the post

Link: https://cryptobolt.io/spot-vs-futures

Mechanics · 5 min read

### Crypto funding rates: what the number on your futures screen means

What positive and negative funding actually tell you, and why it matters more paired with open interest.

Read the post

Link: https://cryptobolt.io/funding-rate-explained

## Watch: Leverage and liquidation explained

What actually happens when a leveraged futures position is liquidated.

- How margin multiplied by leverage sets your position size
- Roughly how far price must fall to liquidate a long at 2x, 5x, 10x, 20x and 50x
- Why a stop-loss belongs well inside the liquidation price

Read the transcript

Leverage lets you control a bigger position with less money. With $100 of margin at 10x, you control a $1,000 position, so a 10% move against you moves your margin by 100%. Approximate drop to liquidation for a long position, before fees and maintenance margin: about 50% at 2x, 20% at 5x, 10% at 10x, 5% at 20x and 2% at 50x. In the example, price from $100 dips to about $88 and then recovers. The 10x position, with liquidation near $90, is closed out during the dip, while the 2x position is still open. Remember: more leverage means less room before liquidation, place a stop-loss well inside the liquidation price, and fees and funding move the real liquidation price. The numbers are illustrative and this is educational content, not financial advice.

[Stop-loss orders explained](https://cryptobolt.io/stop-loss-orders-explained)

[Spot vs futures](https://cryptobolt.io/spot-vs-futures)

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

The formulas on this page are recomputed by automated tests, and results are estimates for planning, not predictions. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io