# Long-form sections for hub, product and trust pages. Written to match what each page already says about the site.

WRAPPED = {}

WRAPPED['about'] = r'''
<h2>How CryptoBolt is funded and what that means for you</h2>
<p>CryptoBolt is self-funded. The costs of running it, such as hosting and domains, are covered by Google AdSense advertising shown on some content pages, and by two products that are clearly labelled and kept separate from the free tools: an ebook and an online course. The calculators, the terminal, the guides and paper trading are free to use, and none of them require an account to browse.</p>
<p>Advertising and product sales create an obvious question: does the money shape what is published? The practical answer is in the rules the site follows. It does not take payment to review, rank or recommend a coin, an exchange or a product, and it does not publish price targets or tell readers what to buy. Pages that discuss the paid ebook or course say so plainly. If you ever see a page that seems to push you towards a purchase at the expense of accuracy, the contact form is the place to say so.</p>
<h2>What kinds of pages you will find here</h2>
<ul>
<li><strong>Calculators.</strong> Each one shows its formula, a worked example and its limits, so you can check the arithmetic yourself. They run in your browser, and what you type is not sent anywhere.</li>
<li><strong>Guides and articles.</strong> These explain how a mechanism works, such as funding, liquidation, slippage or a liquidity pool, using calculated examples instead of forecasts.</li>
<li><strong>The terminal.</strong> A live view of public market data with charts, order book depth and an AI market read.</li>
<li><strong>Paper trading.</strong> A simulator with virtual funds at live prices for practising without risk.</li>
<li><strong>The free course and video guides.</strong> Short lessons and animated explainers for beginners.</li>
</ul>
<h2>How to judge whether the site is useful to you</h2>
<p>You do not need to take any claim on trust. Open a calculator and reproduce its result by hand. Compare the funding rate or open interest quoted in an article with the one on the exchange. Ask the AI desk about a coin and verify the figures it mentions. If something does not match, that is a fault the site wants to hear about. The aim is to be checkable, which is a stricter standard than being impressive.</p>
<h2>What the site will not do</h2>
<p>CryptoBolt will not hold your money, place real trades for you or promise returns. It will not tell you that a coin is going to rise, and it will not pretend that a simulator, a calculator or an AI summary replaces your own judgement and risk limits. Trading leveraged crypto can lose more than expected, and the site is educational, not financial advice. Anyone who offers certainty in this market is selling something.</p>
<h2>How to contribute</h2>
<p>Much of the roadmap comes from messages sent through the contact page. If a calculator is missing an input you need, if an explanation is unclear or if you found a mistake, say so. Specific reports are the most useful: name the page, describe what you expected and what you saw, and include the numbers you entered. Fixes are made directly, and material corrections are recorded in the changelog.</p>
'''

WRAPPED['features'] = r'''
<h2>How the features fit together in a normal session</h2>
<p>A list of features says little about how they help. A typical session might look like this. You open the terminal on a coin you follow and glance at the chart to see the trend on a timeframe that suits you. You check the order book to see whether size is stacked above or below the price, then ask the AI desk what is driving the move and verify the figures it quotes against the panels on screen. If an idea forms, you size it with a calculator, set an alert at the level where it becomes interesting, and practise it in paper trading before risking anything. Each feature answers one question, and the value comes from answering them in order.</p>
<h2>Indicators in plain words</h2>
<ul>
<li><strong>RSI</strong> measures how strong recent gains were compared with recent losses, on a scale of 0 to 100. Readings above 70 or below 30 are often called overbought or oversold, but in strong trends it can stay in those zones for long periods.</li>
<li><strong>MACD</strong> compares two moving averages of price to show changes in momentum. Crossovers are signals only in the sense that momentum has shifted, not that price will continue.</li>
<li><strong>Bollinger Bands</strong> draw a band around a moving average based on recent volatility. They widen when the market is active and narrow when it is quiet.</li>
<li><strong>EMA, MA and VWAP</strong> show average price over time, with VWAP weighting by volume. Traders use them as reference levels, not as guarantees.</li>
</ul>
<p>No indicator predicts the future. Each one summarises the past in a way that may help you describe the present, which is the honest use of any chart tool.</p>
<h2>Why order flow adds context</h2>
<p>Charts show what has traded. Depth and the trade tape show what is waiting to trade and how fast trades are occurring. A rising price on thin buying looks different from a rising price against a deep wall of resting sell orders. Neither tells you what happens next, but both change how much confidence a move deserves. For the details, read <a href="how-to-read-an-order-book">how to read an order book</a>.</p>
<h2>Backtests and screeners: useful, with a warning</h2>
<p>The screener scans the market for coins that match a rule, and the backtester tests a rule against past data. Both are good at helping you describe an idea precisely. A backtest, however, can be misleading. A rule tuned until it fits the past will often fail on new data, a problem known as overfitting. Be sceptical of any result that looks too good, test the rule on a period you did not use to design it, include fees and slippage, and treat the outcome as evidence to examine, not a promise.</p>
<h2>Alerts and portfolio tools</h2>
<p>Alerts let you set a level and stop watching the screen, which supports the habit of waiting for your setup instead of chasing price. The portfolio view brings spot holdings and leveraged positions together, including an estimated liquidation price for futures, so that your real exposure is visible in one place. Estimates are approximate, because each exchange has its own margin rules, so confirm anything important on the exchange itself.</p>
<h2>What the features do not do</h2>
<p>None of these tools makes a decision for you or removes risk. Data can be delayed or wrong, an AI summary can be mistaken, and a simulator cannot reproduce the pressure of real money. Use the features to look more carefully and plan more clearly, and keep your own risk limits.</p>
'''

WRAPPED['editorial-policy'] = r'''
<h2>What "worked examples" mean on this site</h2>
<p>Most articles and calculators include examples with specific numbers, such as a $1,000 account risking 1%, or a 10x long that moves 5%. These are illustrations of a method, chosen because the arithmetic is clear. They are not historical results, recommendations or forecasts, and they are not taken from anyone's trading account. When an example uses a price for a real coin, it is rounded and labelled as an illustration. The purpose is to let you follow every step and reproduce it with your own figures.</p>
<h2>How a page is reviewed</h2>
<p>A review means checking the formulas, the figures and the links on a page against the calculators' automated tests and the cited sources. It does not mean the page was rewritten. If a figure cannot be verified at its source, it is removed instead of kept. When an exchange or protocol changes its rules, which happens regularly, pages that depend on those rules are checked again, and readers are told to confirm current terms on the exchange itself.</p>
<h2>What we do not publish</h2>
<ul>
<li>Price targets, forecasts or calls to buy or sell a particular coin.</li>
<li>Reviews or rankings that are paid for, or influenced by payment.</li>
<li>Claims of guaranteed or typical profits.</li>
<li>Statistics that cannot be traced to a primary source.</li>
<li>Screenshots of trading results presented as proof of a method.</li>
</ul>
<h2>Conflicts of interest and how they are handled</h2>
<p>The site earns money from advertising and from its own ebook and course. That is a conflict worth stating openly. The safeguards are simple: paid products are labelled, kept separate from free tools and never presented as required to use them, and advertisers have no say over what is written. Where an article mentions a paid product, it says so. If you believe a page has been influenced by money, report it, because the policy is only worth something if it can be tested.</p>
<h2>Corrections</h2>
<p>When a mistake is found, it is fixed on the page itself. For material changes, such as a changed formula or a wrong figure, the change is recorded in the changelog so that readers can see what was altered and when. To report an error, use the contact page and include the page address, what you believe is wrong, and the source or calculation that supports your view. Reports with specifics can be checked quickly and are the most helpful kind.</p>
<h2>AI assistance, stated plainly</h2>
<p>Some drafting and coding uses AI assistance. The risk with AI-written text is that it can sound confident while being wrong, so every figure and formula is verified by calculation and testing, and pages are reviewed by a person before publication. Where the site offers AI-generated market commentary as a feature, that output is labelled as educational, can be wrong and is not advice. You can read how it is grounded in live data in <a href="ai-research-grounded-data">how CryptoBolt's AI research stays grounded</a>.</p>
<h2>How to use this policy</h2>
<p>A policy is useful when you can check it. Pick any calculator, reproduce its result by hand using the formula on the page, and see whether it matches. Pick any article statistic and follow the source link. If either step fails, tell us. These checks take a few minutes, and they are the best evidence of whether the site does what this page says.</p>
'''

WRAPPED['ai-crypto-research'] = r'''
<h2>What a grounded read actually contains</h2>
<p>A useful market read answers a handful of specific questions, each tied to something you can see. What is the trend on the timeframe you chose? Is momentum strengthening or fading? How are leveraged traders positioned, according to the funding rate? What is the mood of the market, according to the Fear & Greed index? Is there recent news that explains the move, and how old is it? When an AI answer covers these points and cites where they come from, you can check each statement. When it replaces them with confident phrases about where price is "heading", it is guessing.</p>
<h2>How to question the output</h2>
<p>The point of a grounded read is that you can disagree with it. A short routine helps.</p>
<ol>
<li>Pick two figures from the summary, such as the funding rate and the RSI, and find them in the terminal.</li>
<li>Check the age of any news it mentions. A story from last month presented as current is a warning sign.</li>
<li>Ask what the read leaves out. Does it name the main risk to its own view?</li>
<li>Ask what would change its conclusion, and watch for that on your screen.</li>
<li>Decide for yourself, and note your reasoning so you can compare it later with what happened.</li>
</ol>
<h2>Better questions to ask</h2>
<p>The quality of the answer depends on the question. "Will ETH go up?" asks for a prediction and will get a hedged non-answer at best. Better questions ask for conditions: "Is ETH trending or ranging on the 4-hour chart?", "What does funding suggest about positioning?", "What is the biggest risk to a long here?", or "Explain the RSI reading in this situation." Each of these produces something you can verify and use in a plan.</p>
<h2>Where AI helps and where it does not</h2>
<p>AI is good at gathering and summarising a lot of context quickly, and at explaining unfamiliar terms in plain language. It is not good at knowing which of two reasonable readings of the market is correct, at timing, or at telling you how much to risk. Those decisions belong to you and to your written plan. If the AI desk saves you ten minutes of collecting context, it has done its job. If you find yourself using it to decide for you, step back.</p>
<h2>Known limitations</h2>
<ul>
<li>Data can be delayed, incomplete or wrong, so check anything that matters at the source.</li>
<li>News coverage is thin for smaller coins, which makes their reads shallower.</li>
<li>Summaries compress, and compression loses nuance.</li>
<li>The output is educational and not financial advice, and it can be wrong.</li>
</ul>
<p>For the design behind the approach, read <a href="ai-research-grounded-data">how CryptoBolt's AI research stays grounded in real data</a>, and for the reasoning behind not offering forecasts, see <a href="why-we-dont-predict-crypto-prices">why CryptoBolt doesn't predict crypto prices</a>.</p>
'''

WRAPPED['ai'] = r'''
<h2>How to get the most from the AI desk</h2>
<p>The AI desk works best as a fast way to gather context before you decide anything. Choose an asset, a market type (spot or perpetual futures) and a chart timeframe, then run the analysis. The panels summarise the trend, momentum, RSI and market sentiment, list the headlines it checked, and describe the main risk. You can then ask follow-up questions in plain language.</p>
<h2>Reading the panels</h2>
<ul>
<li><strong>Trend</strong> describes the direction of price on the chosen timeframe. A change of timeframe can change the answer, because a coin can be rising on the hourly chart and falling on the daily one.</li>
<li><strong>Momentum and RSI</strong> describe how strong the recent move has been. High readings do not mean a reversal is due, since strong trends can stay stretched.</li>
<li><strong>Market sentiment</strong> reflects the broader mood, drawing on the Fear & Greed index and recent news.</li>
<li><strong>Market risk</strong> names what could go wrong with the read. Spend as much time on this panel as on the summary.</li>
</ul>
<h2>Good prompts and weak prompts</h2>
<p>Prompts that ask for explanation work well: "Explain the current trend", "What is the biggest market risk?" or "Explain RSI in this situation". Prompts that ask for certainty do not: "Is this going to pump?" cannot be answered honestly by anyone. If the answer you want is a prediction, rephrase the question as a condition you can monitor, such as which level would show the trend has changed.</p>
<h2>Using the answer in a plan</h2>
<ol>
<li>Treat the read as one input, and look at the chart and order book yourself.</li>
<li>Write down your own view and the level where it would be wrong.</li>
<li>Size any trade from that stop distance using the <a href="position-size-calculator">position size calculator</a>.</li>
<li>Practise the idea in <a href="crypto-paper-trading">paper trading</a> before using real money.</li>
</ol>
<p>The tool provides educational analysis, it can be wrong, and it is not financial advice. Learn how it is built in <a href="ai-research-grounded-data">how the AI research stays grounded</a>.</p>
'''

WRAPPED['crypto-trading-terminal'] = r'''
<h2>A simple routine for using the terminal</h2>
<p>A terminal with many panels can overwhelm a new user. A routine keeps the attention on the questions that matter. Start at the top of the market: look at bitcoin on the daily chart to see the broad trend, because most coins follow it to some degree. Then open the coin you care about and match the timeframe to your intention, with the 1-hour or 4-hour chart for short trades and the daily for longer ones. Check the spread and the order book depth to see what it would cost to trade at your size. Finally, ask the AI desk for a read and compare it with what you have already observed.</p>
<h2>Spot and futures data side by side</h2>
<p>The terminal streams both spot and futures data. They answer different questions. Spot prices show where the asset itself is trading. Futures prices, funding rates and open interest show how leveraged traders are positioned. When the two disagree, such as a spot price that is flat while funding becomes strongly positive, it can mean that leveraged longs are building up and the market is more fragile than it looks. Learn what these numbers mean in <a href="funding-rate-explained">funding rates explained</a> and <a href="open-interest-explained">open interest explained</a>.</p>
<h2>Using alerts to avoid chasing</h2>
<p>Many poor trades come from watching the screen and entering because something moved. A better habit is to decide the level where you would act, set an alert, and do something else. When the alert fires, you check whether the setup still makes sense, calculate the size and place the order with a stop. This replaces reaction with a plan and reduces the number of low-quality trades.</p>
<h2>Before you place a real order</h2>
<ol>
<li>What is the stop, and where is the liquidation price if you use leverage?</li>
<li>What will the trade cost in fees and slippage at your size?</li>
<li>What is the reward compared with the risk?</li>
<li>What is your total open risk, including other positions?</li>
</ol>
<p>The terminal shows public market data and does not place real trades. Orders are made on the exchange of your choice, and the terminal is not financial advice. Use the <a href="crypto-calculators">calculators</a> to answer the four questions above before you act.</p>
'''

WRAPPED['crypto-paper-trading'] = r'''
<h2>What to measure in a paper account</h2>
<p>A balance that goes up tells you very little by itself. To learn from practice, track measures that reveal how your process behaves.</p>
<ul>
<li><strong>Win rate and average win versus average loss.</strong> Together they give your expectancy, the average result per trade.</li>
<li><strong>Largest drawdown.</strong> The biggest fall from a peak shows how much pain the method can inflict.</li>
<li><strong>Plan adherence.</strong> Mark each trade as followed the plan or did not. If your best results come from trades where you broke the rules, that is useful information too.</li>
<li><strong>Holding time and costs.</strong> Short trades pay fees more often. Count them, even when the simulator does not charge them in full.</li>
</ul>
<h2>Habits to build while it is free</h2>
<p>Use position sizes you would really use. Set the stop and target before every entry. Keep a short note on why you took each trade. Resist the temptation to take oversized positions because the money is not real, since that practises the wrong behaviour. The aim is to make the right actions automatic, so that they hold up when the pressure is real.</p>
<h2>Using paper trading to test an idea</h2>
<p>Write the rule precisely, such as "enter on a close above the 20-period average with the stop below the last swing low, risking 1%". Take every signal that matches, not just the ones you like. After thirty or more trades, review the results with the <a href="risk-reward-calculator">risk-reward calculator</a> and compare them with the break-even win rate. A small sample is only a hint, but it is a far better basis for a decision than a hunch.</p>
<p>The <a href="paper-trading-how-it-works-video">short video on how paper trading works</a> shows the first steps, and the <a href="trading-course">free course</a> explains the reasoning behind each habit.</p>
'''

WRAPPED['crypto-calculators'] = r'''
<h2>Which calculator should I use first?</h2>
<p>The right tool depends on the question you are asking. Use this as a guide.</p>
<ul>
<li><strong>"How much should I trade?"</strong> Start with the <a href="position-size-calculator">position size calculator</a>. It turns a risk limit and a stop into a size.</li>
<li><strong>"Is this trade worth taking?"</strong> Use the <a href="risk-reward-calculator">risk-reward calculator</a> to see the ratio and the win rate it needs.</li>
<li><strong>"Where does leverage liquidate me?"</strong> Use the <a href="liquidation-price-calculator">liquidation price calculator</a>, then check that your stop comes first.</li>
<li><strong>"What does holding this cost?"</strong> Use the <a href="funding-fee-calculator">funding fee calculator</a> for perpetual contracts.</li>
<li><strong>"What is my real average price?"</strong> Use the <a href="crypto-average-price-calculator">average price calculator</a> after several purchases.</li>
<li><strong>"What happens if I buy regularly?"</strong> Use the <a href="dca-calculator">DCA calculator</a>.</li>
<li><strong>"How could a bad run affect me?"</strong> Use the losing streak and risk of ruin calculators.</li>
</ul>
<h2>The order that makes sense for a trade</h2>
<ol>
<li>Decide where the idea is wrong, which gives you the stop.</li>
<li>Check the reward-to-risk ratio to see whether the trade is worth taking.</li>
<li>Size the position from your risk limit and stop distance.</li>
<li>Check that the liquidation price, if you use leverage, sits well beyond the stop.</li>
<li>Estimate the cost of holding, including funding and fees.</li>
</ol>
<p>Working through the tools in this order takes a couple of minutes and answers the questions that most often decide whether a trade survives.</p>
<h2>How to trust a calculator</h2>
<p>Every tool on this page shows its formula and a worked example, and each is tested against hand-computed values. You can verify any result with a pencil. Calculators simplify reality, and each page states what it leaves out, such as exchange-specific margin rules. Treat the output as an estimate for planning, confirm the details on your exchange, and read the <a href="editorial-policy">editorial policy</a> for how the tools are built and checked.</p>
'''

WRAPPED['crypto-pro-tools'] = r'''
<h2>How to read the journal analyzer's results</h2>
<p>The journal analyzer takes a list of profit and loss figures and returns statistics that describe your trading. The important ones are these.</p>
<ul>
<li><strong>Win rate</strong> is the share of trades that made money. By itself it says little.</li>
<li><strong>Average win and average loss</strong> show the size of your typical gain and loss. A high win rate with small wins and large losses is a warning.</li>
<li><strong>Expectancy</strong> is the average result per trade. Positive after fees means the method has made money so far; it does not prove it will continue.</li>
<li><strong>Profit factor</strong> is total gains divided by total losses. Above 1 means gains exceeded losses.</li>
<li><strong>Drawdown</strong> is the fall from a peak, and it shows what you had to endure to earn the result.</li>
<li><strong>Streaks and fee drag</strong> show how long bad runs lasted and how much fees took from the total.</li>
</ul>
<p>With fewer than about thirty trades, treat every number as a rough indication. A single large win can hide a method that otherwise loses, so check whether the result survives when you remove the best trade.</p>
<h2>What the challenge odds simulator is telling you</h2>
<p>Funded or prop-style challenges set a profit target alongside limits on daily loss and total drawdown. Many traders fail them not because they cannot make money but because a normal losing run breaches a limit before the target is reached. The simulator repeats the challenge thousands of times with your win rate, reward-to-risk ratio and risk per trade, and shows how often you pass and which rule usually stops you. If the most common failure is the daily loss limit, the fix is usually smaller risk per trade, not a better strategy.</p>
<h2>The safe leverage finder: why your stop should fire first</h2>
<p>A stop only protects you if it triggers before liquidation. The finder takes the distance to your stop, then subtracts fees, slippage and a safety buffer, and returns the highest leverage at which the stop still comes first. If the answer is lower than the leverage you planned to use, the plan was putting liquidation inside your stop, which means the stop could never have worked. The finder assumes isolated margin and a linear contract, so check your exchange's rules for anything different.</p>
<h2>The slippage checker and the scale-in ladder</h2>
<p>The slippage checker walks a live order book to show the average price a market order of your size would get, compared with the best price on screen. Use it before any large order, and prefer smaller pieces or limit orders when the cost is high. The scale-in ladder helps you plan buying in several steps so that the combined position risks a fixed amount, instead of doubling your risk with every addition. Adding to a position is only sensible when the total loss at the stop stays within your limit.</p>
<h2>A way to use all five together</h2>
<ol>
<li>Analyze your recent trades to find out whether you have an edge after costs.</li>
<li>Use that win rate and reward-to-risk in the challenge simulator if you are considering a funded account.</li>
<li>Before each trade, find the leverage that keeps the stop ahead of liquidation.</li>
<li>Check slippage for your order size.</li>
<li>If scaling in, plan the ladder so that total risk stays fixed.</li>
</ol>
<p>The tools run in your browser, and your trades are never uploaded. For the reasoning behind each one, read <a href="most-useful-crypto-tools-2027">the most useful crypto tools in 2027</a>, and see the full set of <a href="crypto-calculators">calculators</a>.</p>
'''

WRAPPED['trading-course'] = r'''
<h2>How to get the most from the course</h2>
<p>The twelve lessons are short, but they build on one another. The order matters: foundations first, then order types and costs, then risk management, then planning and psychology. If you skip ahead to a topic you find exciting, such as leverage, you may miss the ideas that make it safe to use. A steady pace of one or two lessons a day gives you time to try each exercise.</p>
<h2>Turning lessons into habits</h2>
<ul>
<li><strong>Do the exercise.</strong> Each lesson ends with a small task in the terminal or paper trading. Reading about position sizing is not the same as sizing three trades.</li>
<li><strong>Take the quiz honestly.</strong> The explanations for wrong answers often teach more than the questions.</li>
<li><strong>Keep a notebook.</strong> Write one sentence per lesson in your own words. If you cannot, the idea has not settled.</li>
<li><strong>Apply it in practice.</strong> Use a <a href="crypto-paper-trading">paper trading</a> account to follow the plan you write in the later lessons.</li>
</ul>
<h2>What the course does not promise</h2>
<p>It does not promise profit, and it does not teach a secret method. Its aim is to give you the vocabulary, the risk rules and the habits that let you survive the early period, when most beginners lose money. The certificate is a personal record of study and is not an accredited qualification. It carries no financial advice.</p>
<h2>Where to go next</h2>
<p>Alongside the lessons, you can read the articles on <a href="position-sizing-and-the-one-percent-rule">position sizing</a>, <a href="stop-loss-orders-explained">stop-loss orders</a> and <a href="risk-reward-ratio-and-win-rate">risk-reward and win rate</a>, or watch the short <a href="videos">video guides</a>. Each reinforces a lesson from a different angle.</p>
'''

WRAPPED['blog'] = r'''
<h2>How to find your way around the articles</h2>
<p>The articles are grouped by the kind of question they answer. If you are new to trading, begin with the foundations. If you already trade, jump to the mechanics or risk articles that match a problem you are facing.</p>
<h2>Mechanics: how the market's machinery works</h2>
<p>These explain the parts of a market that most beginners use without understanding. Read <a href="spot-vs-futures">spot versus perpetual futures</a> for the basic differences, <a href="funding-rate-explained">funding rates</a> and <a href="open-interest-explained">open interest</a> for what the derivatives numbers mean, <a href="how-to-read-an-order-book">how to read an order book</a> for what sits behind a price, and <a href="impermanent-loss-explained">impermanent loss</a> for liquidity pools.</p>
<h2>Risk: how not to lose your account</h2>
<p>The most useful articles for most readers are about risk. <a href="position-sizing-and-the-one-percent-rule">Position sizing</a>, <a href="stop-loss-orders-explained">stop-loss orders</a>, <a href="risk-reward-ratio-and-win-rate">risk-reward and win rate</a> and <a href="how-to-calculate-crypto-profit-and-loss">calculating profit and loss</a> cover the arithmetic of survival.</p>
<h2>Realistic expectations</h2>
<p>If you have seen headlines promising fast profits, read <a href="1000-dollar-day-trap">why the "$1,000 in a day" headline is a trap</a> and <a href="day-trading-crypto-realistic-returns">how much you can realistically make day trading crypto</a>. They look at what research says about typical outcomes and why costs matter.</p>
<h2>Long-term holding and yield</h2>
<p>For those who buy and hold, <a href="dollar-cost-averaging-crypto">dollar-cost averaging</a>, <a href="staking-apr-vs-apy">staking APR versus APY</a> and the <a href="bitcoin-halving-explained">Bitcoin halving explained</a> deal with how regular buying, yield and supply schedules work.</p>
<h2>Sentiment, levels and AI</h2>
<p>To understand market mood and price behaviour, try the <a href="fear-and-greed-index">Fear & Greed index</a> and <a href="round-number-levels">round-number levels</a>. For how AI fits in, read <a href="ai-meets-crypto">when AI meets crypto</a>, <a href="ai-research-grounded-data">how the AI research stays grounded</a> and <a href="why-we-dont-predict-crypto-prices">why we don't predict prices</a>.</p>
<h2>How the articles are written</h2>
<p>Every article explains a mechanism with calculated examples, avoids price targets and names its sources where it uses research. Numbers are illustrations, not results. See the <a href="editorial-policy">editorial policy</a> for the full standard, and the <a href="glossary">glossary</a> for any term you do not recognise.</p>
<h2>Frequently asked questions</h2>
<p><strong>Where should a complete beginner start?</strong> With <a href="position-sizing-and-the-one-percent-rule">position sizing</a> and <a href="spot-vs-futures">spot versus futures</a>, then the free <a href="trading-course">course</a>.</p>
<p><strong>Do the articles give trading advice?</strong> No. They explain how things work and use calculated examples. Nothing here is financial, investment, legal or tax advice.</p>
<p><strong>How often are they updated?</strong> Pages show their last reviewed date, and corrections are recorded in the changelog when they are material.</p>
'''

WRAPPED['videos'] = r'''
<h2>Why short videos work for these topics</h2>
<p>Some ideas in trading are easier to see than to read. Watching a position move toward its liquidation price, or watching a market order eat through several levels of the order book, makes the mechanism clear in seconds. Each video here is under a minute, has no sound, and puts everything on screen, so you can watch anywhere. Each also has a page with a worked example, common mistakes, frequently asked questions and a transcript, so you can read as well as watch.</p>
<h2>What each video covers, and what to try afterwards</h2>
<p><strong>Position sizing and the 1% rule</strong> shows how to turn a risk limit and a stop distance into a trade size. After watching, open the <a href="position-size-calculator">position size calculator</a> and size three trades with different stops. You will see that the loss at the stop stays the same while the position changes.</p>
<p><strong>Leverage and liquidation</strong> shows how leverage shrinks the room a trade has and what happens when that room runs out. After watching, use the <a href="liquidation-price-calculator">liquidation price calculator</a> to compare 5x and 20x on the same entry.</p>
<p><strong>How to read an order book</strong> explains bids, asks, the spread and slippage. After watching, open the <a href="crypto-trading-terminal">terminal</a>, compare the spread of a large coin with that of a small one, and note the difference in depth.</p>
<p><strong>How paper trading works</strong> describes the first steps of practising with virtual funds. After watching, start a practice trade in <a href="crypto-paper-trading">paper trading</a> with a stop and a target set in advance.</p>
<h2>Words you will meet in the videos</h2>
<ul>
<li><strong>Margin</strong> is the collateral you post to open a leveraged position.</li>
<li><strong>Leverage</strong> is the multiple of your margin that the position is worth.</li>
<li><strong>Liquidation</strong> is the forced closing of a position when margin can no longer cover losses.</li>
<li><strong>Stop-loss</strong> is an order that closes a position at a set price to limit a loss.</li>
<li><strong>Spread</strong> is the gap between the best bid and the best ask.</li>
<li><strong>Slippage</strong> is the difference between the expected price and the price you actually get.</li>
<li><strong>Paper trading</strong> is practice with virtual money at live prices.</li>
</ul>
<p>Each term is explained further in the <a href="glossary">glossary</a>.</p>
<h2>A way to study with the videos</h2>
<ol>
<li>Watch the video once without pausing to get the idea.</li>
<li>Read the worked example on its page and reproduce the numbers with a calculator or on paper.</li>
<li>Read the common mistakes and decide which one you are most likely to make.</li>
<li>Do the practice step in the terminal or paper trading.</li>
<li>Take the matching quiz in the <a href="trading-course">free course</a> to test yourself.</li>
</ol>
<h2>Frequently asked questions</h2>
<p><strong>Do I need sound?</strong> No. Everything is shown on screen, and each page includes a transcript.</p>
<p><strong>Are the numbers real?</strong> They are illustrations chosen to make the arithmetic clear, not historical results. They are educational and not financial advice.</p>
<p><strong>Which video should I watch first?</strong> Position sizing, because it sets the rule that makes the others safer to use. Then leverage, then the order book, then paper trading.</p>
<p><strong>Can I use the videos instead of the course?</strong> They cover four ideas in depth. The course covers twelve lessons from the basics to a written plan, and the two work well together.</p>
<h2>How the four ideas connect</h2>
<p>The videos are separate, but they describe one chain of decisions. Position sizing decides how much you can lose on a trade. Leverage decides how much margin you need and how close liquidation sits to your entry. The order book decides what it costs to get in and out at your size. Paper trading is where you rehearse all three before real money is involved. A trade that gets the first one wrong can be ruined by the others, and a trade that gets all four right is simply a trade with a known, small cost of being wrong.</p>
<h2>Common beginner mistakes these videos address</h2>
<ul>
<li>Choosing a position size by feel instead of calculating it from the stop.</li>
<li>Picking the maximum leverage available because it looks efficient.</li>
<li>Placing a stop beyond the liquidation price, so that it can never fire.</li>
<li>Sending a large market order into a thin book and being surprised by the fill.</li>
<li>Treating practice trades as meaningless and so building bad habits.</li>
<li>Judging a method after three or four trades.</li>
</ul>
<h2>Using the videos with the calculators</h2>
<p>Every video has a matching tool. Size a trade in the <a href="position-size-calculator">position size calculator</a>, then check where it liquidates in the <a href="liquidation-price-calculator">liquidation calculator</a>, and then look at the <a href="risk-reward-calculator">risk-reward calculator</a> to decide whether it is worth taking. Run that sequence on a few imaginary trades until it feels routine. The numbers in the videos are illustrations, and this is educational content, not financial advice.</p>
<h2>Going further after the videos</h2>
<p>The videos introduce each idea in under a minute, which means they leave out detail on purpose. When you are ready for more, each topic has a longer article. Read <a href="position-sizing-and-the-one-percent-rule">position sizing and the 1% rule</a> for fees, correlated trades and what to do after a loss. Read <a href="spot-vs-futures">spot versus perpetual futures</a> and <a href="stop-loss-orders-explained">stop-loss orders explained</a> for how margin modes, slippage and wicks affect leveraged trades. Read <a href="how-to-read-an-order-book">how to read an order book</a> for walls, imbalance and the limits of what a snapshot can show. For practice, the <a href="crypto-paper-trading">paper trading account</a> lets you apply all of it at live prices.</p>
<p>If a number in a video does not match what you see on your exchange, that is normal. The figures are simplified illustrations, and real platforms add maintenance margin, fees, funding and their own rules. Treat the videos as a way to understand the shape of an idea, and the calculators and your exchange as the place to find your exact figures.</p>
'''