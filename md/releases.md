# Releases | CryptoBolt Changelog

> What's new in CryptoBolt — a running log of shipped features across the terminal, paper trading, AI research, and the market pages.

Source: https://cryptobolt.io/releases

Still shipping

## This site keeps changing, and the changelog says so plainly.

Each release lists what is new, what was fixed and where the data comes from. If something you wanted is missing, tell us.

### Plain entries

Sorted into new, fixed and data sources, so you can see what actually changed.

### Driven by feedback

The contact form feeds the roadmap, so your message can end up here.

### Nothing hidden

Behind-the-scenes tweaks are left out so the list stays useful.

### Catch up quickly

1. Read the newest entry at the top.
2. Try anything that sounds useful, such as the free course or the risk tools.
3. Send us what you would like to see next.

[Take the free course](https://cryptobolt.io/trading-course)

[Suggest a feature](https://cryptobolt.io/contact)

v1.33.0

December 22, 2026

## The AI measures first, answers live, and can argue against you.

What's new

- [AI Research](https://cryptobolt.io/ai) answers now appear as they are written, with each step shown (prices, headlines, web search), and a Stop button.
- Ask about any coin, or compare up to five. The AI gets the trend, RSI, MACD, volatility and volume on 15-minute, 1-hour, 4-hour and daily candles, plus support and resistance, and the page shows you the same numbers.
- New starting points: a market brief, coin comparisons, and "Challenge my trade idea", which makes the case against your plan first.
- Every answer is checked: dollar figures that are not in the supplied data are listed under "What this answer was based on".
- Choose simple, standard or detailed answers. Copy an answer, ask for a simpler version, or save the whole chat as a file.
- The full market read now sets out what would have to happen for price to go up or down, and what would cancel each case.

Fixes

- Asking about one coin while another was selected on the page no longer uses the wrong coin's prices.
- Factual sentences are no longer reworded by the safety filter ("longs will pay shorts" used to become "may pay").
- General crypto headlines are labelled as general instead of being shown as news about the coin.
- On phones the chat is now at the top of the page instead of several screens down.

v1.32.0

December 15, 2026

## A new look for the whole site, and a home page that shows the risk first.

What's new

- The home page opens with a live liquidation ladder: pick BTC, ETH or SOL, long or short, and see where a position opened at the current Binance price is liquidated at 2x to 100x. Rows that sit inside the coin's last 24 hours of movement are marked in red.
- Every page shares one design: bold Space Grotesk headings with a green-to-violet gradient, IBM Plex for reading, a deep navy background with a soft glow, glass cards that lift when you hover, and glowing green buttons. Calculators, widgets and live panels get the same gradient frame as the home page ladder.
- The home page now leads with what you can do: a live price strip, a three-step start, the terminal, paper trading, AI research and the backtester, the questions the calculators answer, the free course in order and the latest articles. The liquidation ladder also has a row where you type your own leverage.
- The terminal, paper trading, AI research, account and invest pages use the same look, with larger, easier-to-read text on tablets and desktops.
- The glossary search bar is compact and stays out of the way while you scroll, and every term is its own card.

Fixes

- Public pages load one stylesheet instead of five to eight, and the home page no longer downloads the 3D hero, GSAP or the scroll-effect script. Fewer requests before the first paint, especially on phones.
- The 404 page now has the full navigation and works from any address (it used to lose its menu on deep links).
- Nothing on a page waits for a scroll animation before it appears.

v1.31.0

December 14, 2026

## The CryptoBolt Chrome extension, plus faster, more accessible pages.

What's new

- The [CryptoBolt Trader Toolkit](https://cryptobolt.io/chrome-extension) Chrome extension is live on the Chrome Web Store: a live watchlist with a price badge, background price alerts, and the position size, liquidation, profit and funding calculators in one popup. Free, no account.
- The extension page now has a two-minute setup guide, a worked Bitcoin sizing example, an "extension or website" guide and troubleshooting for notifications.
- The Chrome extension is in the Products menu and the footer on every page, and the DCA bot safety order calculator is in the Tools menu.
- More links between related guides and calculators, so it is easier to go from an explanation to the tool that does the maths.

Fixes

- The "open cookie preferences" button on the privacy page works again (it was blocked by the site's security policy).
- Text links are underlined and the long/short switch on the liquidation calculator is announced correctly to screen readers.
- Phones download less before a page appears: the code font is no longer preloaded on small screens, and extension screenshots come in a phone-sized version.

v1.30.0

December 6, 2026

## Trading Course Pro grows to 25 lessons, with a certificate.

What's new

- [Trading Course Pro](https://cryptobolt.io/trading-course-pro) now has 25 lessons in 6 modules (about 6 hours of study), up from 11. New lessons cover drawdowns and losing streaks, fees, slippage and funding, perpetual futures and open interest, leverage and liquidation, order books and liquidity, market structure and volatility, choosing a style, trade management, post-mortems, security and scams, records and taxes, core and satellite money, news and cycles, and a capstone system document.
- The original lessons were expanded with sample-size maths, portfolio heat, a complete sample trading plan, playbook checklists, tilt rules, backtesting traps and a weekly scorecard for the 30-day program.
- Three new interactive calculators inside the lessons: liquidation price, full cost of a trade, and losing-streak odds.
- A Certificate of Completion for Trading Course Pro: add your name and download it as a PNG or PDF, print it or share it, with a With Distinction version for a 90% or higher quiz average.
- The Trading Course Pro page now lists exactly what you get and the benefits, with a sample certificate.

Fixes

- The old print-only certificate window was replaced by the new certificate page inside the course.

v1.29.0

December 4, 2026

## New Year Offer, and a cleaner terminal on phones.

What's new

- New Year Offer, until January 3, 2027: both [ebooks](https://cryptobolt.io/ebook) are now $5 instead of $9 (44% off), and anyone who buys an ebook gets [Trading Course Pro](https://cryptobolt.io/trading-course-pro) free. The home and ebook pages show the price drop and a live countdown, and the offer ends on its own when the timer reaches zero.
- Terminal header on phones: search comes first, then three equal buttons (commands, screener, sign in). After you sign in, a full-width row shows sync status, My Account and sign out.
- The bottom tab bar on phones now spaces all seven icons evenly.

Fixes

- The Sign In button no longer stays visible on the terminal after you have signed in.
- On phones, the price in the BTC/USDT card no longer overlaps the 24h change; funding and the 24h range now have their own rows.
- The terminal header no longer sticks to the top of phone and tablet screens as a large panel covering the page.

v1.28.0

December 3, 2026

## Sources, bylines and a clearer operator page.

What's new

- Every article now has a byline, a publish and last-reviewed date, and an author box that states the author is not a licensed adviser and how ads and products are separated from the content.
- Articles that cite research now end with a Sources list linking the original papers or provider pages. Calculators, lessons and video pages show who maintains them and when they were last reviewed.
- The About page, Terms (new section 8) and Editorial policy now say who operates CryptoBolt, how the ebooks and course are sold, and how citations are handled.

Fixes

- Corrected the day-trading article: statistics now match the cited studies, and one figure that could not be verified at its source was removed.
- The four near-duplicate coin calculators (FET, NEAR, ANKR, Dogecoin) are merged into the [altcoin profit calculator](https://cryptobolt.io/altcoin-profit-calculator); the old addresses redirect there with the coin preselected.

v1.27.0

December 2, 2026

## Profit calculators for FET, NEAR, ANKR and Dogecoin.

What's new

- New coin profit calculators: [FET](https://cryptobolt.io/altcoin-profit-calculator?coin=FET), [NEAR](https://cryptobolt.io/altcoin-profit-calculator?coin=NEAR), [ANKR](https://cryptobolt.io/altcoin-profit-calculator?coin=ANKR) and [Dogecoin](https://cryptobolt.io/altcoin-profit-calculator?coin=DOGE), each with worked examples, a FAQ and the coin's live price.
- The altcoin calculator now fills the live price when you change coin and warns about invalid inputs.
- Faster, steadier landing page: the page loads one smaller stylesheet and one minified script bundle, the ebook cover is a lighter WebP image, and the top menu no longer jumps while the page loads.

Fixes

- Fixed dropdown lists that were hard to read (light text on a white list) across the whole site.

Data sources

- The coin calculators read the current price from Binance, already on our source list.

v1.26.0

November 29, 2026

## Trading Course Pro, and ebooks now $5.

What's new

- New [Trading Course Pro](https://cryptobolt.io/trading-course-pro) ($6, one time): eleven lessons inside your CryptoBolt account, with two free lessons. It adds a trade journal that finds your leaks (an Edge Report), a risk simulator that can use your journal numbers, annotated win and fail charts and a plan builder with a printable checklist.
- Both [ebooks](https://cryptobolt.io/ebook) are now $5 (previously $9).

Fixes

- No fixes in this release.

Data sources

- No change. Course progress and journal entries are stored in your CryptoBolt account.

v1.25.0

November 27, 2026

## Richer articles, a course certificate and deeper lessons.

What's new

- All twenty articles gained an at-a-glance box, jump links, interactive “try the numbers” widgets, a myth-versus-reality card and a short quiz.
- The landing page has a leverage reality-check slider and “Start here” paths. Worked examples, common mistakes and a rule of thumb were added to the calculators.
- The [blog](https://cryptobolt.io/blog) and [calculators hub](https://cryptobolt.io/crypto-calculators) have search and category filters.
- Finish the [free trading course](https://cryptobolt.io/trading-course) to earn a certificate with your name, downloadable as PNG or PDF. Your name and progress stay in your browser.
- More depth added to the course lessons, with scenario cards.

Fixes

- No fixes in this release.

Data sources

- No change.

v1.24.0

November 25, 2026

## Bot calculators and a strategy backtester.

What's new

- New [grid bot profit calculator](https://cryptobolt.io/grid-bot-profit-calculator) and [DCA bot safety order calculator](https://cryptobolt.io/dca-bot-safety-order-calculator).
- New [crypto backtester](https://cryptobolt.io/crypto-backtester): seven strategies, up to 5,000 Binance candles, fees, slippage, leverage and liquidation, an automatic 70/30 out-of-sample split, a parameter optimizer, Monte Carlo runs and an optional AI review.
- The [calculators hub](https://cryptobolt.io/crypto-calculators) lists the new tools.

Fixes

- Tightened titles and descriptions on twelve pages so they say what each page does.

Data sources

- The backtester downloads historical candles from Binance, already on our source list. Funding fees are not modelled in backtests.

v1.23.0

November 22, 2026

## Five free pro trader tools and a Hyperliquid position size calculator.

What's new

- New [Pro Tools page](https://cryptobolt.io/crypto-pro-tools): a trade journal analyzer, a challenge pass-probability simulator, a safe leverage finder, a live slippage checker and a scale-in ladder planner. No signup.
- New [Hyperliquid position size calculator](https://cryptobolt.io/hyperliquid-position-size-calculator).
- New article: [the most useful free crypto tools in 2027](https://cryptobolt.io/most-useful-crypto-tools-2027).

Fixes

- Fixed trailing-slash glossary links so they redirect to one address.
- Strengthened the site's security settings and updated a server dependency (express-rate-limit 8.7.5).

Data sources

- The slippage checker reads live order book depth from Binance, already on our source list. The journal analyzer, simulator and ladder work only on numbers you enter.

v1.22.0

November 18, 2026

## A sharper terminal with a Pro Desk, and an altcoin profit calculator.

What's new

- The [terminal](https://cryptobolt.io/app) has a new Pro Desk: futures intel (basis, funding, open interest, long/short ratios), a live liquidation tape, a funding radar for the most crowded longs and shorts, order flow (volume delta and large trades) and a correlation view.
- New command palette (Ctrl/Cmd+K or /) and keyboard shortcuts (press ?) to switch coins, timeframes, indicators and panels.
- New [altcoin profit calculator](https://cryptobolt.io/altcoin-profit-calculator): profit, ROI and break-even for spot trades, with fees included.

Fixes

- Removed little-used terminal panels. Portfolio tracking and futures positions now live on the Trade page.
- Fixed the terminal clipping at the right edge on narrow phone screens.

Data sources

- The Pro Desk uses Binance's free public spot and futures data, already on our source list. No new source.

v1.21.0

November 17, 2026

## Two ebooks, a language selector and watch pages for every video.

What's new

- New [ebooks page](https://cryptobolt.io/ebook) with two 160-page PDF guides: *Crypto Clarity* (crypto basics to risk management) and *Candlestick Patterns* (all 77 patterns with crypto notes). Each has a free sample and an order button.
- Language selector on the landing page: ten languages, remembered between visits. The terminal and account pages are never translated.
- Every video now has its own watch page, and the [videos page](https://cryptobolt.io/videos) is a gallery that links to them. The new [position sizing video](https://cryptobolt.io/position-sizing-1-percent-rule-video) is included.
- Softer motion across the public pages: scroll progress bar, card hover effects and page fades. All of it switches off if your device asks for reduced motion.

Fixes

- Fixed the [glossary](https://cryptobolt.io/glossary) returning an access error for some visitors.
- Fixed navigation links wrapping and overflowing at tablet widths.
- Corrected video upload dates that search engines flagged as invalid.

Data sources

- No change.

v1.20.0

November 15, 2026

## A free trading course for absolute beginners.

What's new

- New [free trading course](https://cryptobolt.io/trading-course): twelve short lessons from reading a candle to a written trading plan and a 30-day paper trading routine.
- Each lesson has a four-question quiz with explanations, and several include tools: a candle builder, trading cost, leverage, position size and risk-reward calculators.
- Progress, checklist ticks and your plan draft are saved only in your own browser.

Data sources

- No change. The course tools do arithmetic locally and use made-up example numbers, not live data.

v1.19.0

November 14, 2026

## Three risk tools that answer questions other calculators don't.

What's new

- New [liquidation probability calculator](https://cryptobolt.io/liquidation-probability-calculator): the chance a leveraged position is liquidated within a holding period, the time until a 5% and 50% chance, and the highest leverage for a risk you accept, with odds tables by leverage and volatility.
- New [risk of ruin calculator](https://cryptobolt.io/risk-of-ruin-calculator): a repeatable simulation of the odds of a deep drawdown from win rate, reward-to-risk and risk per trade, with a Kelly comparison.
- New [losing streak calculator](https://cryptobolt.io/losing-streak-calculator): exact odds of consecutive losses for your win rate and trade count, and what each streak costs your account.
- The [calculators hub](https://cryptobolt.io/crypto-calculators) now lists fourteen tools. Each new page states its assumptions and the ways the model understates real risk.

Data sources

- No change. The new tools do arithmetic locally in your browser; volatility presets are illustrative assumptions, not live data.

v1.18.0

November 8, 2026

## Seven new calculators, five new guides and an editorial policy.

What's new

- New calculators: [DCA](https://cryptobolt.io/dca-calculator), [average price](https://cryptobolt.io/crypto-average-price-calculator), [risk-reward](https://cryptobolt.io/risk-reward-calculator), [staking rewards (APR to APY)](https://cryptobolt.io/crypto-staking-calculator), [impermanent loss](https://cryptobolt.io/impermanent-loss-calculator), [spot ROI and break-even](https://cryptobolt.io/crypto-roi-calculator) and [Fibonacci retracement](https://cryptobolt.io/fibonacci-retracement-calculator). Each shows its formula, worked examples and a FAQ, and runs entirely in your browser.
- New guides: [dollar-cost averaging](https://cryptobolt.io/dollar-cost-averaging-crypto), [impermanent loss](https://cryptobolt.io/impermanent-loss-explained), [staking APR vs APY](https://cryptobolt.io/staking-apr-vs-apy), [calculating crypto profit and loss](https://cryptobolt.io/how-to-calculate-crypto-profit-and-loss) and [risk-reward ratio and win rate](https://cryptobolt.io/risk-reward-ratio-and-win-rate).
- The [calculators hub](https://cryptobolt.io/crypto-calculators) now lists all eleven tools, grouped for trading and for buying, holding and earning.
- New [editorial policy](https://cryptobolt.io/editorial-policy) explaining how guides are written, how calculators are tested, how data is sourced and how corrections are handled. It is linked from the footer.
- The [glossary](https://cryptobolt.io/glossary) gained 15 terms, including DCA, impermanent loss, APR, APY, staking, slashing, R-multiple and expectancy.

Data sources

- No change. The new calculators do arithmetic locally and use no external data.

v1.17.0

October 28, 2026

## Dedicated Bitcoin, Ethereum and Solana pages with live data.

What's new

- New [Bitcoin](https://cryptobolt.io/bitcoin), [Ethereum](https://cryptobolt.io/ethereum) and [Solana](https://cryptobolt.io/solana) pages. Each shows the live price, 24-hour change, high, low and volume, a 24-hour chart, the perpetual funding rate and open interest, and (for ETH and SOL) the cross rate against BTC.
- Each page explains what moves that coin, with a reference table, a short history timeline and an FAQ.

Fixes

- The old “live price” pages for these three coins were removed and replaced by the pages above, so each coin now has one page at one address.

Data sources

- Added: Binance public market-data endpoints (spot 24-hour ticker, hourly candles, futures funding rate and open interest) read directly by your browser. Nothing is stored.

v1.16.0

October 27, 2026

## The AI chat can now research coins on the web.

What's new

- New **Web research** switch above the chat box on the [AI page](https://cryptobolt.io/ai). When it is on, the AI can search the web for the coin you ask about (news, announcements, upgrades, listings) before it answers, instead of relying only on the market snapshot and the latest headlines.
- The AI names the sites its claims come from, separates what it found from its own interpretation, and says so when it cannot find something or when sources disagree.
- Under every answer, “What this answer was based on” now lists the searches the AI ran and the pages it found, with links, so you can check them yourself.
- The switch is on by default and your choice is remembered in your browser. Turn it off for faster answers that use only the live market data.
- If the search service is unavailable, the AI still answers from the market data and tells you that web research was skipped.

Data sources

- Added: live web search for AI chat answers, only while Web research is on. Web pages can be wrong, biased or out of date, so check important claims at the source. Live prices and indicators still come from Binance, and the AI is told to prefer them over any price found on a web page.
- The AI Market Insight panel on the terminal does not use web research.

v1.15.0

October 26, 2026

## Three new free trading calculators and a calculators hub.

What's new

- New [position size calculator](https://cryptobolt.io/position-size-calculator): enter your balance, risk percentage, entry and stop-loss to get the position size, margin needed and 1R/2R/3R target prices. It warns when your stop sits beyond the rough liquidation distance at your chosen leverage.
- New [futures profit calculator](https://cryptobolt.io/crypto-profit-calculator): net profit or loss, return on equity and round-trip fees for a leveraged long or short.
- New [funding fee calculator](https://cryptobolt.io/funding-fee-calculator): what a perpetual futures position pays or earns in funding per payment, per day, per 30 days and annualised.
- New [crypto calculators](https://cryptobolt.io/crypto-calculators) page that gathers these tools and the liquidation price calculator in one place, linked from the footer on every page.
- The liquidation calculator page and the spot-vs-futures and funding-rate articles now link to the matching calculators.

Data sources

- No data sources changed in this release. The new calculators run in your browser on the numbers you type and do not fetch market data.

v1.14.0

October 4, 2026

## A crypto glossary, richer articles, and accessibility improvements.

What's new

- New [crypto trading glossary](https://cryptobolt.io/glossary) with 63 plain-English definitions, a live filter, an A–Z index, and links to the articles that go deeper.
- All nine blog articles now include worked examples, links to glossary definitions, and links to related articles. Eight have new diagrams, and two have comparison tables.
- Each article now has its own social preview image, so shared links show the article's headline.
- Pages now have a “Skip to main content” link and a main-content landmark for keyboard and screen reader users.

Fixes

- Fixed invalid structured data on the “$1000 in a day” article, where quotation marks in the headline broke the page's JSON-LD.
- Every form field on the terminal, paper trading, account, AI and invest pages now has an accessible name, and the paper-trading AI panel's close button is labelled.
- The contact form now explains exactly what is missing or invalid, moves focus to the field to fix, and announces errors to screen readers right away.
- Sign-in and sign-up errors are now announced by screen readers.
- Shortened a few page titles and descriptions that search engines were likely to cut off, and added missing Twitter/X card descriptions to the privacy and terms pages.
- Corrected the annualized figures in the funding-rate article: a 0.01% rate paid three times a day adds up to roughly 11% a year, not the 3–6% previously stated.

Data sources

- No data sources changed in this release. A reference list of where each number comes from is now at the bottom of this page.

v1.13.0

September 30, 2026

## The AI chat can now review and adjust your paper trades.

What's new

- Ask the AI on the AI page to review your practice account. It sees your open futures positions, spot holdings, pending orders and recent results, with live prices, and can flag risks such as high leverage, a close liquidation price or a missing stop-loss.
- The AI can propose changes: set or clear take-profit and stop-loss, cancel a pending order, or close a futures position. Each proposal appears as a card, and nothing changes until you press Confirm.
- A “Let AI see my paper trades” toggle above the chat box controls whether your practice account is shared. Changes you confirm also appear on an open Trading Account tab.
- The AI cannot open trades, deposit funds or reset the account. This applies to the practice account only, with virtual money.

v1.12.0

September 29, 2026

## Paper trading futures now use per-coin leverage limits.

What's new

- Maximum leverage on the paper trading futures ticket now depends on the coin, like on real exchanges: up to 200x on BTC, 100x on ETH, lower on other majors and mid-caps, and 10x on smaller coins.
- The leverage slider and preset buttons adjust to the selected coin, with a “Max” label beside them. Switching to a coin with a lower limit lowers your leverage automatically.
- Added 100x and 200x leverage presets. Limits are a practice-account approximation and may differ from live exchange limits.

v1.11.0

September 28, 2026

## Paper trading tracks profit factor and max drawdown.

What's new

- Funding fees are now factored into paper trading's P&L and effective liquidation price for futures positions.
- Added profit factor and max drawdown to the trading performance stats on the paper trading page.

v1.10.0

September 26, 2026

## Liquidation price calculator.

What's new

- New calculator page for estimating liquidation prices on leveraged crypto futures positions.
- Added liquidation-price and margin-type FAQs to the AI research, trading terminal, and invest pages.

v1.9.0

September 19, 2026

## Solana joins the live price pages.

What's new

- Added a dedicated Solana (SOL) live price page with real-time market data and AI research.
- Linked the new page from navigation across the Bitcoin and Ethereum live price pages.

v1.8.0

September 15, 2026

## Price alerts can explain themselves.

What's new

- When a price alert triggers, CryptoBolt can now generate a one-sentence AI explanation of why it fired, grounded in the live market data at that moment.

v1.7.0

September 11, 2026

## The CryptoBolt blog launches.

What's new

- Added a blog section with the first posts: how the AI research stays grounded in real data, reading the Fear & Greed index without overreacting, and what actually changes between spot and perpetual futures.

v1.6.0

September 10, 2026

## A visual refresh across the site.

What's new

- Restyled the marketing and app pages with a cleaner, more consistent look and feel.

v1.5.0

September 8, 2026

## Referrals, shareable AI reads, and new market pages.

What's new

- Added a referral program — invite links with bonus tracking on signup.
- The AI research page got quick chips for popular assets and a way to share a generated analysis.
- New dedicated pages for Bitcoin live price, Ethereum live price, the crypto trading terminal, paper trading, and AI crypto research.

v1.4.0

August 29, 2026

## AI insight and chat panels overhauled.

What's new

- Reworked how the AI insight and chat panels are generated, with deeper backend support for grounding responses in live market data.

v1.3.0

August 27, 2026

## Paper trading adds futures.

What's new

- The paper trading simulator now supports leveraged futures positions alongside spot, with updated P&L and position tracking on the trade page.

v1.2.0

August 25, 2026

## Invest page separated from paper trading.

What's new

- Added a dedicated Invest page for real-money purchases, kept intentionally separate from the risk-free paper trading account so the two are never mixed up.

v1.1.0

August 21, 2026

## Switched fiat on-ramp provider.

What's new

- Real-money crypto purchases now route through AlchemyPay instead of the previous provider.

v1.0.0

August 11, 2026

## CryptoBolt launches.

What's new

- First public release: live Binance spot & futures data, charting, and an AI-backed market read, free with no paywall.

Reference

## Where CryptoBolt's data comes from.

Current sources

- **Binance** (spot and futures): live prices, charts, order book depth, funding rates and open interest.
- **CoinGecko**: market-wide figures such as market capitalization and Bitcoin dominance.
- **Alternative.me**: the Fear & Greed index.
- **Live web search** (AI chat only, when Web research is on): pages the AI finds and reads while researching a coin. The searches and pages are listed under each answer.

How changes are logged

- Whenever a source is added, replaced, or a calculation that uses it changes in a way you could notice, the change is listed under “Data sources” in that release.

---
CryptoBolt is a market-data and education tool, not an exchange and not financial advice. Contact: info@cryptobolt.io