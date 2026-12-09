# Batch B: new long-form sections. Illustrative numbers are worked by hand; none are forecasts or performance claims.

DEPTH = {}

DEPTH['1000-dollar-day-trap'] = ('## END', r'''
## How these posts are manufactured

It helps to know how a "$1,000 in a day" post comes into existence, because once you see the production line it stops being persuasive. A typical sequence looks like this. Someone opens many small positions, or several accounts, with different directions. Most lose, a few win, and the winner is screenshotted. The losers are never posted. Because there is a large number of attempts, a spectacular result is close to guaranteed somewhere, and that single result is presented as the outcome of a method.

Other versions are simpler still. The screenshot may come from a demo account, a competition account funded with free credit, or an image edited to show a number that never existed. Some are real but represent a rare lucky streak on an oversized position, which the author would not repeat with the same risk a second time. A few are genuine and repeatable only because the person is a professional with large capital, in which case $1,000 is a small percentage and tells you nothing about what a beginner with a small account can achieve.

In every version the missing information is the same: how many attempts, how much was risked, and what happened over the following month. A single day cannot answer any of those questions.

## The survivorship problem

Survivorship bias means you only see the cases that survived a filter. In trading content the filter is attention. People who lose money rarely announce it, and the platforms reward dramatic wins, so the posts that reach you are selected for being the best outcomes of thousands. If a thousand people each try a high-risk strategy and ten get lucky, the feed shows you those ten, and the strategy looks like it works ten times out of ten.

A useful mental exercise is to ask how many people tried the same thing and failed quietly. You usually cannot know, but assuming the answer is "many more than succeeded" is more accurate than assuming it is zero. The same principle applies to courses, signal groups and "proven" bots: look for audited records over a long period, not a curated highlight reel.

## What a realistic target looks like

If $1,000 a day is the wrong goal, what is a sensible one? Start by turning the question around. The profit you can make is limited by the capital you can put at risk and the return you can earn, both of which are small for a typical beginner. A $2,000 account that earns an excellent 5% in a month makes $100. That is a good month by professional standards, and it is also a long way from $1,000 a day.

This is not meant to discourage anyone. It is meant to move the target from income to learning. For the first months, a reasonable goal is to lose slowly, if at all, while building a written plan, a journal and the habit of risking a fixed small percentage. Skills compound in a way that account balances at first do not, and the people who stay in the game long enough to become consistent are almost always the ones who treated the early period as an apprenticeship.

## Warning signs in the sales pitch

The post is rarely the end of the story. It is usually the top of a funnel. Be careful when a screenshot is followed by any of the following:

- A paid group, signal service or "mentorship" with a countdown or limited places.
- An exchange referral link presented as the only place to follow the strategy, since the author may be paid for your trading volume.
- A promise of a guaranteed return, or a statement that losses are "impossible" with the system.
- Pressure to deposit quickly, or to borrow money to take part.
- Reviews and testimonials that cannot be verified.

Any one of these is reason to slow down. Several together is a strong sign that you are the product being sold.

## A better routine for your attention

You cannot avoid such content entirely, but you can change how you respond to it. When a headline pulls at you, wait ten minutes before doing anything. Ask the five questions earlier in this article. Then, instead of searching for the next shortcut, spend the same time on something with a track record: work through a lesson, run a trade through a [position size calculator](position-size-calculator), or practise on a [paper trading account](crypto-paper-trading) where a mistake costs nothing. The feeling of urgency fades. What you built in that time stays.
''')

DEPTH['bitcoin-halving-explained'] = ('## Sources', r'''
## The halving schedule in numbers

The reward for mining a block started at 50 BTC in 2009 and is cut in half every 210,000 blocks. Because blocks arrive on average about every ten minutes, that interval is roughly four years, although it drifts a little depending on how much mining power joins or leaves the network.

| Halving | Approximate date | Block reward after |
|---|---|---|
| First | 28 November 2012 | 25 BTC |
| Second | 9 July 2016 | 12.5 BTC |
| Third | 11 May 2020 | 6.25 BTC |
| Fourth | 20 April 2024 | 3.125 BTC |

The next one is expected around 2028, when the reward would fall to 1.5625 BTC. The date moves with the actual block rate, so the safest way to track it is by block height, which the network defines precisely, rather than by a calendar date. Rewards keep halving until the last fractions of a bitcoin are issued, which is expected to happen around the year 2140.

## Why the supply curve matters more than the date

Because each halving cuts the new supply, the inflow of new coins falls over time on a fixed, public schedule. Roughly 90% of the eventual 21 million coins had been issued by the time of the 2024 halving, and each later halving shifts a smaller and smaller share. This predictability is a defining feature of bitcoin: anyone can calculate how many coins will exist at any future block, without trusting an institution.

That is a statement about supply, though, not about price. Price depends on demand, and demand depends on many things that a halving does not touch, such as interest rates, regulation, risk appetite and the behaviour of large holders. Past cycles are sometimes presented as a pattern, but four observations are far too few to separate a pattern from coincidence, and the market has grown enormously since the first two. Treating a halving as a countdown to a predictable price move is the kind of reasoning explained in [why CryptoBolt does not predict crypto prices](why-we-dont-predict-crypto-prices).

## What miners actually experience

For miners the halving is a sudden change in revenue. Their income comes from two sources: the block reward and the transaction fees included in each block. On the day of a halving the reward part drops by half while their costs, mainly electricity and equipment, stay the same. Miners with cheap power and efficient machines continue to make money. Those with high costs may switch off or sell equipment, which lowers the network's total mining power until difficulty adjusts downward and the remaining miners recover some margin.

Difficulty adjustment is the mechanism that keeps the ten-minute block target on track. About every two weeks the network compares how long the last 2,016 blocks took and raises or lowers difficulty accordingly. This is why a halving does not slow the chain down permanently: if miners leave, blocks get easier to find and the average time returns to ten minutes.

Over the long term, as the reward shrinks, the security budget of the network depends increasingly on transaction fees. How well that works in practice is an open question that researchers and developers discuss, and it is one honest reason to treat confident long-range claims with caution.

## How halving talk shows up in trading

Around a halving, you will typically see more articles, more social posts and more leveraged trading, as people try to position ahead of an expected move. Higher attention can raise volatility on its own, regardless of fundamentals. If you trade during these periods, the practical risks are the usual ones, only amplified: wider spreads, faster wicks and more crowded [leverage](spot-vs-futures). Checking [funding rates](funding-rate-explained) and [open interest](open-interest-explained) can show how stretched positioning is.

A calm approach is to treat the halving as a known piece of the supply schedule, not a trade signal. Decide your position size from your stop distance as you always would, and do not increase risk because a famous date is approaching. If you hold bitcoin for the long term, the halving changes nothing about your plan other than what you already knew about the supply.
''')

DEPTH['day-trading-crypto-realistic-returns'] = ('## Sources', r'''
## Why costs decide the outcome for frequent traders

The most consistent finding behind the research is that trading frequency and costs work against the individual. Each trade pays a fee on the way in and another on the way out, and market orders add [slippage](glossary#slippage). Suppose a trader pays 0.1% per side, so 0.2% for a round trip, and makes ten round trips a day. That is 2% of the traded amount in fees every day before any profit or loss, and over twenty trading days it adds up to a hurdle of about 40% of the traded capital. A strategy has to be unusually good just to pay for its own activity.

The point is not that day trading is impossible, only that the required edge is larger than most beginners assume. Lower costs, fewer and better trades and more patient entries all help, because they shrink the hurdle that every trade has to clear.

## Time, attention and the emotional load

Statistics leave out the human side. Day trading means being alert during volatile hours, making decisions quickly and accepting many small losses with a calm mind. Poor sleep, a bad week at work or a few losses in a row can change how a person decides without that person noticing. Typical symptoms include moving a stop further away, adding to a loser, or taking a trade that does not meet the written rules because the last one hurt.

If you plan to trade actively, it is worth deciding in advance what makes you stop: a maximum number of trades per day, a maximum loss per day, and a rule that you do not trade after breaking either limit. These rules are dull and effective. They are the practical form of the discipline that the profitable minority describe.

## A fair way to test yourself

Rather than asking "can I make a living at this", ask a smaller question that you can answer with evidence: does my method have positive expectancy after costs over a meaningful number of trades? To find out:

1. Write the rules for entries, exits and size before you start.
2. Record every trade, including the ones you did not want to take, in a journal.
3. Include fees and slippage in each result.
4. Wait for a sample large enough to mean something. Dozens of trades is a bare minimum, and a hundred or more is better.
5. Compare the result with simply holding the coin over the same period.

If the method beats both zero and the holding alternative after costs, you have something to refine. If it does not, you have learned that cheaply, ideally on a [paper trading account](crypto-paper-trading) and not with savings.

## Alternatives that fit most people better

For many people the honest answer is that active day trading is a poor match for their time, capital or temperament, and that does not mean they should stay out of crypto. Longer holding periods reduce costs and stress. A steady plan such as [dollar-cost averaging](dollar-cost-averaging-crypto) removes the timing decisions. Learning risk management first, using the [position sizing](position-sizing-and-the-one-percent-rule) rules, protects you whichever style you pick later. Choosing the approach that suits your life is not a lack of ambition; it is the decision most of the profitable minority made early.
''')

DEPTH['dollar-cost-averaging-crypto'] = ('## END', r'''
## The maths behind the average price

Dollar-cost averaging works because a fixed amount of money buys more units when the price is low and fewer when it is high. That makes your average cost per unit the harmonic mean of the prices, which is always at or below the simple average of those prices.

Here is a small illustration with $100 invested at each of four intervals at prices of $50, $40, $25 and $50. The units bought are 2, 2.5, 4 and 2, so 10.5 units for $400, an average cost of about $38.10. The simple average of the four prices is $41.25. The difference is small, but it points in the buyer's favour whenever the price varies. If the price rose steadily every time, though, each purchase would cost more than the last and the average would end up higher than a single purchase at the start. That is the lump-sum case described earlier in this article.

You can test your own numbers with the [crypto average price calculator](crypto-average-price-calculator), which weights each purchase by its size.

## Taxes, fees and record keeping

Frequent small buys create many separate purchase records. Depending on where you live, each one may matter when you eventually sell, because the tax treatment can depend on which units are considered sold and when they were bought. Rules differ a great deal between countries and change over time, so check the current guidance in your own jurisdiction or ask a qualified adviser. This article cannot tell you what applies to you.

Fees matter too. A flat fee on each small purchase can eat a large share of a tiny amount. Buying $10 a week with a $1 fee loses 10% to costs before the market moves at all, while buying $100 a month with the same fee loses 1%. Choose an interval and a venue where the fee is a small fraction of each purchase, and keep a spreadsheet or an export of every transaction so the numbers are available when you need them.

## When to change or stop a plan

A plan you can keep does not mean a plan you can never alter. Reasonable reasons to revisit it include a change in income, a need for an emergency fund, a change in how much risk you can accept, or a change in your view of the asset itself, for example if the project you invested in no longer does what it did. Unreasonable reasons include a price drop in the last week or a headline you saw this morning.

A helpful practice is to decide the review dates in advance, such as every six months, and to make changes only then. That puts a gap between a reaction and an action. Write down the reason for any change so that later you can see whether your adjustments helped or whether you were reacting to noise.

## Matching the amount to your life

The amount is the most important part of the plan, and it should come from your budget, not from the market. A practical test is to imagine the whole amount invested over the next year falling in value by half. If that would damage your finances or keep you awake, the plan is too big. Reduce it until a large drop would be uncomfortable but survivable. Money you may need within a year or two is generally a poor fit for a volatile asset, whatever the buying schedule.

Dollar-cost averaging cannot protect you from a falling market or guarantee a profit. What it offers is simpler: a routine that takes timing out of your hands and keeps a steady habit. If that fits your situation, it is a reasonable method. If it does not, a different plan is better than forcing this one.
''')

DEPTH['fear-and-greed-index'] = ('## Where to go next', r'''
## Why sentiment indexes lag and mislead

The Fear & Greed index is built from inputs that are mostly measures of what has already happened: recent volatility, recent momentum and volume, social media activity, surveys where available, and so on. That means it reflects the mood after a move more often than before one. When price has fallen for two weeks, the index drops because price fell, not because it knows what happens next.

This lag explains a common frustration. People hear "buy when others are fearful" and buy at the first sign of fear, only to watch the index and the price keep falling. Extreme readings can persist for weeks in a strong trend. An index that stays in "extreme fear" during a long decline is not malfunctioning; it is describing the trend accurately.

## Combining it with other context

Sentiment is most useful as one input among several. A few combinations are worth looking at:

- **Fear with falling open interest.** If fear is high and leveraged positions have been cleared, the market may be less fragile than the headlines imply. Compare with [open interest](open-interest-explained).
- **Greed with high positive funding.** When the index is elevated and [funding rates](funding-rate-explained) show longs paying a lot to stay in, leveraged optimism is crowded. This tends to coincide with sharp reversals, although not on a schedule.
- **Fear at a major support level.** A fearful reading near a level that has held before is a reason to look for a planned entry with a defined stop, not a reason to buy blindly.

None of these combinations is a rule. They are prompts to ask better questions, and every one should end in a stop and a size set by your plan.

## Keeping a log

To learn whether the index helps you, record it. Each time you take a trade, note the reading and its zone alongside your reason for the trade. After a few dozen entries you can ask a plain question: do my trades taken in extreme fear or extreme greed perform differently from the rest? Often the answer is that they do not, or that the sample is too small to say. Either answer is useful, because it replaces a popular belief with evidence from your own results.
''')

DEPTH['funding-rate-explained'] = ('## Where to go next', r'''
## How the number is calculated

On most exchanges the funding rate is built from two parts: an interest component and a premium component. The interest component is typically small and fixed, reflecting the cost of borrowing one currency against another. The premium component measures how far the perpetual contract is trading above or below the underlying spot price, sampled many times over each period and averaged. When the contract trades above spot, the premium is positive and longs pay shorts; when it trades below, the premium is negative and shorts pay longs.

Exchanges also apply limits. Most cap the rate within a range so that a single interval cannot produce an extreme payment, and some have changed their intervals, for example from eight hours to four or one, for specific contracts. This is why you should always read the interval and the cap on the screen of the exchange you actually use before applying any of the examples here.

## Payment happens only at the funding time

A detail that surprises beginners is that funding is exchanged only at the scheduled time. If you open a position one minute after a payment and close it one minute before the next, you pay nothing for that holding. Conversely, if you hold through the timestamp for even a second, you pay or receive the full amount for that interval. The amount is based on the size of your position at that moment, not on how long you held it, and it applies to the full notional value, not just your margin.

This has practical consequences. A short-term trade that straddles a funding time on the crowded side can cost more than expected, and a position held across many intervals accumulates cost steadily. You can convert any rate into daily, monthly and yearly amounts with the [funding fee calculator](funding-fee-calculator), which is a helpful check before opening a position you plan to keep for days.

## Funding as a crowd-positioning clue

Because funding reflects the imbalance between longs and shorts, persistently high positive values suggest that many traders are leaning long and paying for the privilege. Persistently negative values suggest the same for shorts. Extreme readings have often preceded sharp reversals, because crowded trades are vulnerable to [liquidation cascades](open-interest-explained) once price moves against them.

It is only a clue. Funding can stay elevated through a long, strong trend, and the traders paying it may be perfectly happy to do so while price keeps rising. A better question than "is funding high" is "what happens to this position if the crowd starts to unwind", and the answer depends on where your stop and your liquidation price sit. Read funding alongside price structure and your own plan, not instead of them.
''')

DEPTH['how-to-calculate-crypto-profit-and-loss'] = ('## END', r'''
## A reference table of the key formulas

Once you know the steps, a short list of formulas covers most situations. In each, "notional" means position size multiplied by price.

| Quantity | Formula |
|---|---|
| Spot profit | (sell price − buy price) × units − fees |
| Return on investment | profit ÷ amount invested |
| Average cost | total spent ÷ total units |
| Break-even sell price (spot) | buy price × (1 + fee rate) ÷ (1 − fee rate) |
| Futures profit (long) | (exit price − entry price) × units − fees − funding |
| Futures profit (short) | (entry price − exit price) × units − fees − funding |
| Return on equity (ROE) | profit ÷ margin used |
| Margin required | notional ÷ leverage |

Keeping these on a card next to your screen removes much of the guesswork. The [crypto profit calculator](crypto-profit-calculator) applies them for you, but knowing what is happening underneath lets you notice when a number looks wrong.

## Two common errors that distort results

**Mixing up return on investment with return on equity.** A 5% move on a 10x futures position is a 50% return on the margin. Quoting the first number when the second matters, or the reverse, makes results look better or worse than they are. When comparing trades, always state the base: the whole account, the margin, or the notional value.

**Ignoring the stablecoin leg.** Many pairs are quoted in a stablecoin, and a small deviation from one dollar can matter on large trades. On a $50,000 position, a 0.2% deviation is $100. If your accounting is in your local currency, the exchange rate between that currency and the stablecoin adds a second source of profit or loss that has nothing to do with the coin you traded.

## Building a trade log you can trust

A reliable log is a simple table with one row per trade. Record the date, the instrument, the direction, the entry and exit prices, the size, the fees paid, the funding paid or received, and the final profit or loss in your accounting currency. Add one column for the reason you entered and one for whether you followed your plan.

With fifty or more rows, the log allows real analysis: your average win and average loss, your win rate, your expectancy per trade and your largest losing streak. Those figures say far more about your trading than the balance on a given day, which is heavily influenced by the market's mood. They also provide the records you need if you have to report gains and losses for tax purposes, and the rules for that depend on your country.

## Doing the calculation before the trade

All of the above is more valuable in advance than afterwards. Before you place an order, work out three numbers: the loss if your stop is hit, the gain if your target is hit, and the price at which you break even after fees. If the potential gain is not clearly larger than the potential loss once costs are included, the trade is not worth taking, however confident you feel. Doing this takes less than a minute, and it is the habit that most reliably separates a plan from a hope.
''')