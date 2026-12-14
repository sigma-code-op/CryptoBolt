# How to Read a Crypto Order Book | CryptoBolt

> How to read a crypto order book: bids, asks, the spread, market depth and slippage, plus the limits of what a snapshot of resting orders can tell you.

Source: https://cryptobolt.io/how-to-read-an-order-book

By [Harman](https://cryptobolt.io/about), founder and developer of CryptoBolt · Published 2026-11-05 · Last reviewed 2026-11-05

## At a glance

- The book lists resting buy orders (bids) and sell orders (asks) at each price.
- A market order walks up the asks (or down the bids), so your average fill is worse than the best quote. That gap is slippage.
- Imbalance and big walls can change in an instant, so treat them as context, never a promise.

$100.05

average fill in the 4-coin example, not $100.00

2

sides to the book: bids and asks

0.05

of slippage per coin in that example

## Try the numbers: Market order slippage

Every price you see on a crypto chart is the result of a queue of orders waiting to be filled. That queue is the [order book](https://cryptobolt.io/glossary#order-book), and learning to read it explains a lot of things that otherwise look random: why a market order sometimes fills at a worse price than the one on screen, why thin altcoins jump around, and why the same trade size can be trivial on one pair and expensive on another.

## The two sides of the book

The book has two columns. The **bids** are buy orders: each one says "I will buy this much at this price or lower." The **asks** (also called offers) are sell orders: "I will sell this much at this price or higher." Bids are listed from the highest price down, asks from the lowest price up, so the two best prices sit next to each other in the middle.

The highest bid is the best price you can sell at right now. The lowest ask is the best price you can buy at right now. The gap between them is the [spread](https://cryptobolt.io/glossary#spread).

| Term | What it means | Who it serves |
| --- | --- | --- |
| Best bid | Highest price a buyer is currently willing to pay | Someone selling immediately |
| Best ask | Lowest price a seller is currently willing to accept | Someone buying immediately |
| Spread | Best ask minus best bid | The cost of trading instantly |
| Depth | How much size is resting at each price level | Anyone placing a large order |

## What happens when you place an order

A [limit order](https://cryptobolt.io/glossary#limit-order) joins the book at the price you choose and waits. If nobody trades with it, it just sits there. This is why limit orders are called "making" liquidity, and why exchanges usually charge a lower fee for them; the difference is explained in the glossary entry on [maker and taker](https://cryptobolt.io/glossary#maker-taker) fees.

A [market order](https://cryptobolt.io/glossary#market-order) does the opposite. It does not wait. It takes whatever is already resting on the other side, starting with the best price and working outward until your size is filled.

[slippage](https://cryptobolt.io/glossary#slippage)

Slippage is not a malfunction. It is the direct, mechanical result of your order being larger than the size available at the best price.

## Depth: how much size sits where

The number next to each price is the quantity resting there. Adding those quantities up as you move away from the middle price gives the [order book depth](https://cryptobolt.io/glossary#order-book-depth). A deep book has a lot of size close to the current price, so a big order moves the price only slightly. A shallow book has gaps, so the same order walks through several price levels.

This is the main reason large-cap pairs such as BTC/USDT behave differently from small altcoins. With the same $50,000 market order, one book barely notices and the other can move by several percent. If you trade smaller coins, check the depth before you check the chart. The [crypto trading terminal](https://cryptobolt.io/crypto-trading-terminal)'s depth view is built for exactly that.

## Reading imbalance, carefully

It is tempting to look at the book and see a forecast: far more bids than asks must mean price is going up. In practice that conclusion is unreliable, for three reasons.

- **Orders can be cancelled.** Resting orders cost nothing to remove. A large bid can vanish the moment price approaches it, which is sometimes called spoofing when it is done deliberately to create a false impression.
- **Hidden size exists.** Some orders are split into small pieces or placed only as price approaches, so the visible book understates real interest.
- **Both sides get hit.** A big wall of bids can be filled by sellers just as easily as it can hold price. Resting size tells you where orders are, not what the next trade will be.

So treat the book as a description of the present, not a prediction. It is excellent for judging the cost of getting in or out, and for seeing where size is concentrated, such as around a [round number level](https://cryptobolt.io/glossary#round-number-level). It is a weak tool for guessing direction. That is the same reason CryptoBolt does not publish price forecasts, which we explain in [why we don't predict crypto prices](https://cryptobolt.io/why-we-dont-predict-crypto-prices).

## Walls that disappear

A very large order sitting in the book looks like a barrier. It is natural to think price will stop there. But resting orders can be cancelled at any moment, and some traders place large orders with no intention of letting them fill, a practice called spoofing. It is prohibited in regulated markets, though how well it is policed on crypto venues varies.

You do not need to accuse anyone to be careful. Treat a big order as a temporary fact about the book, not as a promise. A few ways to read it more honestly:

- **Watch what happens when price approaches.** If the order is traded through, it was real. If it vanishes just before price arrives, it was not something to rely on.
- **Look at it over time.** An order that has sat for hours and been partially filled is more believable than one that appeared a moment ago.
- **Compare it with the rest of the book.** One huge order amid thin depth says more about the thin depth than about the order.
- **Do not size your trade around it.** If your plan only works because a wall stays put, the plan has a hole.

The book is a live picture of intentions, and intentions can change quickly. Useful information, but always a little provisional.

## A short checklist before a larger order

- Check the spread. A wide spread on a quiet pair means instant execution is expensive.
- Check the depth within 1% of the price. Compare it to your order size.
- Consider a limit order if you are not in a hurry, so you are not paying the spread.
- On futures, remember that your size also affects where a stop or a liquidation would actually fill. The [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) shows the theoretical level; the book decides how close to it you really get out.

The order book will not tell you where price is going. It will tell you, precisely, what it costs to trade at this moment, and that is information you can use on every single trade.

**Go deeper.** Chapter 7 of our 160-page ebook [Crypto Clarity](https://cryptobolt.io/ebook) covers how exchanges and order books work, with worked examples and self-test questions. A free 16-page sample is available on the [ebook page](https://cryptobolt.io/ebook).

## Maker, taker and what the book charges you for

Every order you place either adds to the book or takes from it. A limit order that rests at a price the market has not reached yet is a **maker** order: it adds liquidity and waits. An order that matches immediately against something already resting, such as a market order, is a **taker** order: it removes liquidity. Most exchanges charge takers a higher fee than makers, and some pay makers a small rebate.

On a $5,000 order, a difference of 0.02% between maker and taker fees is only $1, so for a single trade it hardly matters. For someone trading many times a week, it adds up, and it also changes behaviour. Patient limit orders cost less but may never fill, which is a cost of its own if price runs away without you. Neither style is right in every case. The useful habit is to choose deliberately, knowing what you are paying for the speed of a market order.

## Calculating slippage from the book

Slippage is the gap between the price you expected and the average price you actually got. You can estimate it from the book before you trade by walking up the asks for a buy, or down the bids for a sell.

Suppose the asks for a coin are 2 units at $100.00, 3 units at $100.10, and 5 units at $100.30. A market order to buy 6 units takes 2 at $100.00, 3 at $100.10 and 1 at $100.30. The cost is $200.00 + $300.30 + $100.30 = $600.60, an average price of $100.10. That is 0.1% above the best ask, which is the slippage on this order. A buy of 10 units would use the whole book up to $100.30 and average about $100.18.

The lesson is that the size of your order relative to the visible depth, not the quoted price, decides your real entry. On a thin book the penalty grows quickly. This is why larger orders are often split into pieces over time, and why the [live slippage checker](https://cryptobolt.io/most-useful-crypto-tools-2027) is worth running before an order that is large for the market you are trading.

## Spread as a sign of the market's health

The spread is the difference between the best bid and the best ask. A tight spread, a few hundredths of a percent on a major pair, means competition among sellers and buyers and is cheap to trade across. A wide spread means few participants, higher costs and a bigger chance that your stop will fill far from its trigger.

Spreads also widen at predictable moments: during sharp moves, around major news, in the quiet hours of weekends and for newly listed coins. If you notice the spread on your screen suddenly double, treat it as a warning that liquidity is thinner than usual, and either reduce your size or wait. Because a stop-market order fills against whatever is available, a wide spread at the wrong moment turns a planned small loss into a larger one. See [stop-loss orders explained](https://cryptobolt.io/stop-loss-orders-explained) for how this plays out.

## Spoofing and the limits of what you see

Anyone can place a large order and cancel it before it fills. Practices designed to create a false impression of demand or supply are called spoofing and are prohibited on regulated markets, though enforcement varies and crypto venues differ. Even without bad intent, resting orders can be pulled at any time by traders who see price approaching.

The sensible response is to treat large visible orders as information that may disappear, not as promises. Observe whether a wall stays when price gets close, and whether it is replaced when part of it is hit. Orders that remain and absorb selling are more meaningful than orders that vanish at the first touch. And remember that much liquidity is hidden: iceberg orders show only a small part of their size, and many large participants trade through methods that never appear on the visible book.

## Putting it together before a trade

1. Check the spread and whether it is normal for this market. 2. Walk the book for your size and calculate the average fill. 3. Decide between maker and taker based on how much you value certainty of execution. 4. Look at depth around your stop and consider where it might slip. 5. Treat any very large order as unreliable until it has survived contact with price.

None of this predicts where price will go. It tells you what it will cost to enter and leave, which is information you can use with certainty on every trade.

### Myth

A big wall in the order book guarantees price will stop there.

### Reality

Orders can be pulled at any moment. A wall is a hint of interest, and it may vanish when price gets close.

## Quick check

Asks: 2 coins at $100.00 and 3 at $100.10. You market-buy 4 coins. What is your average price?

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt, an independent project based in Pakistan. The author is not a licensed financial adviser, and nothing here is financial, investment, legal or tax advice.

Figures in worked examples are calculated, and claims about research are linked to the source where one exists. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

Keep reading

## More from the blog

Mechanics · 5 min read

### Spot vs. perpetual futures: what actually changes

Ownership, leverage, liquidation, and funding rate — the mechanics that actually differ between holding the asset and trading a derivative on it.

Read the post

Link: https://cryptobolt.io/spot-vs-futures

Mechanics · 4 min read

### Why round numbers act like support and resistance

Price stalls at $30,000 and $50,000 more often than chance would suggest. Here's why round numbers actually matter.

Read the post

Link: https://cryptobolt.io/round-number-levels

Reality Check · 5 min read

### Why CryptoBolt doesn't predict crypto prices (and what to look at instead)

"Bitcoin price prediction today" is one of the most-searched phrases in crypto. Here's why we don't answer it, and what's more useful to look at instead.

Read the post

Link: https://cryptobolt.io/why-we-dont-predict-crypto-prices

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io