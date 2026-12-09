# New long-form sections for blog posts (batch A). Each value: (anchor heading to insert before, markdown).
# All numbers are illustrative and worked by hand; none are predictions or performance claims.

DEPTH = {}

DEPTH['spot-vs-futures'] = ('## Where to go next', r'''
## Margin modes: isolated versus cross

On futures you post margin, which is the collateral that keeps a position open. Most exchanges let you choose how that collateral is shared, and the choice changes what a bad trade can cost you.

With **isolated margin**, only the margin you assign to a position is at risk. If the trade goes badly, the position is liquidated and you lose that assigned amount, but the rest of your account balance is untouched. With **cross margin**, the whole futures balance backs every open position. That keeps a position alive longer, because spare balance absorbs losses, but a single runaway trade can drain the entire account.

Neither mode is "safer" in every case. Isolated margin gives you a hard ceiling on the loss of one trade, which suits beginners. Cross margin suits people running several offsetting positions who understand that their real risk is the whole balance, not one position. If you are unsure which one you are on, check before you place the order, because the default differs between platforms.

## The same $1,000 on spot and on 10x futures

Numbers make the difference concrete. Say you put $1,000 behind a bitcoin trade two ways. On spot, $1,000 buys $1,000 worth of BTC. On futures with 10x leverage, $1,000 of margin controls a $10,000 position. These figures are illustrative and ignore fees.

| BTC moves | Spot result | 10x futures result (on $1,000 margin) |
|---|---|---|
| +3% | +$30 (+3%) | +$300 (+30%) |
| -3% | -$30 (-3%) | -$300 (-30%) |
| -6% | -$60 (-6%) | -$600 (-60%) |
| -9% | -$90 (-9%) | Close to liquidation, most of the margin gone |
| -12% | -$120 (-12%) | Liquidated before reaching this level |

The chart is identical in both cases. What changed is the size of the position relative to the money behind it. The spot holder can sit through a -12% drawdown and still own the same amount of bitcoin; the futures trader was closed out at roughly -9% to -10% and cannot wait for a recovery. The exact liquidation level depends on the exchange's maintenance margin, which is why the [liquidation price calculator](liquidation-price-calculator) exists: it shows where your specific setup would be closed.

## What each side really costs

Spot costs are simple: a trading fee when you buy and another when you sell. Futures add layers. You pay a trading fee on the full notional value, not just your margin, so the fee on a $10,000 position is ten times the fee on $1,000. You also pay or receive [funding](funding-rate-explained) every interval you hold, and most exchanges charge a liquidation fee if the position is force-closed.

A worked illustration, with assumed rates: a taker fee of 0.05% on a $10,000 position costs $5 to open and $5 to close, so $10 for the round trip. If funding is a modest +0.01% per eight hours and you are on the paying side, that is $1 per interval, $3 per day, and about $90 over a 30-day hold. None of this is large against a quick scalp, but it is a steady drag on a position you intend to hold for weeks. That is one reason long-term holders generally use spot, while futures are better matched to shorter, defined-risk trades. You can price a specific case with the [funding fee calculator](funding-fee-calculator).

## Hedging and shorting: why futures exist at all

Futures are not only a way to add leverage. Their original purpose is transferring risk. Someone holding 1 BTC on spot who is worried about a short-term drop can open a short position of 1 BTC on a perpetual contract. If price falls, the loss on the coins is roughly offset by the gain on the short; if price rises, the reverse happens. The holder has swapped price exposure for a smaller, more predictable set of costs.

Two cautions apply. First, a hedge is not free: you pay fees and funding, and if funding on the short side is negative you pay to maintain it. Second, a hedge can still be liquidated. The short leg needs margin, and a sharp rally can liquidate it while the spot coins keep rising in value somewhere else. The two positions offset on paper, but the exchange only sees the margin behind the futures leg. This is why hedging is better learned with simulated money first. In [paper trading](crypto-paper-trading) you can open the spot and the short side by side and watch what funding and margin do without risking anything.

## Four beginner mix-ups worth clearing up

- **Position size versus margin.** "I only put in $100" can be true while the position is worth $2,000. Fees, funding and profit and loss all apply to the $2,000.
- **Leverage changes the risk, not the odds.** Ten times leverage does not make a winning trade more likely. It makes both the win and the loss ten times larger relative to the margin.
- **A stop-loss is not a guarantee.** On fast moves a stop can fill past its trigger. See [stop-loss orders explained](stop-loss-orders-explained) for how slippage and wicks affect it.
- **Spot is not automatically safe.** A spot position cannot be liquidated, but the asset can still fall 80%, and holding it can be a bigger loss than a small, well-sized futures trade with a stop. The difference is that spot never forces you to sell.

If you take one thing from this comparison, make it this: choose the instrument that matches how long you plan to hold and how much of a loss you can tolerate, not the one that promises the biggest number on the screen.
''')

DEPTH['ai-meets-crypto'] = ('## Where to go next', r'''
## A short history of automation in crypto

Automation in crypto did not start with AI. The first wave was rule-based: arbitrage bots that bought a coin on one exchange and sold it on another, market makers quoting both sides of an order book, and liquidation engines that closed leveraged positions the moment collateral ran short. These systems follow instructions written by people, and their behaviour can be audited line by line.

The second wave added statistical models: classifiers that scored wallets, anomaly detectors that flagged suspicious transfers, and forecasting models trained on price history. These are harder to audit but still narrow, because each one does a single job. The current wave is different because large language models can read and write natural language. That lets them summarise a whitepaper, explain a funding rate, or draft a research note, which are tasks that used to require a human reading many sources.

The important point is that each wave added capability and removed some transparency. A bot with fixed rules does exactly what it says. A language model produces a fluent answer that can be wrong in ways that are not obvious from the text. Good design therefore keeps the part that must be exact, such as arithmetic and risk limits, in ordinary code, and uses the model only where fluency helps.

## What "autonomous" really means

Marketing around "autonomous agents" blurs three very different things:

1. **Assistive.** The AI explains or summarises, and a person decides and acts. Most useful tools today sit here.
2. **Supervised.** The AI proposes an action, such as an order, and a person approves it before anything executes.
3. **Autonomous.** The AI acts on its own within limits, such as a spending cap or an approved list of actions.

The risk rises steeply with each step, because mistakes now have consequences before anyone can check them. A research summary that contains an error costs you a little time. An agent that holds keys to a wallet and acts on a mistaken reading can move real funds. When a product describes itself as autonomous, ask which of the three it means and what the hard limits are. A trustworthy answer names caps, allow-lists and a way to stop the system, not just a promise that the model is smart.

## Data quality is the real bottleneck

Most failures in this field are not caused by a weak model. They come from weak inputs. A model that reads a fake news article, a manipulated social feed or a thin, easily moved market will produce confident analysis of something false. Crypto is unusually exposed to this because anyone can launch a token, publish a convincing site and generate thousands of posts for almost no cost.

Three habits reduce the damage. Prefer measured data from exchanges and on-chain records over commentary. Keep timestamps attached to every figure so you can tell whether it is a minute old or a week old. And separate what was measured from what the model concluded, so a reader can challenge the conclusion without disputing the number. This is the design principle behind [how CryptoBolt's AI research stays grounded in real data](ai-research-grounded-data), and it applies equally when you evaluate anyone else's tool.

## Questions to ask about an "AI crypto" token

AI is also a popular label for tokens. Many projects describe themselves as AI-powered with little behind the claim. Before taking any such project seriously, ask:

- **What does the AI actually do, and where can I see it?** A working product you can use today is evidence. A roadmap is not.
- **What is the token for?** If the product works without the token, the token may simply be a fundraising instrument.
- **Who holds the supply?** A large share held by the team or a few wallets means a small number of people control the price.
- **Is there an independent audit or reproducible result?** Claims of accuracy with no method are advertising.

None of these questions tells you whether a token will rise or fall. They only help you avoid mistaking a story for a product. The same caution you would apply to any investment applies here, and the label "AI" does not change it.

## Using AI sensibly as an individual trader

For a person trading on a normal account, the practical rules are modest. Use AI to explain concepts, summarise long documents and structure your own research, where a mistake is cheap and easy to spot. Do not use it as the final authority on entries, exit levels or position size; those should come from your own plan and from calculators whose arithmetic you can verify. Check any number the AI gives against a primary source. And keep a record of what it said and what happened afterwards, because that is the only honest way to learn whether it helps you. If the records show it does not, you will know, and you will have lost nothing but some time.
''')

DEPTH['open-interest-explained'] = ('## What it cannot do', r'''
## How open interest is counted

Open interest is the number of futures contracts that are currently open and not yet closed. It is a stock, like the number of people in a room, not a flow like the number of people who walked through the door. That is why it behaves differently from volume.

Each contract has two sides, one long and one short, so a single new position adds one contract of open interest, not two. When a trader who is long sells to a trader who is opening a new short, open interest rises. When a long closes against a short who is also closing, it falls. When one trader simply hands a position to another, such as a long selling to a new long, it does not change.

Exchanges report open interest in different units: number of contracts, coins, or the dollar value of those coins. The dollar figure moves with price even if nobody opens or closes a thing, so a rising dollar open interest during a rally does not prove that new positions were added. When you compare readings, make sure you are comparing the same unit, and when in doubt prefer the coin-denominated figure because it strips out the price effect.

## Four readings of price and open interest

Analysts often group price and open interest into four combinations. The labels are shorthand, not rules, and each can be wrong, but they are a useful way to organise what you see.

| Price | Open interest | A common interpretation |
|---|---|---|
| Rising | Rising | New positions are joining the move, often new longs, so the trend has participation |
| Rising | Falling | Shorts are closing, which can be a squeeze rather than fresh buying |
| Falling | Rising | New positions are joining the decline, often new shorts, or longs are adding to losers |
| Falling | Falling | Longs are closing or being liquidated, which can be capitulation that exhausts itself |

Notice that every row is a hypothesis about who is doing what. Open interest cannot tell you whether the new contracts are longs or shorts, only that the total changed. To narrow it down you need a second source, which is why [funding rates](funding-rate-explained) are usually read alongside it: strongly positive funding with rising open interest points to crowded longs, while negative funding with rising open interest points to crowded shorts.

## Why a leverage build-up is a risk, not a signal

The reason traders watch open interest is not that it predicts direction. It is that it shows how much leverage is stacked in the market. A market with a large open interest relative to the spot market it trades against has many positions that can be forced closed by a modest price move. Those forced closures are market orders, and they push price further in the same direction, which triggers more liquidations. The result is a cascade sometimes called a leverage flush.

This means high open interest is better read as a measure of fragility. Price can still grind higher for weeks while open interest is high, and many people lose money betting against it too early. What high open interest tells you is that if a move does start, it may be sharper than usual, so a trade near a crowded level deserves a tighter plan and a smaller size. You can see how leverage and liquidation distance relate with the [liquidation price calculator](liquidation-price-calculator).

## Comparing open interest across time and coins

A number on its own means little. To make open interest useful, give it context:

- **Compare with its own history.** Is today's figure high or low for this coin over the last few months? Most charting tools can show this as a simple line.
- **Compare with market size.** Dividing open interest by the coin's market capitalisation, or by spot volume, gives a rough idea of how leveraged the market is relative to its size. A small coin with large open interest relative to its market cap is far more fragile than a major coin with the same absolute number.
- **Compare across exchanges.** Open interest on one venue shows only part of the market. If only one exchange's figure is rising, the story may be local to that platform.

## A short checklist before you act on it

1. Which unit is the figure in, and has price distorted it?
2. Did price and open interest move together, or apart?
3. What does funding say about which side is crowded?
4. Is open interest high or low against its own recent history?
5. Where would forced closures cluster, and is my stop beyond that area or inside it?

If you cannot answer the last question, treat the signal as information about risk, not as a reason to enter. Open interest rewards patience and context far more than speed, and you can see it live next to price and funding in the terminal while you practise reading it without risking money.
''')

DEPTH['position-sizing-and-the-one-percent-rule'] = ('## Practising it', r'''
## The formula, spelled out

Position sizing turns a risk budget into a trade size using three numbers: how much you are willing to lose, how far away your stop is, and the entry price. The relationship is:

**Position size = amount you will risk ÷ distance from entry to stop**

If the account is $5,000 and you risk 1%, you are risking $50. If you buy at $100 and your stop is at $96, the distance is $4 per unit, so the position is $50 ÷ $4 = 12.5 units, worth $1,250. If the stop were at $98 instead, the distance is $2 and the position would be 25 units, worth $2,500. The risk is identical, $50, but the trade size doubles because the stop is closer.

Two points follow. First, a wider stop forces a smaller position, which is why traders who like volatile coins often trade smaller than they expect. Second, the stop comes first. You decide where the idea is wrong, and only then calculate how big the trade can be. Choosing the size first and the stop afterwards is the way most accounts get hurt.

## Fees and slippage belong in the risk number

The $50 in the example above is the loss if your stop fills exactly at its price and you pay no fees. Real trades cost more. A taker fee on entry, a taker fee on exit and some slippage when the stop triggers all add to the loss. On a $1,250 position with a 0.1% fee per side, fees alone are about $2.50, and slippage in a fast market can add a similar amount.

A practical habit is to size so that the loss including these costs is within your limit, not the loss in a perfect fill. For a 1% rule on a $5,000 account, that might mean using a risk figure of $45 to $47 in the formula, leaving room for costs. The adjustment is small on liquid coins and large on thin ones, where the [order book](how-to-read-an-order-book) may not hold enough size near your stop to fill you cleanly.

## Sizing across several trades at once

The 1% rule applies to each trade, but your real exposure is the sum of everything that is open. Three trades each risking 1% is 3% of the account at risk at once. If the positions are correlated, which is common in crypto where most coins move with bitcoin, a single market move can hit all of them together. They behave much like one larger trade.

Many traders therefore set a second limit on total open risk, such as 3% to 5% of the account across all positions, and treat highly correlated trades as one for this purpose. The numbers are a matter of preference, but having a ceiling at all is the point. It stops a series of individually sensible decisions from adding up to a position you would never have chosen deliberately.

## What to do after a loss

Position sizing is also about behaviour. After a loss, the temptation is to increase size to win it back quickly. This is the opposite of what the maths supports. A loss of 10% needs an 11.1% gain to recover, and a loss of 30% needs 42.9%. The deeper the hole, the harder the climb, which is why protecting the account matters more than any single win.

A better response is to keep the percentage rule fixed, so that your dollar risk shrinks slightly as the account shrinks. That feels slow, but it keeps you in the game long enough for any real edge to show. If you are tempted to break the rule, that is a signal to stop trading for the day, not to size up.

## A pre-trade routine you can reuse

1. Write down the idea and the price at which it is wrong.
2. Place the stop beyond that level, not at a convenient number.
3. Work out the risk in dollars, after fees and a margin for slippage.
4. Divide the risk by the stop distance to get the size.
5. Check total open risk against your ceiling.
6. Only then place the order.

The [position size calculator](position-size-calculator) does steps three to five for you and shows what leverage would be required to open the position, which is a useful reality check: if the answer is more leverage than you intended, the trade is too large for the stop you chose. Run this routine with simulated money until it feels automatic, and apply it with real money only when it does.
''')

DEPTH['ai-research-grounded-data'] = ('## Frequently asked questions', r'''
## Why two passes instead of one

A single request that says "research this coin and tell me what to do" invites the model to blend retrieval and reasoning in one step. The result reads smoothly, but you cannot tell which sentence came from a source and which came from the model's own pattern-matching. Splitting the work into two passes forces a boundary.

In the first pass, the system gathers material: recent news, the funding rate, open interest, the Fear & Greed reading and basic price context. Each item keeps its origin and its time. In the second pass, the model is asked to organise and explain that material, with the instruction to stay inside it. If something is missing, the right behaviour is to say so rather than fill the gap. This is not a guarantee against errors, but it makes errors easier to find, because every claim should trace back to something in the first pass.

## Measured data versus interpretation

A useful way to read any AI-assisted analysis is to colour each statement mentally as either measured or interpreted. "The funding rate is positive 0.012%" is measured: it is a number from an exchange at a specific time. "Longs may be crowded" is interpretation: a reasonable inference, but one that another analyst could dispute.

When the two are mixed together, a confident-sounding paragraph can carry weak conclusions on the back of strong numbers. Keeping them visually and logically separate lets you check the numbers quickly and spend your attention on whether the interpretation follows. The same principle is why trade levels are produced by code from rules you can read, not by the model: an entry, a stop or a target is a number you will act on with money, so it should be reproducible, not a fluent guess. The [post on why the platform does not predict prices](why-we-dont-predict-crypto-prices) explains the thinking behind that choice.

## How to audit an answer in two minutes

You do not need technical skill to test whether an AI answer is grounded. Try this sequence on any research output, from any tool:

1. **Pick the two most important numbers** in the answer, such as a funding rate and an open interest change.
2. **Find them at the source.** Open the exchange or data page and compare. Allow for the time difference.
3. **Check the date of any news item** it cites. A story from months ago presented as current is a common failure.
4. **Look for what is missing.** Does the answer mention the main risk to its own conclusion? A one-sided summary is a warning sign.
5. **Ask what would change the conclusion.** A good analysis names conditions under which it would be wrong.

If an answer fails two or more of these checks, treat it as a rough draft, not research.

## Failure modes to expect

Even a well-designed pipeline has limits, and it is better to know them in advance:

- **Stale data.** An API may be delayed or unavailable, so a figure can be older than it looks. Timestamps exist to make this visible.
- **Thin sources.** For a small coin there may be almost no reliable news, and the analysis will be shallow however good the model is.
- **Misread context.** A model can misunderstand sarcasm, a headline that contradicts its own article, or a rumour presented as fact.
- **Overconfident tone.** Language models write fluently by default. A calm, certain paragraph is not evidence of accuracy.
- **Service outages.** If the AI service or a data source is down, the correct behaviour is a clear message and a retry option, not a made-up answer.

## Keeping your own records

The most reliable check is your own history. Save the analyses you rely on, note what happened afterwards, and compare. Over a few dozen examples you will see whether the output helps your decisions, where it is consistently wrong, and which kinds of coins it handles poorly. That evidence is worth more than any description of how the system works, including this one. It also keeps responsibility where it belongs: the tool informs your thinking, and you decide.
''')