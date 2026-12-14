# Crypto Profit Calculator: FET, NEAR, ANKR, SOL & More

> Free crypto profit calculator: net profit, ROI, fees and break-even for FET, NEAR, ANKR, DOGE, SOL, XRP and more. Enter buy price, sell price and fees.

Source: https://cryptobolt.io/altcoin-profit-calculator

Coin

Amount invested (USD)

Buy price (USD per coin)

Sell price (USD per coin)

Trading fee per side (%)

Target profit (%)

Coins bought (FET)

Total fees (buy + sell)

Proceeds after fees

Return on investment

Break-even sell price

Sell price for target profit

Price move (buy to sell)

The prices above are placeholders, not live quotes — type in your own buy and sell prices. Spot trades only; for leverage use the [futures profit calculator](https://cryptobolt.io/crypto-profit-calculator). Excludes taxes, slippage and withdrawal fees. Educational tool, not financial advice.

## How to calculate crypto profit and ROI on a coin

The arithmetic is the same for every coin; only the price changes. For a spot trade in dollars:

- **Buy fee** = amount invested × fee %
- **Coins bought** = (amount invested − buy fee) ÷ buy price
- **Sale proceeds** = coins bought × sell price
- **Sell fee** = sale proceeds × fee %
- **Net profit** = sale proceeds − sell fee − amount invested
- **ROI** = net profit ÷ amount invested × 100

## Worked example

Suppose you put $1,000 into a coin at an illustrative price of $1.50 and sell at $2.40, paying a 0.1% fee on each side. These prices are made up for the example, not a quote for any real coin:

- Buy fee: $1.00, so $999.00 buys 666 coins
- Proceeds: 666 × $2.40 = $1,598.40, less a $1.60 sell fee = $1,596.80
- Net profit: $1,596.80 − $1,000 = $596.80, an ROI of 59.68% on a 60% price move
- Break-even sell price: about $1.503, because fees on both sides must be earned back first

## What a price move does to $1,000

At a 0.1% fee per side, here is the result of selling after a given price change. Losses are slightly larger than the price drop and gains slightly smaller, because fees come out both ways.

| Price move | Value after fees | Net profit/loss | ROI |
| --- | --- | --- | --- |
| -50% | $499.00 | -$501.00 | -50.10% |
| -25% | $748.50 | -$251.50 | -25.15% |
| -10% | $898.20 | -$101.80 | -10.18% |
| +10% | $1,097.80 | +$97.80 | +9.78% |
| +25% | $1,247.50 | +$247.50 | +24.75% |
| +50% | $1,497.00 | +$497.00 | +49.70% |
| +100% | $1,996.00 | +$996.00 | +99.60% |
| +200% | $2,994.00 | +$1,994.00 | +199.40% |
| +500% | $5,988.01 | +$4,988.01 | +498.80% |

Note the asymmetry: a 50% drop needs a 100% gain to get back to even. That is why position size and stop-loss placement matter more than any single profit target.

## How much do fees move your break-even?

| Fee per side | Price rise needed to break even | Typical source |
| --- | --- | --- |
| 0.1% | +0.20% | Spot taker fee on a large exchange |
| 0.2% | +0.40% | Smaller exchange or lower fee tier |
| 0.5% | +1.01% | Brokers and simple buy/sell apps |
| 1.0% | +2.03% | Card purchases and some on-ramps |

## Coins people calculate most

Pick any of these in the selector above, or choose "Other coin" for anything else. A few notes on what to keep in mind for each:

- **Bitcoin (BTC)** — Largest and most liquid coin, so spreads are tight and fees dominate small trades. [Live BTC page](https://cryptobolt.io/bitcoin).
- **Ethereum (ETH)** — Second-largest by market value; the ETH/BTC ratio is a common way to judge it against Bitcoin. [Live ETH page](https://cryptobolt.io/ethereum).
- **Solana (SOL)** — High-throughput smart-contract chain; futures funding and open interest give extra context. [Live SOL page](https://cryptobolt.io/solana).
- **NEAR Protocol (NEAR)** — Layer-1 smart-contract network; mid-cap, so liquidity is thinner than the top ten. [Open with NEAR selected](https://cryptobolt.io/altcoin-profit-calculator?coin=NEAR).
- **Fetch.ai (FET)** — Token tied to AI-agent projects; it trades with AI-sector sentiment and can swing hard. [Open with FET selected](https://cryptobolt.io/altcoin-profit-calculator?coin=FET).
- **Ankr (ANKR)** — Infrastructure and staking-services token; small-cap pricing means wider spreads. [Open with ANKR selected](https://cryptobolt.io/altcoin-profit-calculator?coin=ANKR).
- **Dogecoin (DOGE)** — Liquid, attention-driven meme coin with no maximum supply. [Open with DOGE selected](https://cryptobolt.io/altcoin-profit-calculator?coin=DOGE).
- **Celer Network (CELR)** — Cross-chain scaling token; low unit price, so use the extra-decimal price fields.

## Before you trust a profit number

- **Liquidity and spread.** On small-cap coins the price you actually get can differ from the chart, especially on larger orders.
- **Token unlocks and supply.** Scheduled releases of locked tokens can add selling pressure that a simple profit target ignores.
- **Taxes.** Gains are often taxable; the calculator shows pre-tax profit.
- **Position size.** Decide how much you can lose first with the [position size calculator](https://cryptobolt.io/position-size-calculator).

[Practice this trade with virtual funds in paper trading →](https://cryptobolt.io/trade)

## Why a low coin price is not a bargain

A coin priced at $0.0005 is not cheaper in any meaningful way than one priced at $500. The price per unit depends on how many units exist. What matters is the market capitalisation, which is the price multiplied by the circulating supply. A coin with a supply of 100 billion units trading at $0.0001 has a market cap of $10 million. For it to reach $1 per unit, the market cap would have to rise to $100 billion, which is larger than almost every cryptocurrency that exists. The calculator will happily show the profit from a coin reaching $1, but the question is whether that is plausible, and checking the market cap is how you find out.

## Thin markets and the real cost of trading altcoins

Smaller coins often have wide spreads and little depth in the order book. A market order of a few thousand dollars can move the price noticeably, so the price you pay is higher than the price on the screen, and the price you receive when selling is lower. Both slippage costs reduce the profit the calculator displays. The sensible approach is to add an estimate for slippage to the fee input, or to compare the planned order size with the visible depth, as described in [how to read an order book](https://cryptobolt.io/how-to-read-an-order-book).

## Risk factors specific to smaller coins

- **Concentrated holdings.** If a few wallets hold most of the supply, a single seller can crash the price.
- **Delistings.** An exchange can remove a coin, leaving you with a position that is hard to sell.
- **Unlock schedules.** Tokens held by the team or early investors may be released on a schedule, adding supply to the market.
- **Manipulation.** Pump-and-dump groups target small coins because little money can move them.

## A pre-trade routine

1. Check market cap, daily volume and the share of supply that is circulating.
2. Estimate slippage for your order size from the book.
3. Use the calculator to find the break-even price after fees and slippage.
4. Calculate the loss at your stop and size the trade so that loss is a small share of your account.

The positions that go wrong are rarely those where the maths was done and found poor. They are the ones where it was never done at all. See also the [futures profit calculator](https://cryptobolt.io/crypto-profit-calculator) if you trade these coins with leverage.

Check your understanding

## Worked example: a $1,000 altcoin trade

Invested

$1,000.00

Buy price / sell price

$0.50 / $0.80

Fee per side

0.1%

Coins bought

1,998.0

Sale proceeds

$1,598.40

Net profit after both fees

$596.80

Net ROI

59.68%

Break-even sell price

$0.5010

The price rose 60%, but the profit is 59.68%. Fees take a little off the top on the way in and a little more on the way out.

### Mistakes this calculator helps you catch

- Quoting the headline price change (+60%) instead of net ROI after both fees.
- Forgetting that the sell fee is charged on the larger sale amount, not on what you invested.
- Ignoring break-even: any sell price below it is a loss even if it is above your buy price.

### Rule of thumb

Before you buy a low-priced coin, work out the break-even sell price first. If the realistic target is not far above it, the trade is not worth the fees.

FAQ

## Crypto profit calculator FAQ

### How do I calculate profit on FET, NEAR, ANKR or any other coin?

Subtract the buy fee from your investment and divide by the buy price to get the number of coins. Multiply the coins by your sell price, subtract the sell fee, then subtract what you invested. The result is your net profit; divide by the amount invested for ROI.

### What is the break-even price of a crypto trade?

It is the sell price at which you get back exactly what you invested after paying fees on both the buy and the sell. It is always slightly above your buy price: about 0.2% higher at a 0.1% fee per side.

### Does this calculator include taxes?

No. Capital gains tax rules depend on your country and how long you held the coin. Treat the result as a pre-tax figure and check your local rules.

### Which fee should I enter?

Use the rate your exchange charges for the order type you will use. Spot taker fees on large exchanges are often a tenth of a percent per side or lower, but card purchases, brokers and small exchanges can charge far more.

### Is this for futures or leveraged trades?

No, it covers spot buys and sells. For leverage, margin and ROE use the crypto futures profit calculator, and check the liquidation price before you open the trade.

More tools

## Related calculators and guides

Calculator

### Futures profit calculator

Net PnL, ROE and fees on a leveraged trade.

Open

Link: https://cryptobolt.io/crypto-profit-calculator

Calculator

### Position size calculator

Size a trade from your risk, entry and stop-loss.

Open

Link: https://cryptobolt.io/position-size-calculator

Calculator

### Funding fee calculator

What a perpetual position costs or earns in funding.

Open

Link: https://cryptobolt.io/funding-fee-calculator

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

The formulas on this page are recomputed by automated tests, and results are estimates for planning, not predictions. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io