# Risk-Reward Ratio and Win Rate Explained | CryptoBolt

> How risk-reward ratio and win rate combine into expectancy: two worked traders, a break-even table, losing streak maths and honest stops and targets.

Source: https://cryptobolt.io/risk-reward-ratio-and-win-rate

By [Harman](https://cryptobolt.io/about), founder and developer of CryptoBolt · Published 2026-11-08 · Last reviewed 2026-11-08

## At a glance

- Measure results in R, the multiples of what you risked per trade.
- Expectancy combines win rate and reward size, which is why a 40% win rate can still make money.
- Losing streaks are a normal part of any edge, so judge a strategy only over a large sample.

33%

break-even win rate at 1:2 reward

50%

break-even win rate at 1:1

0.2R

expectancy at 40% wins and 2R winners

## Try the numbers: Win rate and expectancy

Ask a beginner what makes a good trader and the answer is usually "being right a lot". The people who last in markets tend to answer differently: they talk about how much they make when they are right compared with how much they lose when they are wrong. These two numbers, the win rate and the [risk-reward](https://cryptobolt.io/glossary#risk-reward) ratio, only mean something together. This article shows how they combine, why losing streaks are normal, and how to avoid fooling yourself with either number.

## Measuring in R

To compare trades of different sizes, measure results in R, where 1R is the amount you risk on a trade (the distance from entry to stop times your size). A trade stopped out at the stop is −1R. A trade that reaches a target twice as far as the stop is +2R. The [risk-reward ratio](https://cryptobolt.io/glossary#r-multiple) is the planned reward divided by the planned risk: with an entry at $65,000, a stop at $63,700 and a target at $69,000, the risk is $1,300, the reward is $4,000 and the ratio is about 1:3.08.

## Expectancy: the average result per trade

[Expectancy](https://cryptobolt.io/glossary#expectancy) combines the two numbers into the average result of a trade, in R:

**Expectancy = win rate × average win − loss rate × average loss**

If every win is the target and every loss is the stop, that becomes win rate × ratio − (1 − win rate). A positive number means the plan, if it works as described, makes money on average over many trades. A negative number means it does not, however good individual trades feel.

## Two traders, one lesson

Trader A wins 60% of trades but takes profit early, so wins are only 0.5R. Expectancy = 0.60 × 0.5 − 0.40 × 1 = **−0.10R** per trade. Despite winning most trades, A slowly loses money.

Trader B wins only 35% of trades but lets winners run to 3R. Expectancy = 0.35 × 3 − 0.65 × 1 = **+0.40R** per trade. B is wrong almost two times out of three and still makes money.

The numbers are illustrative, and real trades do not always reach their full targets or stop out exactly. The point is the structure: a high win rate with small wins and large losses is fragile, and a low win rate with large wins can be robust.

## The break-even win rate

For any ratio there is a win rate below which the plan loses money (before fees): 1 ÷ (1 + ratio).

| Risk-reward | Break-even win rate |
| --- | --- |
| 1 : 0.5 | 66.7% |
| 1 : 1 | 50.0% |
| 1 : 1.5 | 40.0% |
| 1 : 2 | 33.3% |
| 1 : 3 | 25.0% |
| 1 : 5 | 16.7% |

Fees and slippage push the real break-even higher, so leave a margin. The [risk-reward calculator](https://cryptobolt.io/risk-reward-calculator) computes the break-even win rate and expectancy for your own levels.

## Losing streaks are normal

A common mistake is to abandon a sound plan after a few losses in a row. Even good plans produce streaks. If your win rate is 35%, each trade loses with probability 65%, so any particular run of five trades has about an 11.6% chance of being all losses (0.65 to the power of five). Over a hundred trades, runs like that are expected to appear. With 1% risk per trade, five losses in a row cost about 4.9% of the account: uncomfortable, survivable. With 10% risk per trade the same streak costs about 41% and ends the plan. Streaks are why [position sizing](https://cryptobolt.io/position-sizing-and-the-one-percent-rule) matters as much as the ratio.

## Setting stops and targets honestly

- **Stop where the idea is wrong.** A stop placed only to make the ratio look better will be hit by ordinary movement. See [stop-loss orders explained](https://cryptobolt.io/stop-loss-orders-explained) for how stops fill and slip.
- **Target where the market has a reason to go.** Previous highs and lows, round numbers and retracement levels are more credible than an arbitrary multiple. The [Fibonacci calculator](https://cryptobolt.io/fibonacci-retracement-calculator) lists common levels.
- **Account for costs.** Fees and funding reduce the reward and increase the loss. The [futures profit calculator](https://cryptobolt.io/crypto-profit-calculator) shows the net figure.
- **Do not widen a stop to avoid a loss.** That changes the ratio after the fact and is the usual way small losses become large ones.

## How costs shift the break-even

The break-even win rates in the table above ignore fees and slippage. Add a realistic cost and they move. Suppose costs equal 0.1R per trade, meaning every trade loses a tenth of your planned risk to costs.

- At **1:1**, a winner nets +0.9R and a loser costs −1.1R. Break-even is a win rate of 55%, not 50%.
- At **1:2**, a winner nets +1.9R and a loser costs −1.1R. Break-even is about 37%, not 33%.

The tighter your stops and the more often you trade, the larger the cost is in relation to your risk, and the more these shifts matter. A strategy that looks marginally profitable before costs can easily be unprofitable after them.

Practical consequence: when you test an idea, record your real costs in R from the first trade. When you plan a trade, prefer setups where the reward is large compared with both the risk and the cost of trying. And be suspicious of any approach that depends on very small stops and very high frequency, because that is exactly where costs dominate.

## Do not trust a short sample

A win rate measured over twenty trades is nearly meaningless: luck dominates. Record every trade, including the ones you skipped for rule violations, and look at expectancy over at least a few dozen trades before changing anything. If you are new, test the plan with virtual funds in [paper trading](https://cryptobolt.io/crypto-paper-trading) first, and run the rules over a few years of past candles in the [crypto backtester](https://cryptobolt.io/crypto-backtester), which reports win rate, expectancy and drawdown after fees and checks the result on data the strategy has not seen. Beware also of survivorship bias: the traders who post screenshots of 10R wins rarely show the dozens of −1R trades around them.

## A short checklist

1. Write the entry, stop and target before you place the trade. 2. Check the ratio and the break-even win rate. 3. Ask honestly how often similar setups reach the target. 4. Size the position so the stop costs a small, fixed percentage. 5. Log the result in R, fees included.

Nothing here is financial advice; leveraged trading can lose more than you expect, and past results do not predict future ones.

## The formula for expectancy

Expectancy is the average amount you expect to make or lose per trade, measured in R, where one R is the amount you risk. The formula is:

**Expectancy = (win rate × average win) − (loss rate × average loss)**

Take a trader who wins 40% of the time, makes 2.5R on winners and loses 1R on losers. The result is (0.40 × 2.5) − (0.60 × 1) = 1.0 − 0.6 = +0.4R per trade. Over 100 trades, taking this at face value, that is about 40R. If one R is $50, that is $2,000.

Now consider a trader who wins 70% of the time but makes only 0.5R on winners while losing 1R on losers. The result is (0.70 × 0.5) − (0.30 × 1) = 0.35 − 0.30 = +0.05R. The high win rate looks impressive, but the average gain per trade is close to zero, and costs could easily turn it negative. This is the core lesson of the topic: neither the win rate nor the reward-to-risk ratio tells you anything on its own. Only their combination does.

## Costs change the target

Fees and slippage are paid on every trade, win or lose, so they reduce the average win and increase the average loss. If a trade risks $50 and costs $3 to enter and exit, then a winner of 2R returns $97 net and a loser costs $53. Those few dollars shift expectancy by about 0.06R, which is small against +0.4R and large against +0.05R.

The practical effect is to raise the break-even win rate you need. A strategy that appears to break even before costs will lose money after them. Traders who place many trades or use tight stops feel this most, because the cost is a larger fraction of each small risk. When you evaluate a method, compute expectancy from net results, not from prices alone.

## Streaks and drawdowns you should plan for

Even a profitable method includes bad runs. The probability of a losing streak can be estimated: with a 40% win rate, the chance that any given trade loses is 60%, so the chance of five losses in a row starting at a given trade is 0.6 to the fifth power, about 7.8%. Over a few hundred trades, a streak of seven or eight losses is not unusual.

If you risk 1% per trade, eight losses in a row means a drawdown of just under 8%, which is survivable. If you risk 5% per trade, the same streak costs roughly a third of the account, and recovering requires a gain of about 50%. This is why position sizing and expectancy go together. See [position sizing and the 1% rule](https://cryptobolt.io/position-sizing-and-the-one-percent-rule) for how to set the risk, and the [losing streak calculator](https://cryptobolt.io/losing-streak-calculator) to test your own numbers.

## How to estimate your own numbers honestly

Your win rate and average win and loss are not something to guess; they come from records. Keep a journal of at least thirty trades under the same rules, and preferably many more, before you trust the figures. A short sample is heavily influenced by luck: with twenty trades, a method with a true 45% win rate could easily show 30% or 60%.

Calculate the average win and average loss in R, including costs. Then check whether the result changes much if you drop your best trade. A method whose profit comes from one outlier is much less reliable than one that is spread over many trades. Finally, test it on a different period of market conditions, because a strategy that thrives in a trend can struggle in a range.

## Using targets without fooling yourself

It is tempting to select a target ratio, such as 3R, and assume that profits follow. A target is only useful if the market offers it. Before you place the trade, look at the chart and ask whether there is a plausible path to the target without running into an obvious level that has stopped price before. If the nearest level of resistance is only 1.5R away, a 3R target is wishful, and the realistic ratio is lower than the one you wrote down.

The cleanest approach is to let the market and your plan determine the stop and the target, calculate the ratio that results, and take the trade only if the maths works at a realistic win rate. If it does not, skip it. The ability to pass on a trade that does not pay enough is a large part of what the research on consistent traders describes.

### Myth

A high win rate means a good strategy.

### Reality

Many small wins can be erased by a few large losses. Win rate only means something together with the average win and loss.

## Quick check

What is the break-even win rate when you target 2R and risk 1R?

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt, an independent project based in Pakistan. The author is not a licensed financial adviser, and nothing here is financial, investment, legal or tax advice.

Figures in worked examples are calculated, and claims about research are linked to the source where one exists. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

Keep reading

## More from the blog

Risk · 6 min read

### Position sizing and the 1% rule: how big should a crypto trade be?

Decide how much you can lose first, then let the stop distance set the size. A worked example of the 1% rule and where leverage fits.

Read the post

Link: https://cryptobolt.io/position-sizing-and-the-one-percent-rule

Mechanics · 6 min read

### Stop-loss orders explained: stop-market, stop-limit and why they slip

Stop-market versus stop-limit, trigger prices, slippage and wicks: what a stop-loss really guarantees, and what it doesn't.

Read the post

Link: https://cryptobolt.io/stop-loss-orders-explained

Reality Check · 6 min read

### How much can you realistically make day trading crypto?

"Make $1000 a day" is everywhere. Here's what published research on day traders actually found — and a more honest way to test a strategy first.

Read the post

Link: https://cryptobolt.io/day-trading-crypto-realistic-returns

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io