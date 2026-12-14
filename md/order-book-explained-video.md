# How to read an order book (Video) | CryptoBolt

> A 48-second animated guide to the crypto order book: what bids and asks are, how the spread is measured, how a market order walks up the book and causes...

Source: https://cryptobolt.io/order-book-explained-video

# How to read an order book

Bids, asks, the spread and slippage, animated.

## What you will learn

- The difference between bids (buyers) and asks (sellers)
- How the spread is the best ask minus the best bid
- Why a market order can fill at a worse average price than the one on screen

Read the transcript

Asks are sellers' orders waiting to sell, listed above the middle line. Bids are buyers' orders waiting to buy, listed below it. The spread is the best ask minus the best bid; in the example it is 0.01, and a tight spread usually means a liquid market. A market order to buy 10 units takes the cheapest asks first and then moves up the book to more expensive ones, so the average fill price ends up above the best ask. That gap is slippage. A very large bid, a so-called wall, can look like support, but it is only a promise and can be cancelled at any time. Remember: bids are buyers and asks are sellers, a wide spread or thin book means more slippage, and walls are hints, not guarantees. The numbers are illustrative and this is educational content, not financial advice.

## A worked example

Suppose the best bid is 100.00 and the best ask is 100.01, so the spread is 0.01. You send a market order to buy 10 units. The book has 4 units at 100.01, 3 at 100.02 and 3 at 100.03.

| Price level | Units filled | Cost |
| --- | --- | --- |
| 100.01 | 4 | 400.04 |
| 100.02 | 3 | 300.06 |
| 100.03 | 3 | 300.09 |
| Total | 10 | 1,000.19 |

Your average fill is 100.019, a little above the best ask of 100.01. That difference is slippage. In a thin book, with fewer units at each level, the average fill would be worse. The numbers are illustrative.

## Common mistakes

- Treating a large resting order as guaranteed support or resistance. It can be cancelled at any moment.
- Sending a large market order into a thin book and getting a worse average price than expected.
- Looking only at the last traded price and ignoring the spread.
- Forgetting that the book changes constantly, so a screenshot is out of date almost immediately.

## Frequently asked questions

What is the spread?

The spread is the best ask minus the best bid. A tight spread usually means a liquid market with low trading costs.

What is slippage?

Slippage is the difference between the price you expected and the average price you actually got. It is larger when the order is big or the book is thin.

Is a big wall in the order book a reliable signal?

Not by itself. Walls can be real, but they can also be moved or cancelled. Treat them as a hint and check volume and price action too.

How do I avoid slippage?

Use limit orders when you can, trade liquid markets, and split large orders into smaller ones.

## Keep reading

[How to read an order book](https://cryptobolt.io/how-to-read-an-order-book)

[Why round numbers act like support and resistance](https://cryptobolt.io/round-number-levels)

[Open interest explained](https://cryptobolt.io/open-interest-explained)

[Crypto trading terminal](https://cryptobolt.io/crypto-trading-terminal)

[How to read an order book (guide)](https://cryptobolt.io/how-to-read-an-order-book)

[Glossary: spread](https://cryptobolt.io/glossary#spread)

[Open the terminal](https://cryptobolt.io/app)

## What the animation is showing, line by line

The order book is a live list of orders that people have placed but that have not yet traded. Sell orders, called asks, are stacked above the middle line with the cheapest at the bottom of that stack. Buy orders, called bids, are stacked below it with the highest at the top of that stack. The two closest prices, the best bid and the best ask, set the spread. When someone wants to trade immediately, they cross the spread and take the best order on the other side. When they want a specific price, they leave an order in the book and wait.

This is the reason the book matters: it shows you the real cost of acting now. The price on a chart is the last price at which a trade happened. The price you will actually get depends on the orders in front of yours.

## Limit orders and market orders in the book

A limit order says "I will buy at this price or better." If it does not match an existing order, it rests in the book and becomes part of the bids. A market order says "fill me now at whatever is available." It never rests; it consumes orders from the opposite side, starting at the best price and moving outward until the whole order is filled.

That moving outward is slippage. In the worked example on this page, 10 units were filled across three price levels and the average landed slightly above the best ask. The effect is small when the book is deep and the order is small, and it grows quickly when either condition changes. Before you send a large market order, compare its size with the units shown at the nearest few levels.

## Reading depth without fooling yourself

- **Imbalance is not a forecast.** More size on the bid side can mean buyers are waiting, but they can also withdraw the moment price gets close. Treat it as a hint.
- **Walls can vanish.** A large resting order that disappears as price approaches is common. A wall that stays and absorbs trades is more meaningful than one that disappears.
- **Hidden size exists.** Some orders show only a small part of their quantity, so the visible book understates real liquidity.
- **The book changes constantly.** A screenshot is out of date within seconds, so decide using what you see at the moment of the order.

## Three habits that reduce slippage

1. Prefer limit orders when you are not in a hurry. They fix your price, at the cost of possibly not filling.
2. Trade liquid markets. A tight spread and deep book are a form of lower fees that does not appear on the fee schedule.
3. Split a large order into several smaller ones over time, so that each piece takes a small part of the available depth.

## Try it yourself

Open the [terminal](https://cryptobolt.io/crypto-trading-terminal) on a large coin and on a small one. Note the spread on each as a percentage of price. Then count how many units sit within 0.1% of the best price on each side. You will see that the same order, in dollar terms, would barely move one market and noticeably disturb the other. That difference is the main practical lesson of the order book. For a longer treatment of walls, depth and imbalance, read [how to read an order book](https://cryptobolt.io/how-to-read-an-order-book), and see [stop-loss orders explained](https://cryptobolt.io/stop-loss-orders-explained) to learn how thin books make stops slip.

## Test your understanding

Try these without looking back. The best bid is 50.00 and the best ask is 50.04. What is the spread, and as a percentage of price? (0.04, or 0.08%.) A market order to buy 5 units meets 2 units at 50.04 and 3 at 50.06. What is the average fill? (2 × 50.04 + 3 × 50.06 = 250.26, so 50.052.) How much slippage is that compared with the best ask? (0.012, about 0.02%.) Now imagine the same order in a book with only 1 unit at each level: the fill walks further up, and the average gets worse. That, in a few lines, is why depth matters as much as price, and why a small coin can cost far more to trade than its quoted fee suggests.

When you can answer these quickly, you are reading the book the way traders do: as a price list with a cost attached to size.

## More video guides

Video guide

### Leverage and liquidation explained

What actually happens when a leveraged futures position is liquidated.

Watch

Link: https://cryptobolt.io/leverage-liquidation-explained-video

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