# Long-form sections for the four video pages. Illustrative numbers are worked by hand.

VIDEO = {}

VIDEO['leverage-liquidation-explained-video'] = r'''
<section class="cb-vextra cb-longform" aria-label="In depth">
<h2 class="cb-vh">The video in plain words, step by step</h2>
<p>Leverage means borrowing so that your margin controls a position larger than the money you put up. The margin is your own collateral. The exchange lends the rest and keeps a claim on your collateral so that it never loses money on the loan. Everything else about liquidation follows from that one fact: the exchange will close your position before your collateral is gone, because the collateral is what protects its loan.</p>
<p>Here is the sequence the animation shows. You deposit margin and choose a leverage level. The position value equals margin multiplied by leverage. Price moves against you, and your unrealised loss grows, reducing the collateral that remains. When what remains falls to a small threshold called the maintenance margin, the exchange closes the position automatically. That event is liquidation. You are left with whatever the closing process returned, which is usually close to nothing for that position.</p>
<h2 class="cb-vh">What the table in the video leaves out</h2>
<p>The table of approximate drops to liquidation is deliberately simple. Real liquidation prices are closer than the table suggests, for four reasons.</p>
<ul>
<li><strong>Maintenance margin.</strong> The exchange liquidates when the remaining collateral falls to a small percentage of the position, not when it reaches zero. At 10x with a 0.5% maintenance requirement, liquidation arrives after roughly a 9.5% fall, not 10%.</li>
<li><strong>Fees.</strong> The fee paid to open the position and the estimated fee to close it come out of your collateral.</li>
<li><strong>Funding.</strong> Payments on perpetual contracts gradually reduce or increase your collateral, so the liquidation price drifts while you hold.</li>
<li><strong>Mark price.</strong> Most exchanges trigger liquidation from a mark price built from several sources, not from the last trade on one venue. A sharp wick on a single order book may not trigger it, but a genuine move will.</li>
</ul>
<p>Because of these factors, treat the liquidation price shown on your exchange as the authority, and use the <a href="liquidation-price-calculator">liquidation price calculator</a> to estimate it before you commit.</p>
<h2 class="cb-vh">Isolated and cross margin in one minute</h2>
<p>With isolated margin, only the collateral assigned to that position is at risk, so liquidation costs you that amount and no more. With cross margin, the whole account balance backs the position, which pushes the liquidation price further away but exposes everything you hold on that account. A beginner who does not yet know their stop discipline is usually better served by isolated margin, because it puts a ceiling on the damage from a single mistake.</p>
<h2 class="cb-vh">Why the stop-loss must sit inside the liquidation price</h2>
<p>Imagine a long at $100 with 10x leverage, so liquidation is near $90.50. If your stop is at $88, price will reach $90.50 first and the exchange will close the position, so the stop never fires. If your stop is at $96, it fires first and you take a controlled loss of about 4% of the position, which on this leverage is about 40% of the margin. The second case is still a large loss, which is why leverage and stop distance together should come from the size of loss you accept, not from the largest leverage the platform offers.</p>
<h2 class="cb-vh">Practice exercises</h2>
<ol>
<li>Take a coin you follow and note its typical daily movement as a percentage. Then compare it with the liquidation distances in the table. At what leverage does an ordinary day's range threaten the position?</li>
<li>Open the liquidation price calculator, enter a 5x long and a 20x long on the same entry, and write down how far apart the two liquidation prices are.</li>
<li>Decide on a stop level for an imaginary trade first, then find the highest leverage at which the liquidation price still sits safely beyond that stop.</li>
<li>Repeat the third exercise in a paper trading account and watch what happens when price touches your stop.</li>
</ol>
<h2 class="cb-vh">A note on what leverage does not change</h2>
<p>Leverage does not change the direction of the market, the odds that your idea is right, or the size of the move required. It changes only how large that move is compared with your margin. The same 3% price move is a 3% change in an unleveraged position and a 30% change in margin at 10x. If you take one thing from this video, let it be that leverage is a way to resize risk, and so it belongs in the same plan as your stop and your position size, as explained in <a href="spot-vs-futures">spot versus perpetual futures</a>.</p>
</section>
'''

VIDEO['order-book-explained-video'] = r'''
<section class="cb-vextra cb-longform" aria-label="In depth">
<h2 class="cb-vh">What the animation is showing, line by line</h2>
<p>The order book is a live list of orders that people have placed but that have not yet traded. Sell orders, called asks, are stacked above the middle line with the cheapest at the bottom of that stack. Buy orders, called bids, are stacked below it with the highest at the top of that stack. The two closest prices, the best bid and the best ask, set the spread. When someone wants to trade immediately, they cross the spread and take the best order on the other side. When they want a specific price, they leave an order in the book and wait.</p>
<p>This is the reason the book matters: it shows you the real cost of acting now. The price on a chart is the last price at which a trade happened. The price you will actually get depends on the orders in front of yours.</p>
<h2 class="cb-vh">Limit orders and market orders in the book</h2>
<p>A limit order says "I will buy at this price or better." If it does not match an existing order, it rests in the book and becomes part of the bids. A market order says "fill me now at whatever is available." It never rests; it consumes orders from the opposite side, starting at the best price and moving outward until the whole order is filled.</p>
<p>That moving outward is slippage. In the worked example on this page, 10 units were filled across three price levels and the average landed slightly above the best ask. The effect is small when the book is deep and the order is small, and it grows quickly when either condition changes. Before you send a large market order, compare its size with the units shown at the nearest few levels.</p>
<h2 class="cb-vh">Reading depth without fooling yourself</h2>
<ul>
<li><strong>Imbalance is not a forecast.</strong> More size on the bid side can mean buyers are waiting, but they can also withdraw the moment price gets close. Treat it as a hint.</li>
<li><strong>Walls can vanish.</strong> A large resting order that disappears as price approaches is common. A wall that stays and absorbs trades is more meaningful than one that disappears.</li>
<li><strong>Hidden size exists.</strong> Some orders show only a small part of their quantity, so the visible book understates real liquidity.</li>
<li><strong>The book changes constantly.</strong> A screenshot is out of date within seconds, so decide using what you see at the moment of the order.</li>
</ul>
<h2 class="cb-vh">Three habits that reduce slippage</h2>
<ol>
<li>Prefer limit orders when you are not in a hurry. They fix your price, at the cost of possibly not filling.</li>
<li>Trade liquid markets. A tight spread and deep book are a form of lower fees that does not appear on the fee schedule.</li>
<li>Split a large order into several smaller ones over time, so that each piece takes a small part of the available depth.</li>
</ol>
<h2 class="cb-vh">Try it yourself</h2>
<p>Open the <a href="crypto-trading-terminal">terminal</a> on a large coin and on a small one. Note the spread on each as a percentage of price. Then count how many units sit within 0.1% of the best price on each side. You will see that the same order, in dollar terms, would barely move one market and noticeably disturb the other. That difference is the main practical lesson of the order book. For a longer treatment of walls, depth and imbalance, read <a href="how-to-read-an-order-book">how to read an order book</a>, and see <a href="stop-loss-orders-explained">stop-loss orders explained</a> to learn how thin books make stops slip.</p>
<h2 class="cb-vh">Test your understanding</h2>
<p>Try these without looking back. The best bid is 50.00 and the best ask is 50.04. What is the spread, and as a percentage of price? (0.04, or 0.08%.) A market order to buy 5 units meets 2 units at 50.04 and 3 at 50.06. What is the average fill? (2 × 50.04 + 3 × 50.06 = 250.26, so 50.052.) How much slippage is that compared with the best ask? (0.012, about 0.02%.) Now imagine the same order in a book with only 1 unit at each level: the fill walks further up, and the average gets worse. That, in a few lines, is why depth matters as much as price, and why a small coin can cost far more to trade than its quoted fee suggests.</p>
<p>When you can answer these quickly, you are reading the book the way traders do: as a price list with a cost attached to size.</p>
</section>
'''

VIDEO['position-sizing-1-percent-rule-video'] = r'''
<section class="cb-vextra cb-longform" aria-label="In depth">
<h2 class="cb-vh">The logic of the video in four steps</h2>
<p>Position sizing is the practice of deciding how much to trade after deciding how much you are willing to lose. The video follows four steps, and each one removes a common source of mistakes.</p>
<ol>
<li><strong>Fix the risk in dollars.</strong> Multiply your account by your risk percentage. On $1,000 at 1%, that is $10.</li>
<li><strong>Place the stop where the idea is wrong.</strong> This is a chart decision, not a money decision. It should not move to fit the size you wanted.</li>
<li><strong>Measure the stop distance.</strong> Entry at $100 and stop at $98 is 2%.</li>
<li><strong>Divide.</strong> $10 divided by 2% gives a $500 position.</li>
</ol>
<p>At no point did you decide the position size first. That ordering is the entire lesson, and most blown accounts can be traced to reversing it.</p>
<h2 class="cb-vh">Why the table of losing streaks matters more than the formula</h2>
<p>The second table in the worked example shows what ten losses in a row do at different risk levels. At 1% per trade, ten consecutive losses leave about $904, a manageable setback. At 10% per trade, the same run leaves about $349, and getting back to $1,000 requires a gain of about 187%. The formula for sizing is simple; what makes it essential is the way losses compound against you.</p>
<p>Ten losses in a row sounds extreme, but it is not rare for a strategy that wins 40% of the time. The probability of any given trade losing is 60%, so a streak of ten has a chance of about 0.6%. Across a few hundred trades, though, long streaks do happen, which is why the sizing must be able to survive them. You can test your own numbers with the <a href="losing-streak-calculator">losing streak calculator</a>.</p>
<h2 class="cb-vh">How different accounts use the same rule</h2>
<p>The 1% rule scales with the account. On $500, the risk per trade is $5, and with a 2% stop the position is $250. On $10,000, the risk is $100, and with the same stop the position is $5,000. In both cases the loss at the stop is 1% of the account. This is why small accounts can follow the rule with the same discipline as large ones, although minimum order sizes on exchanges may force a small account to use a tighter stop or skip some trades.</p>
<h2 class="cb-vh">Common questions the video does not have time for</h2>
<ul>
<li><strong>What if my stop is very close?</strong> A tight stop gives a large position, and fees and slippage become a bigger share of the risk. Allow for them by reducing the dollar risk slightly.</li>
<li><strong>What if I have several trades open?</strong> Your total risk is the sum. Many traders cap total open risk at a few percent of the account.</li>
<li><strong>Should I risk more when I am confident?</strong> Confidence is a poor guide to outcomes. A fixed rule protects you from the times confidence is wrong.</li>
<li><strong>Does the rule change with leverage?</strong> Not the risk, which comes from the stop distance. Leverage only changes how much margin you need and how close liquidation sits.</li>
</ul>
<h2 class="cb-vh">Practice exercises</h2>
<ol>
<li>Choose an account size and compute the position for stops of 1%, 2%, 5% and 10%. Check that the loss at the stop is the same each time.</li>
<li>Use the <a href="position-size-calculator">position size calculator</a> with fees included and note how much the size drops.</li>
<li>Write a rule for how much total risk you will have open at once, and the reason for the number you chose.</li>
<li>Apply the full routine to three imaginary trades on a paper account, and record whether you followed it each time.</li>
</ol>
<p>For the longer discussion, including leverage, risk-reward and costs, read <a href="position-sizing-and-the-one-percent-rule">position sizing and the 1% rule</a>.</p>
</section>
'''

VIDEO['paper-trading-how-it-works-video'] = r'''
<section class="cb-vextra cb-longform" aria-label="In depth">
<h2 class="cb-vh">What the four steps in the video really practise</h2>
<p>Paper trading looks like a game of buying and selling, but its value is in the habits it lets you build with no money at stake. Each step in the animation maps to a skill that matters later.</p>
<ul>
<li><strong>Starting with $10,000 of virtual funds</strong> teaches you to think in terms of an account, not a single trade, so that risk is always a share of a total.</li>
<li><strong>Trading at live prices</strong> exposes you to real market behaviour: fast moves, quiet periods and the difference between a chart that looks clear in hindsight and one that does not in the moment.</li>
<li><strong>Setting size, stop-loss and take-profit before entering</strong> turns trading into a plan with a defined loss and a defined target, instead of a reaction.</li>
<li><strong>Reviewing results</strong> builds the record that shows whether your method has an edge, which no amount of reading can replace.</li>
</ul>
<h2 class="cb-vh">A four-week practice plan</h2>
<p>Practice is more useful with a structure. This outline is one way to use it; adapt it to your own schedule.</p>
<ol>
<li><strong>Week one: mechanics.</strong> Place small trades to learn the interface, order types and how stops and targets behave. Do not worry about results.</li>
<li><strong>Week two: the rules.</strong> Write a one-page plan covering what you trade, when you enter, where the stop goes and how large the position is. Follow it for every trade.</li>
<li><strong>Week three: the journal.</strong> Record the date, entry, stop, target, result and one line on whether you followed the plan. Add a note on how you felt.</li>
<li><strong>Week four: the review.</strong> Calculate your win rate, average win, average loss and expectancy. Look for patterns, such as losses that came from breaking your own rules.</li>
</ol>
<h2 class="cb-vh">How many trades before the numbers mean anything</h2>
<p>A handful of trades says very little. If a method truly wins half the time, a run of five or six trades can easily show anywhere from one win to five. To judge it fairly you need dozens of trades at the least, taken under the same rules, and ideally across different market conditions, such as a trending week and a quiet one. Until then, treat the results as practice, not proof.</p>
<h2 class="cb-vh">What paper trading cannot teach</h2>
<p>The video ends with an honest limit, and it deserves emphasis. A simulation cannot reproduce how you feel when real money is on the line. It also may not capture how orders fill in thin markets or during fast moves, and it may not include all fees. People often take larger risks with virtual money than they would with real money, which builds habits that do not carry over. The remedy is to practise with the position sizes and the risk limit you would really use, and to treat the virtual account as if the losses counted.</p>
<h2 class="cb-vh">When to move on</h2>
<p>There is no fixed rule, and nothing here is advice to begin real trading. Reasonable signs of readiness include following a written plan consistently across a meaningful number of trades, keeping losses within your risk limit, and understanding why your wins and losses happened. If you decide to use real money, many people start with an amount small enough that losing it would not matter, so that the lessons are paid for cheaply.</p>
<p>Open <a href="crypto-paper-trading">crypto paper trading</a> to start, size your trades with the <a href="position-size-calculator">position size calculator</a>, and take the <a href="trading-course">free beginner course</a> for the reasoning behind each step.</p>
<h2 class="cb-vh">What a useful practice journal looks like</h2>
<p>Suppose you take five practice trades under a 1% risk rule on a $10,000 account, so $100 of risk each. Two lose $100 each, one is stopped at break-even, and two win $200 each. The net result is +$200 on $10,000, or 2%. The win rate is 40%, the average win is $200 and the average loss is $100, so expectancy is (0.4 × 200) − (0.4 × 100) = +$40 per trade, with the break-even trade counted as neutral. That looks encouraging, but five trades is far too few to trust. The real value of the journal is the extra column: for each trade, did you follow the plan? If the two losses were trades where you ignored your own entry rule, the lesson is about discipline, not the method.</p>
<p>After thirty trades, the same table tells you far more. You can compare the results of trades taken in the morning with those taken late at night, in trending markets with those in ranges, or after a win with those after a loss. Patterns in your own behaviour are usually the most valuable thing a simulator produces.</p>
</section>
'''