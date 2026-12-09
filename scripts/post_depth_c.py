# Batch C: new long-form sections. Illustrative numbers are worked by hand; none are forecasts or performance claims.

DEPTH = {}

DEPTH['how-to-read-an-order-book'] = ('## END', r'''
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
''')

DEPTH['impermanent-loss-explained'] = ('## A short checklist before you provide liquidity', r'''
## Concentrated liquidity changes the picture

The classic constant-product pool described above spreads your funds across every possible price from zero to infinity. Newer designs let providers place liquidity within a chosen price range. If price stays within the range, your capital works harder and earns fees at a higher rate for the amount deposited. If price leaves the range, your position stops earning, and it ends up entirely in the less valuable of the two tokens.

This increases both the potential fees and the exposure to impermanent loss. A narrow range magnifies the effect of a price move on your holdings, much as leverage magnifies a trade, though the mechanism differs. Many people who provide liquidity this way end up needing to monitor and adjust the range, which takes time and incurs transaction costs. A wide range behaves more like the classic pool, with lower fee income but fewer surprises. When comparing opportunities, the advertised yield is meaningless unless you know which range it assumes.

## Correlated pairs and stable pairs

Impermanent loss depends on how much the two tokens' relative prices change. If the prices move together, the loss is small. This is why pairs of two stablecoins, or of a token and its liquid-staked version, typically show much smaller impermanent loss than a pair of a volatile token and a stablecoin.

Smaller loss does not mean no risk. Stablecoins can lose their peg, and liquid-staked tokens can trade at a discount to the asset they represent, especially in stressed markets. In those cases the pool is effectively left holding the weaker token, and the "stable" pair suffers a real loss. The risk is different in kind, not absent. Always ask what could make the two assets diverge, even when they normally move together.

## Estimating whether fees can cover the loss

A simple test is to compare expected fees with expected impermanent loss over your intended holding period. Using the loss table in this article, a 2x move in one token's price produces a loss of roughly 5.7% compared with holding. If a pool earns fees of 20% a year on your deposit and you hold for six months, fees of about 10% could more than cover that loss. If the pool earns 3% a year, they will not.

Two cautions apply. Fee income is variable and tends to fall when trading volume falls, which is often when price is quiet and the loss is small anyway, or to spike during the volatile periods when the loss is largest. And the comparison assumes that you value your position in the units of the tokens you would otherwise have held. If your goal is to end up with a certain number of dollars, you need to compare in dollars; the [impermanent loss calculator](impermanent-loss-calculator) lets you test both.

## The costs people forget

Beyond impermanent loss, real-world returns are affected by:

- **Network fees.** On busy chains, depositing, withdrawing and claiming rewards each cost gas, which can swallow the earnings of a small position.
- **Reward tokens.** Many pools pay extra rewards in a separate token whose price may fall as you collect it.
- **Taxes.** In some places, adding or removing liquidity, and swapping reward tokens, can be taxable events. Check the rules where you live.
- **Smart contract risk.** A bug or an exploit in a pool or a related protocol can cause a total loss that has nothing to do with price.

Add these to your estimate before you decide whether a pool is worth the effort. For a small deposit, they often decide the outcome more than impermanent loss does.
''')

DEPTH['risk-reward-ratio-and-win-rate'] = ('## END', r'''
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

If you risk 1% per trade, eight losses in a row means a drawdown of just under 8%, which is survivable. If you risk 5% per trade, the same streak costs roughly a third of the account, and recovering requires a gain of about 50%. This is why position sizing and expectancy go together. See [position sizing and the 1% rule](position-sizing-and-the-one-percent-rule) for how to set the risk, and the [losing streak calculator](losing-streak-calculator) to test your own numbers.

## How to estimate your own numbers honestly

Your win rate and average win and loss are not something to guess; they come from records. Keep a journal of at least thirty trades under the same rules, and preferably many more, before you trust the figures. A short sample is heavily influenced by luck: with twenty trades, a method with a true 45% win rate could easily show 30% or 60%.

Calculate the average win and average loss in R, including costs. Then check whether the result changes much if you drop your best trade. A method whose profit comes from one outlier is much less reliable than one that is spread over many trades. Finally, test it on a different period of market conditions, because a strategy that thrives in a trend can struggle in a range.

## Using targets without fooling yourself

It is tempting to select a target ratio, such as 3R, and assume that profits follow. A target is only useful if the market offers it. Before you place the trade, look at the chart and ask whether there is a plausible path to the target without running into an obvious level that has stopped price before. If the nearest level of resistance is only 1.5R away, a 3R target is wishful, and the realistic ratio is lower than the one you wrote down.

The cleanest approach is to let the market and your plan determine the stop and the target, calculate the ratio that results, and take the trade only if the maths works at a realistic win rate. If it does not, skip it. The ability to pass on a trade that does not pay enough is a large part of what the research on consistent traders describes.
''')

DEPTH['round-number-levels'] = ('## The catch', r'''
## Round numbers and your own stop placement

Round numbers matter to your stops as well as to the market. Because so many traders put stops just beyond an obvious level, the area immediately past a round number tends to hold a cluster of orders. When price reaches that zone, the stops trigger and add selling or buying pressure, which can produce a quick spike through the level before price returns. This is the "wick through a round number and back" pattern described above.

For your own trades, this suggests a practical adjustment. A stop exactly at $30,000, or one tick beyond it, sits in the busiest part of the zone. Placing it a little further away, beyond the wick area, gives the trade room to survive a sweep, although it requires a smaller position size to keep the same dollar risk. The trade-off is real: a wider stop means a smaller size, and a tight one risks being hit by noise. Decide it deliberately using a measure of normal movement such as [ATR](glossary#atr), not by instinct.

## Targets just before the level

The same logic applies to profit targets. Many traders place a target at the round number itself, and because so many do, the order book can fill with sell orders at that price, and price may turn just short of it. A target placed slightly before the level, say $29,950 instead of $30,000, is more likely to be filled, at the cost of a little extra profit on the trades that go through.

There is no perfect answer, and the right distance depends on the market and the timeframe. What matters is understanding why the behaviour exists, so that you set orders where you have a reason to, not at the number everyone else sees.

## Testing the idea with a small study

To check whether round numbers matter for the coin and timeframe you trade, run a simple study. Open a daily or four-hour chart, mark the nearest round levels over the last year, and count how often price reversed within, say, 0.5% of each level compared with how often it passed through. Do the same for arbitrary levels, such as $31,370. If the round levels show noticeably more reactions, the effect is real for your market. If not, you have saved yourself from relying on it.

Keep the sample honest. It is easy to see patterns in hindsight by choosing the examples that fit. Decide the rules for what counts as a reaction before you look, count every instance, and include the times it failed. A result based on a few dozen levels is a clue, not proof, and it should feed into a plan with a stop and a size like any other idea.
''')

DEPTH['staking-apr-vs-apy'] = ('## Questions to ask before you stake', r'''
## Unbonding periods and liquidity risk

Many proof-of-stake networks require a waiting period before staked tokens can be withdrawn, often called unbonding. Depending on the network, this can range from a few days to several weeks. During that time the tokens usually earn no rewards and cannot be sold or moved. If the market falls sharply during the wait, you cannot exit at the price you wanted.

This matters most when you may need the money. A person who stakes an amount they might have to spend within a few weeks is taking a liquidity risk that the headline yield does not show. Liquid staking tokens address the problem by giving you a tradable receipt, but they bring their own risks, including a price that can drift below the value of the underlying asset in stressed markets and added smart contract risk. Whichever method you choose, find out the exit time and the exit cost before you commit, not after.
''')

DEPTH['stop-loss-orders-explained'] = ('## END', r'''
## A worked example of slippage on a stop

Assume you buy a coin at $100 with a stop-market order at $95, risking $5 per unit. In a calm market, price drifts down, touches $95 and your order fills near $94.95. The loss is about $5.05 per unit, close to plan.

Now suppose bad news hits and price drops quickly. The order book is thin below $95, and the market order is filled in pieces at $94.60, $94.20 and $93.80, for an average of about $94.20. The loss is $5.80 per unit, 16% more than planned. On a position of 100 units, that is $80 beyond the $500 you meant to risk. In an extreme gap, such as a sudden delisting announcement, the difference can be much larger.

A stop-limit order avoids the poor fill by refusing to sell below a set price, but the cost shows up differently: if price falls through your limit without trading there, the order does not fill at all and you are left holding a falling position. Neither type is superior; they trade one risk for another. The [order book](how-to-read-an-order-book) tells you how much depth sits below your stop and therefore how bad the slip could be.

## Choosing the distance with volatility

A stop that is too tight gets hit by ordinary noise, and one that is too wide makes the position small or the loss large. A common way to anchor the decision is to use average true range, which measures the typical movement of a coin over a chosen period. A stop placed one to two ATRs from entry is less likely to be triggered by routine fluctuation than one placed at a fixed percentage.

Say a coin has a daily ATR of $4 and you are buying at $100. A stop at $99 sits within normal daily movement and will probably be hit by noise. A stop at $92, two ATRs away, gives the trade room. Of course, the wider stop requires a smaller position to keep your risk constant, which is the relationship explained in [position sizing and the 1% rule](position-sizing-and-the-one-percent-rule).

Ideally the stop is placed where the idea is wrong, such as below a support level or a recent swing low, and then checked against volatility. If the logical level is too far away to fit your risk budget, the answer is a smaller trade or no trade, never a tighter stop that the market will simply trigger.

## Moving stops: when it helps and when it hurts

Moving a stop in the direction of profit, often called trailing, can lock in gains. Moving it away from the market to avoid a loss defeats the purpose of having one. Before the trade, decide the rules for any change: perhaps you move the stop to break-even after price has moved one R in your favour, or you trail below each new higher low. Writing the rule down prevents the in-the-moment improvisation that tends to follow a surge of hope or fear.

Be careful with break-even stops. Moving to the exact entry price too early often results in being stopped out on a retest and then watching the trade continue without you. Allowing room for a normal pullback is part of the cost of staying in a trade. Test different rules in your journal and on a [paper trading account](crypto-paper-trading) to see what suits your method, and keep whichever the records support.

## A pre-order checklist for stops

1. Where is the trade idea wrong, and is the stop beyond that point?
2. How does the distance compare with normal volatility?
3. Is the size set so that the loss, including fees and a margin for slippage, fits my risk limit?
4. Which type of order suits this market's liquidity, and what is the downside of each?
5. On futures, how far is the stop from the liquidation price, and which price triggers it?

If you cannot answer all five, the order is not ready. A stop is only protective when it is part of a plan, not a hopeful afterthought.
''')

DEPTH['why-we-dont-predict-crypto-prices'] = ('## The catch', r'''
## What forecasts usually get wrong

Price forecasts tend to fail in recognisable ways. The first is **overfitting**: a model is tuned to explain the past so closely that it captures noise, and then performs badly on new data. The second is **regime change**: a relationship that held during one period, such as a strong link between bitcoin and technology stocks, stops holding when conditions shift. The third is **reflexivity**: when many people act on the same forecast, their actions change the price, which can invalidate the forecast.

A fourth problem is **incentives**. A person or firm publishing a price target often benefits from attention, from subscribers or from a position they hold. This does not mean every forecaster is dishonest, only that a forecast is rarely neutral. And a fifth is **selective memory**: the forecast that was right gets recirculated for years, while the ones that were wrong disappear. If you scan old predictions, you will find that a bold call in each direction has been proved right by someone at some time, which is exactly what chance would produce.

## Probabilities instead of predictions

An honest alternative to a single price target is a range of outcomes with rough odds. For example: "If bitcoin holds above this level, the next resistance is here. If it closes below, the next support is there. I am unsure which is likelier, and I know what I will do in each case." This is not a prediction, but it is far more useful, because it connects what might happen to decisions you can take.

Thinking this way also protects you from the discomfort of being wrong. If you believed in a single outcome, any other is a failure. If you planned for several, a new development is just one branch you had already considered. You can practise this by writing short scenario notes before each trade, including what would make you exit, and reviewing them afterwards. Over time you will see how often the unexpected happens, and how much of your result depended on your response and not on your forecast.

## Reading data as conditions, not commands

Indicators such as [funding rates](funding-rate-explained), [open interest](open-interest-explained) and the [Fear & Greed index](fear-and-greed-index) describe conditions in the market. They answer questions such as how crowded the leverage is, how much risk is building up and how participants are feeling. They do not issue instructions.

A useful way to hold this distinction is to phrase each observation as a condition, not as a command. Instead of "funding is high, so sell", try "funding is high, so a reversal would hurt crowded longs and my long position would be more exposed if it happened". The second form leads to a risk decision, such as reducing size or tightening a plan, and it stays valid whether or not price actually falls.

## Building a process that does not need forecasts

Many consistent traders and long-term investors do not depend on predictions at all. They rely on:

- **A defined risk per trade** or per period, so that no single outcome is damaging.
- **A repeatable method** with a written entry, exit and size rule, tested on records.
- **Diversification of timing**, such as buying at regular intervals through [dollar-cost averaging](dollar-cost-averaging-crypto), which removes the need to pick the moment.
- **Review**, comparing what happened with what they planned, and adjusting the plan, not the story.

None of these requires knowing where price is going. All of them improve with practice and honest records. If you find yourself searching for a better forecast, it can be worth redirecting that effort into one of the four items above, where progress is measurable and does not depend on luck.
''')