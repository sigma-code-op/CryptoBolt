title: Position sizing and the 1% rule: how big should a crypto trade be?
meta_title: Crypto Position Sizing and the 1% Rule
og_title: Position Sizing and the 1% Rule: How Big Should a Crypto Trade Be?
date: 2026-11-05
section: Risk
readtime: 6 min read
emoji: ⚖️
color: rgba(255,176,32,.08)
summary: Position sizing explained: work out trade size from stop distance and risk per trade, with a worked 1% rule example and what leverage does and doesn't change.
card_summary: Decide how much you can lose first, then let the stop distance set the size. A worked example of the 1% rule and where leverage fits.
keywords: position sizing crypto, 1% rule trading, how much to risk per trade, position size formula, risk per trade crypto, position size calculator
related: stop-loss-orders-explained, spot-vs-futures, day-trading-crypto-realistic-returns
---
Most beginners decide how big a trade should be by asking how much they want to make. Experienced traders ask the opposite question: how much am I prepared to lose if this is wrong? That one change of question is the core of [position sizing](glossary#position-sizing), and it matters more to long-term survival than almost any entry technique.

{{video:position-sizing-1-percent-rule}}

## Size comes from risk, not from conviction

Your position size is not a measure of how sure you are. It is the answer to a small piece of arithmetic that starts from three numbers you choose before entering:

- **Account size.** The money you are trading with.
- **Risk per trade.** The share of the account you accept losing if the stop is hit.
- **Stop distance.** The gap between your entry and your [stop-loss](glossary#stop-loss).

The formula follows directly:

**Position size = (account size × risk per trade) ÷ stop distance per unit**

> **Example:** Your account is $5,000 and you risk 1% per trade, which is $50. You want to buy a coin at $100 with a stop at $95. The stop distance is $5 per coin. Position size = $50 ÷ $5 = 10 coins, a position worth $1,000. If the stop is hit, you lose about $50, which is 1% of the account. If you had wanted a stop at $90 instead, the distance would be $10 and the size would drop to 5 coins. Same risk, smaller position.

Notice what is missing: leverage never appeared. Risk is set by the size of the loss if you are wrong, and that is determined by the position and the stop, not by how you fund it.

## Why 1% is a common starting point

There is nothing magical about 1%, but the logic behind small percentages is solid. Consider how many consecutive losses would hurt you at different risk levels.

| Risk per trade | Account after 10 losses in a row | Gain needed to get back |
|---|---|---|
| 1% | about 90.4% of the start | about 10.6% |
| 2% | about 81.7% of the start | about 22.4% |
| 5% | about 59.9% of the start | about 67% |
| 10% | about 34.9% of the start | about 187% |

Losses compound against you, and recovering is harder than it looks: a 50% drawdown requires a 100% gain just to break even. A small fixed percentage keeps a bad run survivable. Even strategies that win most of the time experience losing streaks, which is why [win rate](glossary#win-rate) alone says little about safety. Our article on [realistic day-trading returns](day-trading-crypto-realistic-returns) covers what research found about how rarely short-term traders stay ahead.

## Where leverage fits

[Leverage](glossary#leverage) does not change how much you risk if your sizing is right. It changes how much [margin](glossary#margin) you have to post to hold the position, and it moves your [liquidation price](glossary#liquidation-price) closer or further away.

In the example above, the $1,000 position could be held with $1,000 of margin (1x) or $100 (10x). The loss at the stop is the same $50 either way. What differs is the cushion: at 10x the liquidation price is much closer to entry, and if it sits before your stop, the exchange will close you out first and the loss will be your full margin instead of $50. So the rule is simple: size by stop distance, and then verify that the liquidation price lies safely beyond the stop. The [position size calculator](position-size-calculator) and the [liquidation price calculator](liquidation-price-calculator) work through both steps. If you trade on Hyperliquid, its per-coin maximum leverage and size decimals change the result slightly, so use the [Hyperliquid position size calculator](hyperliquid-position-size-calculator).

## Common mistakes

- **Moving the stop to fit a bigger position.** The stop should come from the trade's logic. If you widen it to keep your size, you have raised your real risk.
- **Sizing to a round dollar amount.** "I always buy $1,000" means your risk changes with every stop distance. Risk, not notional, is the thing to keep constant.
- **Ignoring costs.** Fees and [slippage](glossary#slippage) mean the real loss at a stop is a little more than the plan. Leave some margin of safety.
- **Treating several trades as independent.** Three long positions in highly correlated coins behave like one larger position when the market falls together.

## Using risk-reward

Once size is set by risk, you can evaluate whether a trade is worth taking by its [risk-reward](glossary#risk-reward) ratio: how far to your target compared to how far to your stop. A trade risking $50 to make $150 needs to win far less often to be worthwhile than one risking $50 to make $50. Sizing and risk-reward are two halves of the same decision.

## What changes when the stop distance changes

The same account and the same risk percentage can lead to very different position sizes. Take a $10,000 account risking 1%, so $100 per trade, buying at $50.

| Stop distance | Risk per coin | Coins | Position size |
|---|---|---|---|
| 2% ($49.00) | $1.00 | 100 | $5,000 |
| 5% ($47.50) | $2.50 | 40 | $2,000 |
| 10% ($45.00) | $5.00 | 20 | $1,000 |

In each case a stop-out costs about $100. The tighter the stop, the bigger the position, which feels attractive, but a tight stop is also hit more often by ordinary noise. A 2% stop on a coin that routinely moves 5% in an hour will be triggered constantly, so the large position gives you more trades to lose, not more profit.

This is why you start with the chart, not the account. Find where the idea is wrong, and let the stop distance tell you the size. If that size is too small to be worth the effort, the honest conclusion is that this trade does not suit your account, not that you should widen the risk.

## The formula, spelled out

Position sizing turns a risk budget into a trade size using three numbers: how much you are willing to lose, how far away your stop is, and the entry price. The relationship is:

**Position size = amount you will risk ÷ distance from entry to stop**

If the account is $5,000 and you risk 1%, you are risking $50. If you buy at $100 and your stop is at $96, the distance is $4 per unit, so the position is $50 ÷ $4 = 12.5 units, worth $1,250. If the stop were at $98 instead, the distance is $2 and the position would be 25 units, worth $2,500. The risk is identical, $50, but the trade size doubles because the stop is closer.

Two points follow. First, a wider stop forces a smaller position, which is why traders who like volatile coins often trade smaller than they expect. Second, the stop comes first. You decide where the idea is wrong, and only then calculate how big the trade can be. Choosing the size first and the stop afterwards is the way most accounts get hurt.

## Fees and slippage belong in the risk number

The $50 in the example above is the loss if your stop fills exactly at its price and you pay no fees. Real trades cost more. A taker fee on entry, a taker fee on exit and some slippage when the stop triggers all add to the loss. On a $1,250 position with a 0.1% fee per side, fees alone are about $2.50, and slippage in a fast market can add a similar amount.

A practical habit is to size so that the loss including these costs is within your limit, not the loss in a perfect fill. For a 1% rule on a $5,000 account, that might mean using a risk figure of $45 to $47 in the formula, leaving room for costs. The adjustment is small on liquid coins and large on thin ones, where the [order book](how-to-read-an-order-book) may not hold enough size near your stop to fill you cleanly.

## Sizing across several trades at once

The 1% rule applies to each trade, but your real exposure is the sum of everything that is open. Three trades each risking 1% is 3% of the account at risk at once. If the positions are correlated, which is common in crypto where most coins move with bitcoin, a single market move can hit all of them together. They behave much like one larger trade.

Many traders therefore set a second limit on total open risk, such as 3% to 5% of the account across all positions, and treat highly correlated trades as one for this purpose. The numbers are a matter of preference, but having a ceiling at all is the point. It stops a series of individually sensible decisions from adding up to a position you would never have chosen deliberately.

## What to do after a loss

Position sizing is also about behaviour. After a loss, the temptation is to increase size to win it back quickly. This is the opposite of what the maths supports. A loss of 10% needs an 11.1% gain to recover, and a loss of 30% needs 42.9%. The deeper the hole, the harder the climb, which is why protecting the account matters more than any single win.

A better response is to keep the percentage rule fixed, so that your dollar risk shrinks slightly as the account shrinks. That feels slow, but it keeps you in the game long enough for any real edge to show. If you are tempted to break the rule, that is a signal to stop trading for the day, not to size up.

## A pre-trade routine you can reuse

1. Write down the idea and the price at which it is wrong.
2. Place the stop beyond that level, not at a convenient number.
3. Work out the risk in dollars, after fees and a margin for slippage.
4. Divide the risk by the stop distance to get the size.
5. Check total open risk against your ceiling.
6. Only then place the order.

The [position size calculator](position-size-calculator) does steps three to five for you and shows what leverage would be required to open the position, which is a useful reality check: if the answer is more leverage than you intended, the trade is too large for the stop you chose. Run this routine with simulated money until it feels automatic, and apply it with real money only when it does.

## Practising it

Position sizing is a habit more than a calculation. Doing it every time, on every trade, even in simulation, is how it becomes automatic. CryptoBolt's [paper trading](crypto-paper-trading) account lets you practise sizing on live prices with virtual funds, and the numbers you build there are the same numbers you would use with real money.

**Go deeper.** Chapter 13 of our 160-page ebook [Crypto Clarity](ebook) covers position sizing and risk management, with worked examples and self-test questions. A free 16-page sample is available on the [ebook page](ebook).