# Leverage and liquidation explained (Video) | CryptoBolt

> A 50-second animated guide to leverage and liquidation: how margin and position size relate, how close liquidation sits at 2x to 50x leverage, and why the...

Source: https://cryptobolt.io/leverage-liquidation-explained-video

# Leverage and liquidation explained

What actually happens when a leveraged futures position is liquidated.

## What you will learn

- How margin multiplied by leverage sets your position size
- Roughly how far price must fall to liquidate a long at 2x, 5x, 10x, 20x and 50x
- Why a stop-loss belongs well inside the liquidation price

Read the transcript

Leverage lets you control a bigger position with less money. With $100 of margin at 10x, you control a $1,000 position, so a 10% move against you moves your margin by 100%. Approximate drop to liquidation for a long position, before fees and maintenance margin: about 50% at 2x, 20% at 5x, 10% at 10x, 5% at 20x and 2% at 50x. In the example, price from $100 dips to about $88 and then recovers. The 10x position, with liquidation near $90, is closed out during the dip, while the 2x position is still open. Remember: more leverage means less room before liquidation, place a stop-loss well inside the liquidation price, and fees and funding move the real liquidation price. The numbers are illustrative and this is educational content, not financial advice.

## A worked example

You put $200 of margin into a long at 10x. That controls a $2,000 position. At an entry of $100 you hold 20 units. Liquidation is near $90, because a 10% drop wipes out the margin before fees and maintenance margin. If price only slips to $95, that is a 5% move: you are down $100, which is half of your $200 margin, and you are still in the trade. At 2x the same $200 controls $400 and would need a fall of roughly 50% to be liquidated.

| Leverage | Position from $200 margin | Approx. drop to liquidation (long) |
| --- | --- | --- |
| 2x | $400 | about 50% |
| 5x | $1,000 | about 20% |
| 10x | $2,000 | about 10% |
| 20x | $4,000 | about 5% |
| 50x | $10,000 | about 2% |

Approximate values, before fees, funding and maintenance margin. Each exchange has its own rules, so use the [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) for your exact setup.

## Common mistakes

- Choosing the highest leverage available. A small normal swing can then close the whole position.
- Putting the stop-loss beyond the liquidation price, so it can never trigger before liquidation does.
- Forgetting funding and fees. They shift the real liquidation price over time.
- Adding margin to a losing position instead of accepting the planned loss.

## Frequently asked questions

What is liquidation in crypto futures?

Liquidation is when the exchange force-closes a leveraged position because your margin can no longer cover the loss. You lose the margin assigned to that position.

Is the liquidation price the same on every exchange?

No. It depends on the margin mode, the maintenance margin rate, fees and funding, so the same trade can have slightly different liquidation prices in different places.

Does lower leverage make a trade safe?

It gives price more room before liquidation, but it does not remove risk. A position can still lose money, and a poorly placed stop-loss is still a problem.

Can I practice leverage without risking money?

Yes. Paper trading lets you try leveraged positions with virtual funds, so you can see how liquidation distance works before using real money.

## Keep reading

[Liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator)

[Liquidation probability calculator](https://cryptobolt.io/liquidation-probability-calculator)

[Stop-loss orders explained](https://cryptobolt.io/stop-loss-orders-explained)

[Spot vs futures](https://cryptobolt.io/spot-vs-futures)

[Liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator)

[Stop-loss orders explained](https://cryptobolt.io/stop-loss-orders-explained)

[Spot vs futures](https://cryptobolt.io/spot-vs-futures)

## The video in plain words, step by step

Leverage means borrowing so that your margin controls a position larger than the money you put up. The margin is your own collateral. The exchange lends the rest and keeps a claim on your collateral so that it never loses money on the loan. Everything else about liquidation follows from that one fact: the exchange will close your position before your collateral is gone, because the collateral is what protects its loan.

Here is the sequence the animation shows. You deposit margin and choose a leverage level. The position value equals margin multiplied by leverage. Price moves against you, and your unrealised loss grows, reducing the collateral that remains. When what remains falls to a small threshold called the maintenance margin, the exchange closes the position automatically. That event is liquidation. You are left with whatever the closing process returned, which is usually close to nothing for that position.

## What the table in the video leaves out

The table of approximate drops to liquidation is deliberately simple. Real liquidation prices are closer than the table suggests, for four reasons.

- **Maintenance margin.** The exchange liquidates when the remaining collateral falls to a small percentage of the position, not when it reaches zero. At 10x with a 0.5% maintenance requirement, liquidation arrives after roughly a 9.5% fall, not 10%.
- **Fees.** The fee paid to open the position and the estimated fee to close it come out of your collateral.
- **Funding.** Payments on perpetual contracts gradually reduce or increase your collateral, so the liquidation price drifts while you hold.
- **Mark price.** Most exchanges trigger liquidation from a mark price built from several sources, not from the last trade on one venue. A sharp wick on a single order book may not trigger it, but a genuine move will.

Because of these factors, treat the liquidation price shown on your exchange as the authority, and use the [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) to estimate it before you commit.

## Isolated and cross margin in one minute

With isolated margin, only the collateral assigned to that position is at risk, so liquidation costs you that amount and no more. With cross margin, the whole account balance backs the position, which pushes the liquidation price further away but exposes everything you hold on that account. A beginner who does not yet know their stop discipline is usually better served by isolated margin, because it puts a ceiling on the damage from a single mistake.

## Why the stop-loss must sit inside the liquidation price

Imagine a long at $100 with 10x leverage, so liquidation is near $90.50. If your stop is at $88, price will reach $90.50 first and the exchange will close the position, so the stop never fires. If your stop is at $96, it fires first and you take a controlled loss of about 4% of the position, which on this leverage is about 40% of the margin. The second case is still a large loss, which is why leverage and stop distance together should come from the size of loss you accept, not from the largest leverage the platform offers.

## Practice exercises

1. Take a coin you follow and note its typical daily movement as a percentage. Then compare it with the liquidation distances in the table. At what leverage does an ordinary day's range threaten the position?
2. Open the liquidation price calculator, enter a 5x long and a 20x long on the same entry, and write down how far apart the two liquidation prices are.
3. Decide on a stop level for an imaginary trade first, then find the highest leverage at which the liquidation price still sits safely beyond that stop.
4. Repeat the third exercise in a paper trading account and watch what happens when price touches your stop.

## A note on what leverage does not change

Leverage does not change the direction of the market, the odds that your idea is right, or the size of the move required. It changes only how large that move is compared with your margin. The same 3% price move is a 3% change in an unleveraged position and a 30% change in margin at 10x. If you take one thing from this video, let it be that leverage is a way to resize risk, and so it belongs in the same plan as your stop and your position size, as explained in [spot versus perpetual futures](https://cryptobolt.io/spot-vs-futures).

## More video guides

Video guide

### How to read an order book

Bids, asks, the spread and slippage, animated.

Watch

Link: https://cryptobolt.io/order-book-explained-video

Video guide

### Position sizing and the 1% rule

How to size a trade so one loss cannot do much damage.

Watch

Link: https://cryptobolt.io/position-sizing-1-percent-rule-video

Video guide

### How paper trading works

Practice with $10,000 of virtual money before risking real money.

Watch

Link: https://cryptobolt.io/paper-trading-how-it-works-video

[All video guides](https://cryptobolt.io/videos)

The numbers in these videos are illustrative examples. This is educational content, not financial advice. Trading leveraged crypto can lose more than you expect, quickly.

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

This video page is educational and does not promise profit. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io