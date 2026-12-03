# The real cost of a trade: fees, spread and slippage

> Lesson 5: what trading really costs. Fees, spread and slippage explained simply, with a break-even cost calculator that shows how fast small costs add up.

Source: https://cryptobolt.io/course-trading-costs

Course map

0 of 12 lessons complete

Foundations

1. [1What trading is (and what it is not)](https://cryptobolt.io/course-what-is-trading)
2. [2How a market works: buyers, sellers and price](https://cryptobolt.io/course-how-markets-work)
3. [3Reading a price chart: candles and timeframes](https://cryptobolt.io/course-how-to-read-candlestick-charts)

Placing your first trade

1. [4Order types: market, limit and stop](https://cryptobolt.io/course-order-types)
2. [5The real cost of a trade](https://cryptobolt.io/course-trading-costs)
3. [6Leverage and liquidation, explained simply](https://cryptobolt.io/course-leverage-for-beginners)

Protecting your money

1. [7How much to risk: position sizing](https://cryptobolt.io/course-position-sizing)
2. [8Stops and risk-reward](https://cryptobolt.io/course-stop-loss-and-risk-reward)
3. [9Your biggest opponent](https://cryptobolt.io/course-trading-psychology)

Building a process

1. [10Simple analysis: trend, support and resistance](https://cryptobolt.io/course-trend-support-resistance)
2. [11Your trading plan and journal](https://cryptobolt.io/course-trading-plan-and-journal)
3. [12Your first 30 days: a safe practice plan](https://cryptobolt.io/course-first-30-days)

[Course overview](https://cryptobolt.io/trading-course)

Placing your first trade. Lesson 5 of 12. About 11 minutes.

# The real cost of a trade: fees, spread and slippage

**By the end of this lesson:** Calculate the full cost of a round-trip trade and understand why overtrading quietly drains accounts.

"Trading is free!" is a common claim. It is not. Every trade has costs, and they are charged whether you win or lose. If you ignore them, a strategy that looks fine on paper can lose money in practice.

## The three costs of every trade

| Cost | What it is | Who you pay |
| --- | --- | --- |
| Fee | A percentage of your trade value, charged on entry and again on exit | The exchange |
| Spread | The gap between the best bid and best ask. Trading instantly means paying it | The other side of your trade |
| Slippage | Getting a worse price because your order was bigger than what was waiting at the best price | Market depth |

On a liquid pair, spread and slippage are tiny for small orders. On a small coin they can be several percent, which means you start every trade already behind.

## The round trip

A *round trip* is one full trade: buy, then sell. You pay fees on both legs. If your fee is 0.1% per side, a round trip costs about 0.2% before you even count the spread. Fees differ by exchange and account level, so check your own fee table rather than trusting a number from a blog.

## Try it: your break-even move

Change the numbers to match your exchange and the pair you trade. Fees and slippage apply on both entry and exit; the spread is paid once across the round trip.

Trade size ($)

Fee per side (%)

Spread (%)

Slippage per side (%)

Cost of one round trip

Price must move just to break even

Cost of 10 round trips

## Why frequent trading is expensive

Costs repeat on every trade. A trader who makes 10 round trips a day at 0.25% each pays about 2.5% of their position size per day in friction alone. Over a month of weekdays that is more than 50% of the position size, and the trader has to be consistently skilled just to cover it. This is a main reason short-term trading is so hard for beginners.

## Costs you only meet later

- **Funding fees** on perpetual futures, paid between longs and shorts every few hours. See [funding rates explained](https://cryptobolt.io/funding-rate-explained).
- **Withdrawal and network fees** when you move coins out of an exchange.
- **Taxes** in many countries on profits. Rules vary, so ask a qualified local professional.

To practise the arithmetic on a real position, try our [profit and loss guide](https://cryptobolt.io/how-to-calculate-crypto-profit-and-loss) and the [ROI calculator](https://cryptobolt.io/crypto-roi-calculator), which both include fees.

## A cost calculation worth doing once

Costs feel small on one trade and large over many. Take a simple setup: you trade $1,000 per position, pay a 0.10% fee on entry and 0.10% on exit, and also lose about 0.05% to slippage on each side. That is 0.30% per round trip, or $3 on a $1,000 trade.

Now suppose you make 20 round trips in a month. Costs alone come to about $60, or 6% of the $1,000 you used per trade. Your trades must earn more than that just to break even. A beginner who makes 100 small trades with the same setup pays about $300 in costs, which is 30% of the $1,000 used per trade, before earning a cent.

## Three costs, three different causes

- **Fees** are charged by the exchange as a percentage of the trade. They are known in advance.
- **Spread** is the gap between the best buy price and the best sell price. If you buy and sell instantly you pay it every time.
- **Slippage** is the difference between the price you expected and the price you got, usually because your order was larger than the size available at the best price.

On a large, liquid coin the spread can be tiny and slippage small. On a lightly traded coin, the spread alone can be a noticeable fraction of your expected profit.

## Costs that depend on how long you hold

On perpetual futures, a funding payment is exchanged between long and short traders at regular intervals. When funding is positive, longs pay shorts; when negative, the opposite. A small rate can look harmless, but it repeats several times a day. At 0.01% per eight hours, a long position pays about 0.03% per day, close to 11% per year on the position size if the rate stayed the same, which it rarely does. That is why a trade you plan to hold for weeks needs a different cost check from one you hold for an hour.

Leverage also makes cost percentages larger relative to your own money. A 0.30% round-trip cost on a position ten times your margin is 3% of your margin, before the trade has even moved.

## A pre-trade cost checklist

1. Write the fee rate you actually pay, not the headline one. Fee tiers and token discounts change it.
2. Look at the order book. If your size would eat several levels, estimate the slippage.
3. Add the likely funding cost if the trade will run past a funding time.
4. Compare the total with the profit you expect. If costs take more than a fifth of the expected gain, the trade needs a better reason or a different size.

The {{funding-fee-calculator|funding fee calculator}} and the {{crypto-profit-calculator|profit calculator}} can run these numbers for you, and doing so before you enter is one of the cheapest habits you can build.

## Scenario: the true price of a $1,000 round trip

A trade has a 0.1% fee each side ($2 in total), a spread of 0.1% ($1) and slippage of about 0.05% ($0.50). That is about $3.50, or 0.35% of the trade. Price must move more than 0.35% in your favour just to get you back to even. Do ten such trades a day and the costs alone are 3.5% a day before the market has done anything.

### Common beginner mistakes here

- Ignoring the cost of frequent small trades.
- Not checking fees at higher volume tiers or with a discount token.
- Forgetting funding when comparing futures to spot.

## What to remember

- Every trade costs fees, spread and slippage. You pay them win or lose.
- A round trip pays fees twice, so your price must move enough just to break even.
- Overtrading multiplies costs; fewer, planned trades protect your account.

## Check your understanding

Four quick questions. Wrong answers are fine: the explanation is where you learn.

Your progress is saved in this browser only.

Educational content only, not financial advice. Trading carries a high risk of loss. Examples use made-up numbers. See our [editorial policy](https://cryptobolt.io/editorial-policy).

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

This lesson is educational and does not promise profit. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io
