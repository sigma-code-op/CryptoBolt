# Impermanent Loss Calculator for Liquidity Pools | CryptoBolt

> Free impermanent loss calculator. Enter the price change and your deposit to see the loss versus holding, value in the pool and the fees needed to break even.

Source: https://cryptobolt.io/impermanent-loss-calculator

Written and checked by the CryptoBolt founder · Reviewed November 8, 2026 · [How we build and check our tools](https://cryptobolt.io/editorial-policy)

Price change of one token vs the other (%)

Deposit value at entry (USD)

Fees earned (% of deposit, optional)

Value if you had just held

Value inside the pool

Gap vs holding

Fees earned

Pool + fees vs holding

Fees needed to break even (% of deposit)

Assumes a 50/50 constant-product pool (the Uniswap v2 design) and that the second token does not move. Concentrated-liquidity and weighted pools behave differently. Educational tool, not financial advice.

## What impermanent loss is

When you deposit two tokens into an automated market maker (AMM) liquidity pool, the pool keeps the two sides balanced by value. If the price of one token rises, arbitrage traders buy it from the pool until the pool price matches the market, and in doing so they leave the pool with *less* of the token that went up and *more* of the one that went down. When you withdraw, your share is worth less than if you had simply kept both tokens in your wallet. That shortfall is **impermanent loss**. It is called impermanent because it shrinks or disappears if the price returns to where it was when you deposited; it becomes permanent only when you withdraw while the price is away from your entry.

## The formula

For a standard 50/50 constant-product pool, where one token's price changes by a factor r relative to the other:

- **Impermanent loss** = 2 × √r ÷ (1 + r) − 1 (a negative number or zero)
- **Value if held** = deposit × (1 + r) ÷ 2
- **Value in the pool** = deposit × √r

Notice that the result depends only on how far the *ratio* of the two prices has moved, not on which direction. A token that doubles and a token that halves against its partner produce the same loss percentage.

## Loss by price change

| Price change vs the other token | Impermanent loss vs holding | Fees needed to break even (% of deposit) |
| --- | --- | --- |
| -75% | -20.00% | 12.50% |
| -50% | -5.72% | 4.29% |
| -25% | -1.03% | 0.90% |
| +25% | -0.62% | 0.70% |
| +50% | -2.02% | 2.53% |
| +100% | -5.72% | 8.58% |
| +200% | -13.40% | 26.79% |
| +300% | -20.00% | 50.00% |
| +400% | -25.46% | 76.39% |
| +900% | -42.50% | 233.77% |

## Worked example

Deposit $10,000 into a 50/50 pool ($5,000 of each token). One token then doubles against the other. Holding the two tokens would have been worth $15,000. Inside the pool your share is worth about $14,142, a gap of about $858 or 5.72%. If the pool paid you 3% of your deposit in trading fees ($300) over the period, you would still be about $558 behind simply holding. To come out even you would need fees of about 8.58% of your deposit. This is the core trade-off: pools pay you fees for taking on the divergence, and whether that is enough depends on trading volume, the pool's fee tier and how far the prices move.

## When impermanent loss matters most

- **Volatile pairs** (two uncorrelated tokens) suffer the most. A pair that moves together, such as two similar stablecoins or a token and its liquid-staked version, suffers very little.
- **Large one-way moves** hurt more than small oscillations; the loss grows faster than the price move.
- **Concentrated liquidity** (ranges chosen by the provider) earns more fees per dollar while the price stays in range but amplifies the loss when it moves out. This calculator does not model it.
- **Token-specific risk** is separate from impermanent loss: a pool token can go to zero or be exploited, and no formula captures that.

## How to use the calculator

Enter how much one token has moved relative to the other (use a negative number for a fall), your deposit and, optionally, the fees you expect to earn as a percentage of the deposit. If the other token is a stablecoin, the price change is simply the volatile token's change in dollars. For a full walk-through of how pools work and how liquidity providers think about the trade-off, read [impermanent loss explained](https://cryptobolt.io/impermanent-loss-explained).

## The formula behind the number

For a standard constant-product pool, impermanent loss depends only on how much the relative price of the two tokens has changed. If the price ratio changes by a factor r, the loss compared with simply holding is 2√r ÷ (1 + r) − 1. For a 1.5x move that is about −2.0%. For a 2x move, about −5.7%. For 3x, about −13.4%. For 4x, exactly −20%. The result is the same whether the price goes up or down by the same factor, so a halving of the price (r = 0.5) produces the same −5.7% as a doubling.

## What the calculator does not include

The figure is the loss from the pool's pricing mechanism alone. It does not include trading fees earned, which offset it, or any extra reward tokens. It also does not include the change in the dollar value of your holdings, which is usually larger than the impermanent loss itself. If both tokens fall by half, you have lost about half your money in dollar terms, and impermanent loss is a small part of that.

## How to decide whether a pool is worth it

1. Estimate how far the price ratio might move over your holding period. Use a range of cases, not one number.
2. Read the loss for each case from the calculator.
3. Estimate the fees you would earn on your deposit over the same time, using recent volume figures and the pool's fee tier. Be conservative, because volume changes.
4. Compare. If fees clearly exceed the plausible loss across your cases, the pool may be reasonable. If they only exceed it in the optimistic case, it probably is not.
5. Add network fees for depositing and withdrawing. On a small deposit, they can decide the outcome.

## Stable pairs and volatile pairs

Pairs of tokens that move together, such as two stablecoins, have a small impermanent loss because the ratio barely changes. Pairs that mix a volatile coin with a stablecoin have the largest loss. Remember that stable pairs carry other risks, such as a loss of the peg, which the formula cannot capture.

For an explanation with a full worked example, read [impermanent loss explained](https://cryptobolt.io/impermanent-loss-explained). If you are comparing liquidity provision with simply holding a coin or staking it, the [staking calculator](https://cryptobolt.io/crypto-staking-calculator) shows the yield side of that comparison.

Check your understanding

## Worked example: a $1,000 deposit when one token doubles

Deposit

$1,000

Price ratio change

2x

Value if held

$1,500.00

Value in the pool

$1,414.21

Impermanent loss

-5.72%

Fees needed to break even

$85.79

You still have more dollars than you deposited, but $85.79 less than simply holding. Trading fees have to cover that gap before the pool beats holding.

### Mistakes this calculator helps you catch

- Comparing pool value to the deposit instead of to holding.
- Counting advertised APR without checking whether fees outrun impermanent loss.
- Using a volatile pair and expecting the loss to disappear. It only closes if the ratio returns.

### Rule of thumb

Pools suit pairs that move together. The more the two prices diverge, the more fees you need.

FAQ

## Impermanent loss calculator FAQ

### What is impermanent loss in simple terms?

It is the gap between what your tokens are worth inside a liquidity pool and what they would be worth if you had just held them. It appears when the prices of the two tokens move apart and shrinks if they move back.

### How do you calculate impermanent loss?

For a 50/50 pool, impermanent loss = 2 × √r ÷ (1 + r) − 1, where r is the price ratio change. A token that doubles (r = 2) gives about −5.72%; one that quadruples (r = 4) gives exactly −20%.

### Is impermanent loss real?

Yes, it is a real opportunity cost compared with holding, and it becomes a realised loss if you withdraw while prices are away from your entry. It is "impermanent" only in the sense that it can reverse if prices return.

### Can trading fees cover impermanent loss?

Sometimes. Fees go to liquidity providers, and in busy pools they can exceed the loss. The "fees needed to break even" figure shows how much you would have to earn for a given price move.

### Which pools have the least impermanent loss?

Pools of assets that move together, such as two stablecoins or a token paired with its staked version, have the smallest divergence. Pairs of unrelated volatile tokens have the most.

### Does this calculator work for Uniswap v3 or concentrated liquidity?

No. It models the classic 50/50 constant-product pool. Concentrated positions have a different payoff and can lose much more when the price leaves the chosen range.

Keep going

## Related calculators and guides

Calculator

### Staking rewards calculator

Compound rewards and convert APR to APY.

Open

Link: https://cryptobolt.io/crypto-staking-calculator

Calculator

### Crypto ROI calculator

Profit, ROI and break-even price on a spot trade.

Open

Link: https://cryptobolt.io/crypto-roi-calculator

Guide

### Impermanent loss explained

Why pool tokens can lag simply holding.

Open

Link: https://cryptobolt.io/impermanent-loss-explained

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

The formulas on this page are recomputed by automated tests, and results are estimates for planning, not predictions. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io