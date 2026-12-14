# Crypto Position Size Calculator: Risk %, Stop-Loss, Leverage

> Free crypto position size calculator. Enter balance, risk % and stop-loss to get position size, margin needed and 1R/2R/3R targets. No signup.

Source: https://cryptobolt.io/position-size-calculator

Account balance (USD)

Risk per trade (%)

Entry price (USD)

Stop-loss price (USD)

Leverage (futures only)

Amount at risk

Position value (notional)

Margin at chosen leverage

1R target (risk ×1)

2R target (risk ×2)

3R target (risk ×3)

Estimate only — ignores trading fees and slippage, which make a real stop-out slightly larger than planned. Educational tool, not financial advice. [Practice the sizing with virtual funds →](https://cryptobolt.io/crypto-paper-trading) Trading perps on Hyperliquid? Use the [Hyperliquid position size calculator](https://cryptobolt.io/hyperliquid-position-size-calculator).

## What position size means

Position size is how much of an asset you buy or sell in one trade. Beginners usually pick it by feel — "I will put in $1,000" — which makes the loss on a bad trade depend on how far away the stop happens to be. Risk-based sizing flips that: you decide the most you are willing to lose on the trade, then let the stop-loss distance determine the size.

## The position size formula

- **Amount at risk** = account balance × risk %
- **Stop distance** = |entry price − stop-loss price|
- **Position size (units)** = amount at risk ÷ stop distance
- **Position value** = units × entry price
- **Margin needed** = position value ÷ leverage

Leverage does not change how much you lose if the stop is hit — the stop distance and the units do. Leverage only changes how much margin you must lock up to hold that position, and how close your liquidation price sits.

## Worked example

Account of $5,000, risking 1% per trade, long Bitcoin at $65,000 with a stop at $63,700:

- Amount at risk: $5,000 × 1% = $50
- Stop distance: $65,000 − $63,700 = $1,300 (2% below entry)
- Position size: $50 ÷ $1,300 ≈ 0.0385 BTC
- Position value: 0.0385 × $65,000 ≈ $2,500
- Margin at 5x leverage: $2,500 ÷ 5 = $500; at 10x: $250

If the stop fills, you lose about $50 whether you used 5x or 10x. The 10x trade just leaves more of your balance free — and puts the liquidation price closer, which is where it can go wrong.

## Check your stop against your liquidation price

A stop-loss only protects you if it triggers *before* the exchange liquidates the position. As a rough guide, a position at leverage L is liquidated after a move of about 1/L minus the maintenance margin rate. At 20x that is roughly 4.5%; at 50x, about 1.5%. If your stop sits further away than that, liquidation arrives first. Use the [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) to compare the two numbers for your exact setup. If you size trades often, the free [CryptoBolt Chrome extension](https://cryptobolt.io/chrome-extension) remembers your balance and risk percentage, so the same calculation takes a few seconds from the browser toolbar.

## How much should you risk per trade?

There is no universally correct number. Many traders who write about risk management use somewhere around 0.5%–2% of the account per trade, because even a long losing streak then leaves most of the balance intact. At 1% risk, ten straight losses cost roughly 10% of the account; at 10% risk, the same streak would cost about 65%. Smaller risk per trade buys survival time, which is what a new strategy needs most. A good way to test a risk level without real money is a [paper trading account](https://cryptobolt.io/crypto-paper-trading).

## R-multiples: reading the targets

"R" is the amount you risk on the trade. A 2R target is a profit twice the size of the loss you accepted. The calculator shows the price for 1R, 2R and 3R in the direction of your trade so you can check whether a take-profit level is realistic against nearby support, resistance or round-number levels.

[See live prices and charts to pick your entry and stop in the terminal →](https://cryptobolt.io/app)

## Lot sizes, tick sizes and why your exact result is not tradable

The calculator returns the exact position size that matches your risk. Exchanges, however, only accept sizes in fixed steps. A contract may require a minimum quantity of 0.001 BTC and increments of 0.001, so a result of 0.0147 BTC has to be rounded to 0.014. Always round down, not up, so that the real risk is at or below your limit. The difference is small on large positions but can matter on small accounts, where the minimum size may be larger than the position you wanted, in which case the trade needs a smaller stop distance or a bigger account, not a larger risk.

## A full example with fees

Take a $10,000 account risking 1%, so $100. You plan to buy at $50 with a stop at $48.75, a distance of $1.25, or 2.5%. The position size is $100 ÷ $1.25 = 80 units, worth $4,000. If fees are 0.1% per side, the round trip costs about $8, so the loss at the stop is closer to $108. To keep the total within $100, reduce the risk figure to about $92 and the size to roughly 73 units. The difference is minor on a liquid coin and larger where slippage is likely.

## Leverage is a result, not an input

A position worth $4,000 on a $10,000 account is 0.4x of the account value. You need no leverage to open it. Leverage only enters when the position is larger than the margin you want to commit. The calculator shows the leverage that would be required for a given margin, and that figure is a check on the trade: if the stop distance is so small that you would need 30x leverage to take the position, you will be liquidated close to the stop and the setup deserves a second look. See [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator).

## Several positions at once

Each position is sized on its own, but your total exposure is the sum. If you hold three trades each risking 1%, and they are correlated, a single market move can hit all of them. Set a limit on total open risk, for example 3% to 5%, and size new trades with the remaining allowance. The reasoning behind this is covered in [position sizing and the 1% rule](https://cryptobolt.io/position-sizing-and-the-one-percent-rule), and the [risk-reward calculator](https://cryptobolt.io/risk-reward-calculator) tells you whether the trade is worth taking at that size.

Check your understanding

## Worked example: $5,000 account, 1% risk, stop $5 away

Amount at risk

$50

Entry / stop

$100 / $95

Position size

10 units

Position value

$1,000

1R / 2R / 3R targets

$105 / $110 / $115

If the stop is $10 away instead

5 units

The same $50 risk buys 10 units with a $5 stop and 5 units with a $10 stop. A wider stop means a smaller position, never a bigger loss.

### Mistakes this calculator helps you catch

- Sizing from the money you have instead of the money you are willing to lose.
- Moving the stop further away after entry without reducing size.
- Forgetting that fees and slippage mean the real loss at the stop is slightly larger than planned.

### Rule of thumb

Decide the stop from the chart first, then calculate the size. If the size is too small to be worth it, skip the trade.

FAQ

## Position size calculator FAQ

### How do I calculate position size in crypto?

Multiply your account balance by the percentage you are willing to risk, then divide that dollar amount by the distance between your entry and your stop-loss. The result is the number of coins or contracts to trade.

### Does leverage change my position size?

Not the risk-based size. The stop distance and risk amount set the size; leverage only decides how much margin you tie up to hold it, and how close your liquidation price is.

### What percentage of my account should I risk per trade?

It depends on your strategy and tolerance, but many risk-management guides discuss roughly 0.5% to 2% per trade. Lower risk lets you survive a losing streak while you learn what works.

### Does this work for spot trading?

Yes. For spot, set leverage to 1 — the margin needed then equals the full position value.

### Why is my real loss slightly bigger than planned?

Trading fees and slippage on the stop order add to the loss. A fast market can fill a stop-loss beyond your stop price, so treat the calculated risk as the plan, not a guarantee.

More tools

## Related calculators and guides

Calculator

### Liquidation price calculator

Where a leveraged long or short gets force-closed.

Open

Link: https://cryptobolt.io/liquidation-price-calculator

Calculator

### Futures profit calculator

Net PnL, ROE and fees for a leveraged trade.

Open

Link: https://cryptobolt.io/crypto-profit-calculator

Practice

### Crypto paper trading

Test a plan with virtual funds before risking real money.

Open

Link: https://cryptobolt.io/crypto-paper-trading

Calculator

### Risk of ruin calculator

How likely your risk per trade is to cause a deep drawdown.

Open

Link: https://cryptobolt.io/risk-of-ruin-calculator

## Watch: Position sizing and the 1% rule

How to size a trade so one loss cannot do much damage.

- How to turn a 1% risk limit into a position size
- The formula: position size = risk amount divided by stop distance
- Why compounded losses at 10% risk hurt far more than at 1%

Read the transcript

Start from what you are willing to lose. With a $1,000 account and a 1% risk limit, you risk $10 per trade. With an entry at $100 and a stop at $98, the stop distance is 2%, so the position size is $10 divided by 2%, which is $500. If the stop is hit you lose $10, which is 1% of the account. Why small risk matters: after ten losses in a row, risking 1% per trade leaves about $904 of the $1,000, while risking 10% per trade leaves about $349. Remember: decide the risk in dollars first, position size equals risk divided by stop distance, and smaller losses keep you in the game. The numbers are illustrative and this is educational content, not financial advice.

[The 1% rule (guide)](https://cryptobolt.io/position-sizing-and-the-one-percent-rule)

[Risk-reward calculator](https://cryptobolt.io/risk-reward-calculator)

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

The formulas on this page are recomputed by automated tests, and results are estimates for planning, not predictions. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io