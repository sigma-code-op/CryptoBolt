# Crypto APY Calculator: Staking Rewards, APR to APY

> Free crypto APY and staking calculator: convert APR to APY, compound daily to yearly, add monthly deposits and see your rewards in dollars. No signup.

Source: https://cryptobolt.io/crypto-staking-calculator

Written and checked by the CryptoBolt founder · Reviewed November 8, 2026 · [How we build and check our tools](https://cryptobolt.io/editorial-policy)

Starting amount (USD or coin value)

Annual rate, APR (%)

Time (years)

Rewards compound

Monthly addition (optional)

Total you put in

Rewards earned

Effective yearly rate (APY)

Balance with simple interest

Extra from compounding

A projection at a constant rate. Real staking rates change, rewards may be paid in the staked token (so the dollar value moves with its price), and some networks have lock-ups, fees or slashing. Educational tool, not financial advice.

## APR, APY and compounding in plain English

**APR** (annual percentage rate) is the headline yearly rate with no compounding. **APY** (annual percentage yield) is what you actually earn over a year if rewards are added to your balance and then earn rewards themselves. The more often rewards compound, the higher the APY for the same APR. Staking dashboards, lending platforms and savings products use both terms, and mixing them up makes one product look better than another when it is not.

## The formulas

- **APY** = (1 + APR ÷ n)n − 1, where n is the number of compounding periods per year
- **Balance after t years** (no additions) = start × (1 + APR ÷ n)n × t
- With a **monthly addition**, the calculator applies the compounding growth month by month and adds your contribution at the end of each month

The same 10% APR gives a different effective yearly return depending on how often it compounds:

| Compounding | APY at 10% APR |
| --- | --- |
| Yearly (1×) | 10.00% |
| Monthly (12×) | 10.47% |
| Weekly (52×) | 10.51% |
| Daily (365×) | 10.52% |

The gap between yearly and daily compounding at 10% is only about half a percentage point. Compounding frequency is a small effect compared with the rate itself and with how the token's price moves.

## Worked example

Stake $10,000 at 5% APR, compounded daily, for three years. The balance grows to about **$11,618**, of which $1,618 is rewards. The effective yearly rate (APY) is about 5.13%. With simple interest, where rewards are never reinvested, the same stake would reach $11,500, so compounding adds roughly $118 over three years. Adding $100 a month to a $5,000 start at 6% APR, compounded monthly, for five years brings the balance to about $13,721 on $11,000 contributed, so about $2,721 comes from rewards.

## What can make real results differ

- **Rewards are paid in the token.** A 5% yield in a coin that falls 30% is still a loss in dollar terms. The calculator projects the amount, not the price.
- **Rates change.** Network rewards fall as more people stake or as inflation schedules change. A rate that was 8% when you started may be 4% later.
- **Lock-ups and unbonding periods.** Some networks hold your funds for days or weeks after you unstake, so you cannot sell into a falling market.
- **Slashing and smart-contract risk.** A validator that misbehaves can cost stakers part of their stake; liquid-staking and DeFi products add contract risk on top.
- **Fees and commissions.** Validators and platforms take a cut, so the net rate is lower than the gross one.
- **Unusually high rates.** Double-digit yields are usually paid from new token issuance or temporary incentives, which can dilute holders. Higher yield generally means higher risk.

For a longer explanation of how staking rewards are produced and where the risks sit, read [staking: APR vs APY](https://cryptobolt.io/staking-apr-vs-apy). To compare earning a yield with trading for a gain, the [crypto ROI calculator](https://cryptobolt.io/crypto-roi-calculator) shows the net result of a trade after fees.

## How to read the projected reward

The calculator multiplies your balance by a rate over time. That is arithmetic, not a promise. Real staking rewards depend on network rules, how many others are staking, and sometimes on validator performance. Treat the output as a "what if the rate stayed this way" figure.

## Three things the projection leaves out

- **The coin price.** Rewards are usually paid in the staked token. If its price falls 30%, a 6% reward does not rescue the position in dollar terms.
- **Lock-up and unbonding.** Some networks hold your coins for days or weeks after you unstake. You cannot sell during that period.
- **Fees and risk.** Platforms or validators may take a commission, and a validator that misbehaves can be penalised, which can reduce your balance in some systems.

## Getting more from the tool

Run it twice: once with the current advertised rate and once with half of it. Rates often fall as more people stake. If the lower figure still justifies locking your coins, the decision is sturdier. Also compare compounding on and off, to see how much of the result depends on reinvesting rewards, which may need manual action on some platforms.

## APR, APY and compounding in numbers

APR is the simple annual rate. APY includes the effect of compounding, which means rewards are added to your stake and then earn rewards themselves. The conversion is APY = (1 + APR ÷ n)^n − 1, where n is the number of compounding periods per year. A 5% APR compounded monthly gives about 5.12% APY, and compounded daily about 5.13%. At low rates the difference is small. At 50% APR compounded daily the APY is about 64.8%, which is why very high advertised yields look so large.

## The dollar problem

Staking rewards are usually paid in the same token you stake, so the dollar value of your earnings depends on the token's price. If you stake a token that offers 8% a year and the price falls by 30%, your tokens increased in number but the value of your holding fell. The calculator shows the token amounts. The honest comparison is to ask what your position would be worth in dollars under different price scenarios, not only how many tokens you will hold.

## Inflation and who really benefits

Many networks pay staking rewards by creating new tokens. If total supply grows by 6% a year and you receive a 6% reward, your share of the network has not changed. Stakers keep their proportion, while holders who do not stake are diluted. A high nominal yield on a token with high inflation is therefore not a pure gain; the part that merely offsets dilution does not increase your share. Look for the real yield, meaning the reward rate minus the rate of new supply.

## Lock-ups, fees and risks to add to the estimate

- **Unbonding time.** Many networks hold your tokens for days or weeks after you unstake.
- **Validator or platform fees.** A commission of 5% to 10% of rewards reduces your net rate.
- **Slashing.** On some networks, a validator that misbehaves or goes offline can lose part of the stake delegated to it.
- **Platform risk.** If you stake through an exchange or a protocol, its failure can mean losing access to your tokens.

Use the calculator with a conservative net rate, after fees, and run it with a lower price scenario as well as the current one. For the concepts in more detail, read [crypto staking: APR vs APY](https://cryptobolt.io/staking-apr-vs-apy).

Check your understanding

## Worked example: 8% APR compounded daily for 3 years

Start

$1,000

APR

8%

APY with daily compounding

8.33%

Balance after 3 years

$1,271.22

Rewards earned

$271.22

Same rewards, no compounding

$240.00

Extra from compounding

$31.22

Compounding adds a few dollars here. The bigger risk is the token price: if the coin falls 30% in those three years, the rewards do not cover the loss in dollars.

### Mistakes this calculator helps you catch

- Treating APR and APY as the same number.
- Assuming the advertised rate stays fixed. Staking rates change with network conditions.
- Forgetting lockup, unbonding time and slashing risk.

### Rule of thumb

Rewards are paid in the token. Judge a staking offer by what you would hold in dollars, not by the percentage.

FAQ

## Crypto staking rewards calculator FAQ

### What is the difference between APR and APY?

APR is the yearly rate without compounding. APY includes the effect of reinvesting rewards, so it is equal to or higher than APR. The more often rewards compound, the bigger the gap.

### How do I calculate staking rewards?

Multiply your staked amount by the annual rate for simple interest, or use (1 + APR ÷ n) raised to n × years for compound growth, where n is the number of compounding periods per year. This calculator does both and shows the difference.

### Does compounding frequency matter much?

Only a little. At 10% APR, yearly compounding gives 10.00% and daily gives about 10.52%. The rate, the time you stay invested and the token price matter far more.

### Are staking rewards guaranteed?

No. Rates change with network conditions, and rewards can be reduced by validator fees, downtime or slashing. The calculator assumes a constant rate for illustration only.

### Do I owe tax on staking rewards?

It depends on where you live. Many jurisdictions treat rewards as income when received and again as a gain or loss when sold. Check local rules or ask a tax professional.

### Is a higher staking APY always better?

No. Very high yields often reflect higher risk, such as a volatile token, new issuance that dilutes holders, a lock-up, or smart-contract exposure. Compare the risks, not just the number.

Keep going

## Related calculators and guides

Calculator

### Crypto ROI calculator

Profit, ROI and break-even price on a spot trade.

Open

Link: https://cryptobolt.io/crypto-roi-calculator

Calculator

### Impermanent loss calculator

What a liquidity pool costs versus holding.

Open

Link: https://cryptobolt.io/impermanent-loss-calculator

Guide

### Staking: APR vs APY

How rewards compound, and what can go wrong.

Open

Link: https://cryptobolt.io/staking-apr-vs-apy

**Written and maintained by [Harman](https://cryptobolt.io/about)**, founder and developer of CryptoBolt. Last reviewed 3 December 2026.

The formulas on this page are recomputed by automated tests, and results are estimates for planning, not predictions. Nothing here is financial, investment, legal or tax advice. CryptoBolt shows ads on some pages and sells its own ebooks and course; neither changes what is written. See the [editorial policy](https://cryptobolt.io/editorial-policy). Found a mistake? [Tell us](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io