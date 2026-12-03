# Stop-Loss Orders: Stop-Market vs Stop-Limit | CryptoBolt

> How crypto stop-loss orders work, the difference between stop-market and stop-limit, what slippage and wicks do to them, and how to place a stop with a reason.

Source: https://cryptobolt.io/stop-loss-orders-explained

By [Harman](https://cryptobolt.io/about), founder and developer of CryptoBolt · Published 2026-11-05 · Last reviewed 2026-11-05

## At a glance

- A stop-market order is nearly guaranteed to execute but may fill beyond your price.
- A stop-limit order guarantees a worst price but may not fill at all.
- On futures, make sure your stop is hit before your liquidation price, with room to spare.

$95

example stop level

~$93

possible stop-market fill after a gap

0

fills for a stop-limit the price jumped past

## Try the numbers: Market order slippage

A stop-loss is the most common risk tool in trading, and one of the most misunderstood. Many people assume it guarantees an exit at a chosen price. It does not. What it guarantees depends on which kind you use, and understanding the difference is worth more than any particular stop level.

## What a stop-loss is

A [stop-loss](https://cryptobolt.io/glossary#stop-loss) is an instruction that stays dormant until price reaches a level you set, called the trigger or stop price. At that moment it turns into a real order and tries to close your position. Until the trigger is reached, it is not in the [order book](https://cryptobolt.io/glossary#order-book) at all, which means nobody can see it.

The key question is what kind of order it becomes when triggered.

## Stop-market versus stop-limit

|  | Stop-market | Stop-limit |
| --- | --- | --- |
| Becomes | A [market order](https://cryptobolt.io/glossary#market-order) | A [limit order](https://cryptobolt.io/glossary#limit-order) |
| Guarantees | That you get out, if there is anyone to trade with | The worst price you will accept |
| Does not guarantee | The exit price | That you get out at all |
| Main risk | [Slippage](https://cryptobolt.io/glossary#slippage) in fast or thin markets | Price jumps past your limit and the order never fills |
| Fees | Taker | Often maker if it rests, taker if it fills immediately |

A stop-market prioritises certainty of exit over price. A stop-limit prioritises price over certainty. Neither is better in general. Which one fits depends on what you are protecting against.

## Why stops slip

Slippage on a stop is the same mechanical effect described in our piece on [reading the order book](https://cryptobolt.io/how-to-read-an-order-book): a market order fills against whatever is resting, and if size runs out at the best price it moves to the next one. A stop is more likely to suffer for two reasons.

- Stops cluster. Many traders place them at obvious levels, often just beyond a [round number](https://cryptobolt.io/glossary#round-number-level) or a recent low. When price reaches that zone, many stop-market orders fire together and all demand liquidity at the same moment.
- The moment a stop triggers is usually the moment markets are moving fastest, which is when [liquidity](https://cryptobolt.io/glossary#liquidity) is thinnest.

None of this is a reason to avoid stops. It is a reason to expect that your real exit may be worse than the number you typed in, and to size your position with that in mind.

## Wicks and the trigger price

Many exchanges let you choose what triggers the stop: the last traded price or the [mark price](https://cryptobolt.io/glossary#mark-price). A brief spike on a single venue, a [wick](https://cryptobolt.io/glossary#wick), can touch a last-price trigger and stop you out even though the market closes the candle back above your level. A mark-price trigger, which is derived from an index across venues, is less sensitive to that kind of single-exchange spike. Check which option your platform uses, because the default is not always the one you would choose.

## On futures: stops and liquidation

If you trade with [leverage](https://cryptobolt.io/glossary#leverage), the stop and the [liquidation price](https://cryptobolt.io/glossary#liquidation-price) interact. A stop that sits beyond your liquidation price is useless, because the exchange will close the position first. Work out your liquidation level before you pick a stop, and keep the stop comfortably inside it. The [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) can do that arithmetic for you.

## Placing a stop with a reason

The most common mistake is choosing a stop by feel or by a percentage that sounds comfortable. A stop works better when it is tied to something about the trade:

- **Invalidation.** Place it at the level where your reason for entering is clearly wrong, not at a random distance.
- **Volatility.** A stop tighter than the asset's normal movement will be hit by noise. Measures such as [ATR](https://cryptobolt.io/glossary#atr) express typical movement in price terms and are one way to set a distance that fits the coin you are trading.
- **Size.** Once you know the stop distance, work backwards to the position size that makes the loss acceptable. That calculation is covered in our guide to [position sizing](https://cryptobolt.io/position-sizing-and-the-one-percent-rule).

## Trigger prices, mark price and fast markets

Two details trip up many beginners on futures.

**What price triggers the stop?** Many exchanges let you choose between the last traded price and the mark price. The last price is where the most recent trade happened, and can spike on a single large order. The mark price is a smoothed reference, designed to resist manipulation, and is often used for liquidations. A stop that triggers on the last price may fire in a brief wick that the mark price ignores. Check which one your order uses and pick deliberately.

**Where does the stop live?** A stop order placed on the exchange is checked by the exchange's systems. A "mental stop", which you plan to place by hand, depends on you being awake, online and willing to act. Crypto markets run around the clock, so there is no overnight gap like in stock markets, but sudden spikes at 3 a.m. still happen. If you cannot watch the market, a stop on the exchange is far safer.

**What about outages?** Exchanges can slow down or pause under heavy load, exactly when stops matter most. You cannot remove that risk, but you can size positions so that a worse-than-planned fill does not hurt too much. As a rule of thumb, assume your real loss can exceed your planned loss, and make sure that is still acceptable.

## Practice before it costs money

How a stop behaves in a fast market is hard to appreciate from a description. Using [paper trading](https://cryptobolt.io/glossary#paper-trading) on live prices lets you see slippage and stop-outs happen with virtual funds, which is far cheaper than learning it with real ones.

**Go deeper.** Chapter 13 of our 160-page ebook [Crypto Clarity](https://cryptobolt.io/ebook) covers stop-losses and risk management, with worked examples and self-test questions. A free 16-page sample is available on the [ebook page](https://cryptobolt.io/ebook).

### Myth

A stop-loss guarantees the maximum loss I set.

### Reality

In fast markets a stop-market can fill worse, and a stop-limit can fail to fill. A stop controls intent, not the exact price.

## Quick check

Which order type can leave you still holding the position after a fast drop through your price?

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt, an independent project based in Pakistan. The author is not a licensed financial adviser, and nothing here is financial, investment, legal or tax advice.

Figures in worked examples are calculated, and claims about research are linked to the source where one exists. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

Keep reading

## More from the blog

Mechanics · 5 min read

### Spot vs. perpetual futures: what actually changes

Ownership, leverage, liquidation, and funding rate — the mechanics that actually differ between holding the asset and trading a derivative on it.

Read the post

Link: https://cryptobolt.io/spot-vs-futures

Mechanics · 6 min read

### How to read a crypto order book (and what it can't tell you)

Bids, asks, the spread and depth: what the live order book shows, and why a snapshot of resting orders is not a forecast.

Read the post

Link: https://cryptobolt.io/how-to-read-an-order-book

Mechanics · 5 min read

### Crypto funding rates: what the number on your futures screen means

The small percentage next to every perpetual contract quietly tells you which side of the market is crowded — here's how to actually read it.

Read the post

Link: https://cryptobolt.io/funding-rate-explained

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io
