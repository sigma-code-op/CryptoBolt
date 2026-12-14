# How to Calculate Crypto Profit and Loss | CryptoBolt

> Step by step: crypto profit and loss on spot and futures trades, including fees, average cost, break-even, ROE, funding and why losses are hard to recover.

Source: https://cryptobolt.io/how-to-calculate-crypto-profit-and-loss

By [Harman](https://cryptobolt.io/about), founder and developer of CryptoBolt · Published 2026-11-08 · Last reviewed 2026-11-08

## At a glance

- Fees apply on both entry and exit, so the break-even price is above your entry.
- Several buys mean you track an average cost, not a single price.
- On futures, leverage and funding change the maths, and losses are asymmetric: a 50% loss needs a 100% gain to repair.

~0.2%

rise needed to break even at 0.1% fee per side

~1%

rise needed at 0.5% per side

+100%

gain needed to recover a 50% loss

## Try the numbers: Break-even after fees

It sounds trivial: you bought low and sold high, so you made money. In practice the number on your exchange screen and the number in your bank often disagree. The difference is almost always fees, several purchases at different prices, leverage or time. This guide builds the calculation up from a single spot trade to a leveraged position, so you can check any result by hand.

## Step 1: a simple spot trade

For a spot purchase with no fees, profit is the number of coins multiplied by the change in price.

**Profit = coins × (sell price − buy price)**

Buy 0.5 coins at $2,000 and sell at $2,600: 0.5 × $600 = $300, which is a 30% gain on the $1,000 spent. The percentage is the return on investment (ROI): profit divided by the amount invested.

## Step 2: add fees on both sides

Exchanges charge a fee on the buy and another on the sell, usually a percentage of the trade value. With a 0.1% fee each way, $1,000 buys about 0.4995 coins after the buy fee, and selling them at $2,600 returns about $1,297.40 after the sell fee. Net profit is about $297.40, or 29.74%. Fees look small on a big move, but they matter on small ones and for frequent traders. Run your own numbers in the [crypto ROI calculator](https://cryptobolt.io/crypto-roi-calculator), or use the [altcoin profit calculator](https://cryptobolt.io/altcoin-profit-calculator) to see profit, ROI and break-even price for a specific coin with fees included.

## Step 3: several purchases mean an average cost

If you bought in several steps, your break-even is the weighted average price, not the simple average of the prices:

**Average price = total cost ÷ total coins**

Buy 0.1 coin at $60,000, 0.2 at $50,000 and 0.3 at $40,000: total cost $28,000 for 0.6 coin, an average of about $46,667, not $50,000. The [average price calculator](https://cryptobolt.io/crypto-average-price-calculator) does this for up to five buys. Remember that tax authorities may require a specific lot-matching method rather than an average.

## Step 4: realised versus unrealised

A position you still hold has an **unrealised** profit or loss: it exists on paper and changes every second. It becomes **realised** only when you sell. Mixing them up is how people feel richer or poorer than they are. Use your average cost and today's price to measure the unrealised figure, and the sale proceeds to measure the realised one.

## Step 5: leveraged futures

On a futures position, your margin controls a larger position, and profit and loss are measured on the full position value, not on your margin.

- **Position value** = margin × leverage
- **Units** = position value ÷ entry price
- **Gross PnL (long)** = units × (exit − entry); for a short, units × (entry − exit)
- **Fees** = fee rate × entry value + fee rate × exit value
- **Net PnL** = gross PnL − fees
- **ROE** (return on equity) = net PnL ÷ margin

A long at $60,000 closed at $63,000, with $1,000 margin, 10x leverage and a 0.05% fee per side, has a position of $10,000, a gross profit of $500, fees of about $10.25, net profit of $489.75 and an ROE of about 48.98%. The price moved 5%; the equity moved about 49%. Leverage multiplies both directions, so a 5% fall would have cost about half the margin plus fees. Use the [futures profit calculator](https://cryptobolt.io/crypto-profit-calculator) for your own trade and the [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) to check the position would survive until your exit.

## Step 6: funding on perpetual contracts

Perpetual futures have no expiry, so exchanges use a [funding rate](https://cryptobolt.io/glossary#funding-rate) to keep the contract near the spot price. While you hold a position, you pay or receive funding at regular intervals. At 0.01% every eight hours on a $10,000 position, that is $1 per payment, $3 a day, about $90 a month: small for a day, meaningful for a month. The [funding fee calculator](https://cryptobolt.io/funding-fee-calculator) handles it, and [funding rates explained](https://cryptobolt.io/funding-rate-explained) shows why the sign changes.

## Step 7: the asymmetry of losses

A loss needs a larger gain to recover, because the base is smaller after the loss.

| Loss | Gain needed to get back to even |
| --- | --- |
| −10% | +11.1% |
| −20% | +25.0% |
| −50% | +100.0% |
| −75% | +300.0% |
| −90% | +900.0% |

This is the strongest argument for limiting risk per trade, which is covered in [position sizing and the 1% rule](https://cryptobolt.io/position-sizing-and-the-one-percent-rule).

## A full worked example, start to finish

Seeing all the steps in one place helps. You buy 2 coins at $100 each and pay a 0.10% fee. You later sell both at $110 and pay 0.10% again.

- **Buy:** 2 × $100 = $200, plus a fee of $0.20, so you spend $200.20.
- **Sell:** 2 × $110 = $220, minus a fee of $0.22, so you receive $219.78.
- **Profit:** $219.78 − $200.20 = **$19.58**.
- **Return:** $19.58 ÷ $200.20 ≈ **9.78%**.

The headline price move was 10%, but your return was 9.78%, because fees took a small bite on each side. On a small, short trade that is a rounding error. On a trade that makes 0.5%, the same fees could erase most of the gain, which is why it matters to include them.

Now test the other direction. If you had sold at $95 instead, you would receive $189.81 after a $0.19 fee, for a loss of $10.39, or about 5.19%. The loss is a little larger than the 5% price drop, again because of fees. Fees always make a winning trade smaller and a losing trade larger.

## Common mistakes

- Comparing ROE with the price move as if they were the same number.
- Forgetting fees, especially on frequent or small trades.
- Using a simple average of prices when the buys were different sizes.
- Ignoring funding on a position held for weeks.
- Treating an unrealised gain as money in the bank.
- Assuming a leveraged position will last until the target without checking liquidation.

## A repeatable checklist

1. Write down entry, exit, size and fees before you trade. 2. Calculate the break-even price, not just the target. 3. For futures, calculate liquidation, funding and ROE as well as PnL. 4. After the trade, record the realised result, including fees, in a journal.

Tax rules for crypto vary widely, and none of the figures here is tax or financial advice.

## A reference table of the key formulas

Once you know the steps, a short list of formulas covers most situations. In each, "notional" means position size multiplied by price.

| Quantity | Formula |
| --- | --- |
| Spot profit | (sell price − buy price) × units − fees |
| Return on investment | profit ÷ amount invested |
| Average cost | total spent ÷ total units |
| Break-even sell price (spot) | buy price × (1 + fee rate) ÷ (1 − fee rate) |
| Futures profit (long) | (exit price − entry price) × units − fees − funding |
| Futures profit (short) | (entry price − exit price) × units − fees − funding |
| Return on equity (ROE) | profit ÷ margin used |
| Margin required | notional ÷ leverage |

Keeping these on a card next to your screen removes much of the guesswork. The [crypto profit calculator](https://cryptobolt.io/crypto-profit-calculator) applies them for you, but knowing what is happening underneath lets you notice when a number looks wrong.

## Two common errors that distort results

**Mixing up return on investment with return on equity.** A 5% move on a 10x futures position is a 50% return on the margin. Quoting the first number when the second matters, or the reverse, makes results look better or worse than they are. When comparing trades, always state the base: the whole account, the margin, or the notional value.

**Ignoring the stablecoin leg.** Many pairs are quoted in a stablecoin, and a small deviation from one dollar can matter on large trades. On a $50,000 position, a 0.2% deviation is $100. If your accounting is in your local currency, the exchange rate between that currency and the stablecoin adds a second source of profit or loss that has nothing to do with the coin you traded.

## Building a trade log you can trust

A reliable log is a simple table with one row per trade. Record the date, the instrument, the direction, the entry and exit prices, the size, the fees paid, the funding paid or received, and the final profit or loss in your accounting currency. Add one column for the reason you entered and one for whether you followed your plan.

With fifty or more rows, the log allows real analysis: your average win and average loss, your win rate, your expectancy per trade and your largest losing streak. Those figures say far more about your trading than the balance on a given day, which is heavily influenced by the market's mood. They also provide the records you need if you have to report gains and losses for tax purposes, and the rules for that depend on your country.

## Doing the calculation before the trade

All of the above is more valuable in advance than afterwards. Before you place an order, work out three numbers: the loss if your stop is hit, the gain if your target is hit, and the price at which you break even after fees. If the potential gain is not clearly larger than the potential loss once costs are included, the trade is not worth taking, however confident you feel. Doing this takes less than a minute, and it is the habit that most reliably separates a plan from a hope.

### Myth

If the price is above where I bought, I am in profit.

### Reality

After fees (and spread, and funding on futures) the break-even is higher than your entry price. Profit starts above that line.

## Quick check

With 0.1% fee on both the buy and the sell, roughly how much must price rise to break even?

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt, an independent project based in Pakistan. The author is not a licensed financial adviser, and nothing here is financial, investment, legal or tax advice.

Figures in worked examples are calculated, and claims about research are linked to the source where one exists. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

Keep reading

## More from the blog

Risk · 6 min read

### Position sizing and the 1% rule: how big should a crypto trade be?

Decide how much you can lose first, then let the stop distance set the size. A worked example of the 1% rule and where leverage fits.

Read the post

Link: https://cryptobolt.io/position-sizing-and-the-one-percent-rule

Mechanics · 5 min read

### Crypto funding rates: what the number on your futures screen means

The small percentage next to every perpetual contract quietly tells you which side of the market is crowded — here's how to actually read it.

Read the post

Link: https://cryptobolt.io/funding-rate-explained

Mechanics · 5 min read

### Spot vs. perpetual futures: what actually changes

Ownership, leverage, liquidation, and funding rate — the mechanics that actually differ between holding the asset and trading a derivative on it.

Read the post

Link: https://cryptobolt.io/spot-vs-futures

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io