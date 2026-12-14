title: How to read a crypto order book (and what it can't tell you)
meta_title: How to Read a Crypto Order Book
og_title: How to Read a Crypto Order Book (and What It Can't Tell You)
date: 2026-11-05
section: Mechanics
readtime: 6 min read
emoji: 📚
color: rgba(79,216,232,.08)
summary: How to read a crypto order book: bids, asks, the spread, market depth and slippage, plus the limits of what a snapshot of resting orders can tell you.
card_summary: Bids, asks, the spread and depth: what the live order book shows, and why a snapshot of resting orders is not a forecast.
keywords: how to read order book crypto, crypto order book explained, bid ask spread crypto, market depth crypto, order book depth, slippage crypto
related: spot-vs-futures, round-number-levels, why-we-dont-predict-crypto-prices
---
Every price you see on a crypto chart is the result of a queue of orders waiting to be filled. That queue is the [order book](glossary#order-book), and learning to read it explains a lot of things that otherwise look random: why a market order sometimes fills at a worse price than the one on screen, why thin altcoins jump around, and why the same trade size can be trivial on one pair and expensive on another.

{{video:order-book-explained}}

## The two sides of the book

The book has two columns. The **bids** are buy orders: each one says "I will buy this much at this price or lower." The **asks** (also called offers) are sell orders: "I will sell this much at this price or higher." Bids are listed from the highest price down, asks from the lowest price up, so the two best prices sit next to each other in the middle.

The highest bid is the best price you can sell at right now. The lowest ask is the best price you can buy at right now. The gap between them is the [spread](glossary#spread).

| Term | What it means | Who it serves |
|---|---|---|
| Best bid | Highest price a buyer is currently willing to pay | Someone selling immediately |
| Best ask | Lowest price a seller is currently willing to accept | Someone buying immediately |
| Spread | Best ask minus best bid | The cost of trading instantly |
| Depth | How much size is resting at each price level | Anyone placing a large order |

## What happens when you place an order

A [limit order](glossary#limit-order) joins the book at the price you choose and waits. If nobody trades with it, it just sits there. This is why limit orders are called "making" liquidity, and why exchanges usually charge a lower fee for them; the difference is explained in the glossary entry on [maker and taker](glossary#maker-taker) fees.

A [market order](glossary#market-order) does the opposite. It does not wait. It takes whatever is already resting on the other side, starting with the best price and working outward until your size is filled.

> **Example:** Suppose the asks for a coin look like this: 2 coins at $100.00, 3 coins at $100.10, and 5 coins at $100.30. You send a market order to buy 4 coins. The first 2 fill at $100.00. The next 2 fill at $100.10. Your average price is $100.05, not the $100.00 you saw on screen. That difference is [slippage](glossary#slippage).

Slippage is not a malfunction. It is the direct, mechanical result of your order being larger than the size available at the best price.

## Depth: how much size sits where

The number next to each price is the quantity resting there. Adding those quantities up as you move away from the middle price gives the [order book depth](glossary#order-book-depth). A deep book has a lot of size close to the current price, so a big order moves the price only slightly. A shallow book has gaps, so the same order walks through several price levels.

This is the main reason large-cap pairs such as BTC/USDT behave differently from small altcoins. With the same $50,000 market order, one book barely notices and the other can move by several percent. If you trade smaller coins, check the depth before you check the chart. The [crypto trading terminal](crypto-trading-terminal)'s depth view is built for exactly that.

## Reading imbalance, carefully

It is tempting to look at the book and see a forecast: far more bids than asks must mean price is going up. In practice that conclusion is unreliable, for three reasons.

- **Orders can be cancelled.** Resting orders cost nothing to remove. A large bid can vanish the moment price approaches it, which is sometimes called spoofing when it is done deliberately to create a false impression.
- **Hidden size exists.** Some orders are split into small pieces or placed only as price approaches, so the visible book understates real interest.
- **Both sides get hit.** A big wall of bids can be filled by sellers just as easily as it can hold price. Resting size tells you where orders are, not what the next trade will be.

So treat the book as a description of the present, not a prediction. It is excellent for judging the cost of getting in or out, and for seeing where size is concentrated, such as around a [round number level](glossary#round-number-level). It is a weak tool for guessing direction. That is the same reason CryptoBolt does not publish price forecasts, which we explain in [why we don't predict crypto prices](why-we-dont-predict-crypto-prices).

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
- On futures, remember that your size also affects where a stop or a liquidation would actually fill. The [liquidation price calculator](liquidation-price-calculator) shows the theoretical level; the book decides how close to it you really get out.

The order book will not tell you where price is going. It will tell you, precisely, what it costs to trade at this moment, and that is information you can use on every single trade.

**Go deeper.** Chapter 7 of our 160-page ebook [Crypto Clarity](ebook) covers how exchanges and order books work, with worked examples and self-test questions. A free 16-page sample is available on the [ebook page](ebook).

## Maker, taker and what the book charges you for

Every order you place either adds to the book or takes from it. A limit order that rests at a price the market has not reached yet is a **maker** order: it adds liquidity and waits. An order that matches immediately against something already resting, such as a market order, is a **taker** order: it removes liquidity. Most exchanges charge takers a higher fee than makers, and some pay makers a small rebate.

On a $5,000 order, a difference of 0.02% between maker and taker fees is only $1, so for a single trade it hardly matters. For someone trading many times a week, it adds up, and it also changes behaviour. Patient limit orders cost less but may never fill, which is a cost of its own if price runs away without you. Neither style is right in every case. The useful habit is to choose deliberately, knowing what you are paying for the speed of a market order.

## Calculating slippage from the book

Slippage is the gap between the price you expected and the average price you actually got. You can estimate it from the book before you trade by walking up the asks for a buy, or down the bids for a sell.

Suppose the asks for a coin are 2 units at $100.00, 3 units at $100.10, and 5 units at $100.30. A market order to buy 6 units takes 2 at $100.00, 3 at $100.10 and 1 at $100.30. The cost is $200.00 + $300.30 + $100.30 = $600.60, an average price of $100.10. That is 0.1% above the best ask, which is the slippage on this order. A buy of 10 units would use the whole book up to $100.30 and average about $100.18.

The lesson is that the size of your order relative to the visible depth, not the quoted price, decides your real entry. On a thin book the penalty grows quickly. This is why larger orders are often split into pieces over time, and why the [live slippage checker](most-useful-crypto-tools-2027) is worth running before an order that is large for the market you are trading.

## Spread as a sign of the market's health

The spread is the difference between the best bid and the best ask. A tight spread, a few hundredths of a percent on a major pair, means competition among sellers and buyers and is cheap to trade across. A wide spread means few participants, higher costs and a bigger chance that your stop will fill far from its trigger.

Spreads also widen at predictable moments: during sharp moves, around major news, in the quiet hours of weekends and for newly listed coins. If you notice the spread on your screen suddenly double, treat it as a warning that liquidity is thinner than usual, and either reduce your size or wait. Because a stop-market order fills against whatever is available, a wide spread at the wrong moment turns a planned small loss into a larger one. See [stop-loss orders explained](stop-loss-orders-explained) for how this plays out.

## Spoofing and the limits of what you see

Anyone can place a large order and cancel it before it fills. Practices designed to create a false impression of demand or supply are called spoofing and are prohibited on regulated markets, though enforcement varies and crypto venues differ. Even without bad intent, resting orders can be pulled at any time by traders who see price approaching.

The sensible response is to treat large visible orders as information that may disappear, not as promises. Observe whether a wall stays when price gets close, and whether it is replaced when part of it is hit. Orders that remain and absorb selling are more meaningful than orders that vanish at the first touch. And remember that much liquidity is hidden: iceberg orders show only a small part of their size, and many large participants trade through methods that never appear on the visible book.

## Putting it together before a trade

1. Check the spread and whether it is normal for this market.
2. Walk the book for your size and calculate the average fill.
3. Decide between maker and taker based on how much you value certainty of execution.
4. Look at depth around your stop and consider where it might slip.
5. Treat any very large order as unreliable until it has survived contact with price.

None of this predicts where price will go. It tells you what it will cost to enter and leave, which is information you can use with certainty on every trade.