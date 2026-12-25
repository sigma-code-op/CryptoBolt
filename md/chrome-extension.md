# CryptoBolt Trader Toolkit: Free Crypto Chrome Extension

> Free Chrome extension with a live crypto watchlist, price alerts and risk calculators for position size, liquidation, profit and funding fees. No account.

Source: https://cryptobolt.io/chrome-extension

## Install and set it up in two minutes

1. **Add it to Chrome.** Open the [Chrome Web Store listing](https://chromewebstore.google.com/detail/knbncinomjfhjlifhgaidkfkeolclohe) and click *Add to Chrome*. Chrome shows the permissions listed further down this page before it installs anything.
2. **Pin it to the toolbar.** Click the puzzle-piece icon next to the address bar and press the pin next to CryptoBolt Trader Toolkit. Pinning keeps the price badge visible all the time.
3. **Choose your coins.** Open the popup, remove the coins you do not follow and add the ones you do. Type the base symbol only (for example `DOGE` or `PEPE`); the extension looks up the USDT pair for you. The first coin in the list is the one shown on the badge.
4. **Save your account size once.** On the Risk tools tab, enter your balance and the percentage you are willing to lose per trade (1% is a common starting point). The popup remembers them, so later you only type entry and stop.
5. **Set one test alert.** Add an alert a little above the current price of a fast-moving coin and wait for the notification. If nothing appears when the price crosses, see the troubleshooting section below; it is almost always an operating-system notification setting.

## New in version 1.1.0

- **Price charts.** See how a coin has moved over 1 day, 7 days or 30 days without leaving the popup.
- **Quick spike alerts.** Price alerts now also catch fast moves that happen between checks.
- **Coin search.** Suggestions appear as you type, so adding a coin is faster.
- **Live funding rate.** The funding calculator now shows the current rate.
- **Small-coin fix.** Liquidation prices for very low-priced coins are now correct.
- **New look.** The popup has a redesigned interface.

## What the extension does

### Live watchlist

Follow BTC, ETH, SOL, BNB and XRP, or add any Binance USDT pair, including gold (XAU) and silver (XAG). The toolbar badge shows the price of your first coin.

### Price alerts

Set a price above or below the market. The extension checks every minute in the background and sends a desktop notification when your level is hit, even if the popup is closed.

### Risk tools

Four calculators: position size, liquidation price, profit and loss, and funding fees. Your inputs are remembered between sessions.

## The risk calculators

The popup uses the same formulas as the full calculators on this site, so you can check a trade quickly and open the full page for more detail.

- **Position size** works out the amount you can buy for a fixed risk: the dollar risk is your balance times your risk percentage, and the quantity is that risk divided by the distance between entry and stop loss. It also warns you if liquidation would come before your stop. Full version: [position size calculator](https://cryptobolt.io/position-size-calculator).
- **Liquidation** estimates the price at which a leveraged position would be closed. See the [liquidation price calculator](https://cryptobolt.io/liquidation-price-calculator) and [how leverage and liquidation work](https://cryptobolt.io/leverage-liquidation-explained-video).
- **Profit and loss** shows gross and net result after fees, plus return on margin. Full version: [crypto profit calculator](https://cryptobolt.io/crypto-profit-calculator).
- **Funding** estimates what holding a perpetual futures position costs or pays over time. Full version: [funding fee calculator](https://cryptobolt.io/funding-fee-calculator), with background in [funding rates explained](https://cryptobolt.io/funding-rate-explained).

All results are estimates. Exchanges use their own margin tiers and fee schedules, so check the real numbers on your exchange before you trade.

## Worked example: sizing a Bitcoin trade in the popup

Here is the kind of check the Risk tools tab is built for. Say your futures balance is **$2,000**, you risk **1%** per trade, and you want to buy Bitcoin at **$100,000** with a stop loss at **$98,500**.

| Step | Calculation | Result |
| --- | --- | --- |
| Dollar risk | $2,000 × 1% | $20 |
| Stop distance | $100,000 − $98,500 | $1,500 (1.5%) |
| Position size | $20 ÷ $1,500 | 0.01333 BTC (about $1,333) |
| Margin at 5x | $1,333 ÷ 5 | about $267 |
| Target (optional) | ($103,000 − $100,000) ÷ $1,500 | 2R, about $40 before fees |

Notice what leverage does and does not change. The position size comes from your risk and your stop, not from leverage: whether you use 2x or 20x, a stop hit at $98,500 still costs about $20 plus fees. Leverage only changes how much margin is locked up and how close the liquidation price sits to your entry.

That second part is where people get hurt. With a 0.5% maintenance margin, the estimated liquidation price for a long at 5x is about **$80,500**, comfortably below the stop. At 20x it is about **$95,500**, still below the stop. At 50x it is about **$98,500**, exactly where the stop is, so the exchange could close you out before your own stop does its job. The popup warns you when the liquidation price is closer than the stop. If you want to see how likely a liquidation is for a given leverage and timeframe, use the [liquidation probability calculator](https://cryptobolt.io/liquidation-probability-calculator), and for the full reasoning behind the 1% rule read [position sizing and the one percent rule](https://cryptobolt.io/position-sizing-and-the-one-percent-rule).

## Extension or website: which to use when

The extension is for quick checks while you are already doing something else. The website is for the work that needs a big screen. A simple way to split it:

| Task | Best place | Why |
| --- | --- | --- |
| Glance at your coins | Extension | One click, or just read the badge. |
| Get told when a level breaks | Extension | Desktop notification while Chrome is open. |
| Size a trade before you enter | Extension | Balance and risk are remembered, so it takes seconds. |
| Read charts, order book and funding | Website | The [live terminal](https://cryptobolt.io/app) shows depth, candles and open interest. |
| Practise a strategy without real money | Website | [Paper trading](https://cryptobolt.io/trade) with $10,000 of virtual funds. |
| Test a rule on past data | Website | The [crypto backtester](https://cryptobolt.io/crypto-backtester) includes fees, slippage and an out-of-sample test. |
| DCA, staking, grid and bot maths | Website | The [calculator hub](https://cryptobolt.io/crypto-calculators) has more than 20 free tools. |

## Price alerts that keep working

Create an alert from the Alerts tab by picking a coin, and typing a price or tapping a shortcut such as +2% or −5%. The popup shows whether it will tell you about a rise or a fall. Chrome runs a background check once a minute and shows a notification when the level is reached. Each alert fires once, then stays in the list as triggered so you can see what happened.

## Where the data comes from

Prices come from Binance public market data (spot markets, and futures markets for gold and silver) and the Fear & Greed Index comes from alternative.me. The extension is made by CryptoBolt and is not affiliated with or endorsed by Binance. Prices can be delayed or unavailable in some regions, so treat them as a convenience, not as a trading signal.

## Privacy and permissions

No account, no sign-up, no ads and no tracking inside the extension. Your watchlist, alerts and calculator inputs are saved only in your browser. Read the full [extension privacy policy](https://cryptobolt.io/extension-privacy).

| Permission | Why it is needed |
| --- | --- |
| storage | Saves your watchlist, alerts and calculator inputs in your browser. |
| alarms | Runs the once-a-minute alert check and badge update. |
| notifications | Shows a desktop notification when one of your alerts triggers. |
| Binance and alternative.me | Fetches public prices and the Fear & Greed Index. Only coin symbols are sent. |

## Troubleshooting

- **Alerts trigger but no notification appears.** On Windows, open Settings → System → Notifications and make sure Google Chrome is allowed and Focus / Do not disturb is off. On macOS, open System Settings → Notifications → Google Chrome and allow alerts. Triggered alerts still show in the Alerts tab even if the notification was blocked.
- **A coin shows no price.** The extension only knows coins that trade against USDT on Binance (or as Binance USDT futures). Check the spelling of the symbol, and remember that some newly listed or delisted tokens are not available.
- **Prices do not load at all.** Binance public data is blocked in some countries and on some networks. The rest of the popup, including the calculators, keeps working without prices.
- **The badge is not visible.** Pin the extension (puzzle-piece icon → pin). Unpinned extensions hide their badge.

## Frequently asked questions

Is the extension free?

Yes. It is free to install and use, with no account and no paid tier.

Can it place trades for me?

No. It only shows prices, sends alerts and calculates numbers. It never connects to an exchange account and never asks for API keys.

Why can I add gold (XAU) and silver (XAG)?

Binance lists gold and silver as USDT perpetual futures contracts, and the extension reads those prices from the futures market when a symbol is not available on spot.

Does it work in Edge or Brave?

Chromium-based browsers such as Microsoft Edge and Brave can usually install extensions from the Chrome Web Store. The extension is built and tested for Google Chrome.

Do the alerts work when my computer is asleep or Chrome is closed?

No. Alerts are checked by Chrome itself, so Chrome has to be running and your computer awake. For always-on monitoring use an exchange's own alerts.

How often do prices and alerts update?

The badge and the background alert check run once a minute. The popup loads fresh prices each time you open it.

Does it show my exchange balance?

No. It never connects to an exchange account. You type your balance into the Risk tools tab yourself, and it is stored only in your browser.

Why does the position size not change when I change leverage?

Because the size comes from how much you are willing to lose and where your stop is. Leverage only changes the margin you need and how close your liquidation price is, which is why the popup shows both.

Is this financial advice?

No. It is a convenience tool. Calculator results are estimates and crypto trading carries a high risk of loss.

[Add CryptoBolt Trader Toolkit to Chrome](https://chromewebstore.google.com/detail/knbncinomjfhjlifhgaidkfkeolclohe)

Want more? Try the [live terminal](https://cryptobolt.io/app), [paper trading](https://cryptobolt.io/trade) or the [full calculator hub](https://cryptobolt.io/crypto-calculators). Questions or ideas? [Get in touch](https://cryptobolt.io/contact).

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io