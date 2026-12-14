title: Spot vs. perpetual futures: what actually changes
meta_title: Spot vs Futures Crypto Trading Explained
og_title: Spot vs. Perpetual Futures: What Actually Changes
date: 2026-08-24
section: Mechanics
readtime: 5 min read
emoji: ⚖️
color: rgba(79,216,232,.08)
summary: Spot vs perpetual futures crypto trading explained: ownership, leverage, liquidation price, and the funding rate — the mechanics that actually differ.
card_summary: Ownership, leverage, liquidation, and funding rate — the mechanics that actually differ between holding the asset and trading a derivative on it.
keywords: spot vs futures crypto, perpetual futures explained, crypto funding rate, liquidation price crypto, spot trading vs futures trading, crypto leverage explained
updated: 2026-10-09
related: funding-rate-explained, day-trading-crypto-realistic-returns, why-we-dont-predict-crypto-prices
---
Both show up as a price on a chart, which makes it easy to gloss over how differently they actually work underneath. Here is the short version before the detail:

{{video:leverage-liquidation-explained}}

| Feature | Spot | Perpetual futures |
|---|---|---|
| What you hold | The coin itself | A contract that tracks the price |
| Leverage | None | Optional, and the maximum depends on the coin |
| Can be liquidated | No | Yes |
| Profit if price falls | Only by selling what you already own | Yes, by going short |
| Ongoing cost | None while you hold (trading fees aside) | Funding payments, plus trading fees |
| Worst case | The asset goes to zero | Closed early at the liquidation price, often far from zero |

## Ownership

A [spot](glossary#spot-trading) trade means you hold the asset itself — buy 0.1 BTC and you own 0.1 BTC, full stop. A [perpetual futures](glossary#perpetual-futures) contract is a derivative: you're holding a position that tracks BTC's price without ever owning the coin. That distinction is why spot has no liquidation risk and futures does.

## Leverage and liquidation

Futures let you open a position larger than your posted [margin](glossary#margin) — 5x, 10x, sometimes more. That multiple is called [leverage](glossary#leverage). That amplifies gains and losses equally, and if the market moves far enough against you, the exchange closes the position automatically at the [liquidation price](glossary#liquidation-price) to prevent your balance from going negative. CryptoBolt's portfolio view estimates that price for every open futures position so it's never a surprise mid-move.

> **Example:** You open a $1,000 long with $100 of margin, which is 10x leverage. A price drop of roughly 10% costs the position about $100, which is all of your margin, so the exchange closes it first (a little before 10%, because exchanges also require a maintenance margin). The same 10% drop on $1,000 of spot leaves you holding about $900 of coin, and you still own it.

![Bar chart of how far price can move against a long position before its margin is used up: about 100% at 1x, 50% at 2x, 20% at 5x, 10% at 10x, 5% at 20x, 2% at 50x and 1% at 100x.](assets/diagrams/leverage-liquidation-distance.svg "The higher the leverage, the smaller the move that wipes out your margin. Try your own numbers in the [liquidation price calculator](liquidation-price-calculator).")

## Funding rate

Perpetuals never expire, so exchanges use a periodic [funding payment](glossary#funding-rate) between longs and shorts to keep the contract price anchored near spot. When funding is positive, longs pay shorts, which usually means positioning is leaning long — one more piece of context the AI research pass folds in. The full explanation, with a worked example of what funding costs, is in [crypto funding rates explained](funding-rate-explained). You can watch live funding, open interest and the order book side by side in the [crypto trading terminal](crypto-trading-terminal).

## Spot vs futures trading for beginners

If you're new to crypto, the practical difference in the spot vs futures decision comes down to what you can lose and how fast. With spot, the worst case is the asset going to zero — painful, but bounded, and you can hold through a drawdown indefinitely since there's no liquidation clock. With futures, leverage means a move that would be a rough week on spot can wipe out a position outright, and it can happen in minutes during a volatile session. Most traders are better served starting on spot until they've sat through a few full market cycles, then treating futures as a separate, smaller allocation with position sizing that assumes the trade can be wrong.

Neither is inherently better. Spot is simpler and caps your downside at zero; futures adds leverage and funding dynamics on top. Know which one you're actually looking at before you size a trade.

## Choosing between them: questions to ask yourself

There is no universal answer, but a few questions usually point to the right tool.

**How long do I plan to hold?** Long holds fit spot better, because futures have funding costs and liquidation risk that build over time.

**Do I want to own the coin?** Only spot gives you the actual asset, which you can move to a wallet. A futures contract is an agreement about price, not ownership.

**Do I want to bet on a fall?** Futures let you take a short position. On spot you can only sell what you hold.

**Can I handle the extra risk?** A leveraged position can be closed by force if price moves against you, even if the coin later recovers. That requires planning your stop and size before you open the trade.

**What are my costs?** Compare trading fees, funding, and the spread. A cheap-looking futures trade can cost more over a week than a spot trade, once funding is counted.

A sensible path for most beginners is to learn on spot or paper trading, understand liquidation and funding with practice trades, and only then consider small, low-leverage futures positions. The [liquidation price calculator](liquidation-price-calculator) and the [funding fee calculator](funding-fee-calculator) are good places to start.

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

## Where to go next

- [Funding rates explained](funding-rate-explained): the ongoing cost that only futures traders pay.
- [Open interest explained](open-interest-explained): how much leveraged exposure is open in a futures market.
- [Liquidation price calculator](liquidation-price-calculator): see how leverage moves your liquidation price.
- [Position size calculator](position-size-calculator): size a leveraged trade from your risk and stop-loss.
- [How much can you realistically make day trading crypto?](day-trading-crypto-realistic-returns): what the research says about leveraged short-term trading.
- [Paper trading](crypto-paper-trading): practice futures with virtual money on live prices.
- [Bitcoin price](bitcoin): live BTC/USDT with halving, ETF and funding context.
- [Why round numbers act like support and resistance](round-number-levels): where price tends to react.

[Track spot holdings and futures positions side by side in the terminal →](app)

**Go deeper.** Chapter 14 of our 160-page ebook [Crypto Clarity](ebook) covers spot, margin and futures trading, with worked examples and self-test questions. A free 16-page sample is available on the [ebook page](ebook).