# Long-form sections for calculator pages. Illustrative numbers are worked by hand; none are forecasts.
# Each value is HTML inserted inside the page's <article class="mk-article"> before its closing tag.

PAGES = {}

PAGES['funding-fee-calculator'] = r'''
<h2>How funding turns into real money over time</h2>
<p>A funding rate looks tiny on the screen, often a few hundredths of a percent, so most people ignore it. The calculator exists because small rates repeat. At a rate of 0.01% every eight hours, a position pays or receives three times a day, which is 0.03% per day, about 0.9% over a 30-day month and roughly 11% over a year if the rate never changed. That last figure is a simple projection, not a prediction, since the rate moves constantly, but it shows why a position held for weeks is a different proposition from one held for hours.</p>
<p>Leverage changes how this feels. Funding is charged on the whole position value, not on the margin you posted. At 10x leverage, the same 0.03% per day is 0.3% of your margin per day, or about 9% of your margin in a month. A trade that needs to move only a couple of percent to be worthwhile can find a quarter of its expected profit consumed by funding if the move takes a few weeks to arrive.</p>
<h2>Which side pays, and why that can work in your favour</h2>
<p>When the rate is positive, longs pay shorts. When it is negative, shorts pay longs. This means the same rate that costs one trader money earns it for another. If you are on the side that receives funding, the payments partly offset fees and can make a patient position cheaper to hold. Some traders deliberately hold positions on the receiving side for this reason, although doing so only makes sense if the trade itself is sound, since a price move against you will outweigh a small payment.</p>
<h2>Using the result before you open a position</h2>
<ol>
<li>Enter your planned position value and the current funding rate shown on your exchange.</li>
<li>Note the interval. Some contracts settle every eight hours, others every four or one, and the number of payments per day changes the result.</li>
<li>Multiply the daily cost by the number of days you realistically expect to hold. Use a pessimistic estimate, because trades often last longer than planned.</li>
<li>Compare the total with your expected profit and with trading fees. If funding takes a large share of the target, either shorten the plan or reconsider the trade.</li>
</ol>
<h2>Limits of the estimate</h2>
<p>The calculator assumes the rate stays constant. In practice it can turn from positive to negative within a day, especially around sharp price moves. Treat the output as a budget for a typical case. For the underlying mechanics, including how the rate is calculated and when payments occur, read <a href="funding-rate-explained">funding rates explained</a>, and see <a href="spot-vs-futures">spot versus perpetual futures</a> for how funding fits into the full cost of holding a leveraged position.</p>
'''

PAGES['crypto-profit-calculator'] = r'''
<h2>Long and short positions: the same maths, mirrored</h2>
<p>For a long position you profit when the exit price is above the entry. For a short, you profit when it is below. The formulas are mirror images, which is why the calculator asks for a direction. A short that moves 5% in your favour earns the same dollar amount as a long that moves 5% in its favour, but a short has a different risk profile, because there is no ceiling on how high a price can rise. A coin that falls to zero costs a long its whole stake; a coin that triples costs a short twice its stake, and the position will be liquidated long before that on a leveraged contract.</p>
<h2>Break-even and the cost of getting in and out</h2>
<p>Before any profit, you must recover fees on both sides. At 0.05% per side, that is 0.1% of the position value. On a 10x position that equals 1% of your margin, which means the price must move at least 0.1% in your favour for you to merely break even. On low-priced, low-liquidity coins slippage can be several times larger than the fee, so the true break-even is further away than the calculator shows. Treat the fee input as a minimum.</p>
<h2>Why a loss needs a bigger gain to recover</h2>
<p>Percentages are not symmetrical. A 10% loss needs an 11.1% gain to get back to the start. A 25% loss needs 33.3%. A 50% loss needs 100%. On a leveraged position this becomes severe: at 10x leverage, a 5% adverse price move is a 50% loss of margin, and recovering that takes a doubling of what is left. This is the practical argument for sizing positions so that a normal losing trade costs a small share of the account. See <a href="position-sizing-and-the-one-percent-rule">position sizing and the 1% rule</a>.</p>
<h2>Common input mistakes</h2>
<ul>
<li>Entering the margin when the field asks for the position value, or the reverse. The result will be off by the leverage factor.</li>
<li>Using the signal price instead of the price you actually filled at. Use your fill prices from the order history.</li>
<li>Leaving out the fee on the closing side, which is charged on a larger notional value if the trade is profitable.</li>
<li>Forgetting that <a href="funding-fee-calculator">funding payments</a> are not included.</li>
</ul>
<p>For a spot-only version with several purchases, use the <a href="crypto-average-price-calculator">average price calculator</a>, and see <a href="how-to-calculate-crypto-profit-and-loss">how to calculate crypto profit and loss</a> for a full worked walkthrough.</p>
'''

PAGES['fibonacci-retracement-calculator'] = r'''
<h2>Where the levels come from</h2>
<p>Fibonacci retracement levels are drawn as percentages of a previous price move. The numbers 23.6%, 38.2%, 61.8% and 78.6% come from relationships in the Fibonacci sequence: dividing a number in the sequence by the one that follows it approaches 0.618, dividing by the number two places later approaches 0.382, and so on. The 50% level is not a Fibonacci ratio, but most charting tools include it because traders watch the halfway point of a move.</p>
<h2>A worked example</h2>
<p>Suppose a coin rises from a swing low of $100 to a swing high of $200. The move is $100. A 38.2% retracement is $200 − $38.20 = $161.80. A 50% retracement is $150.00. A 61.8% retracement is $138.20. If price pulls back, traders watch these areas for signs of a reaction, such as a slowdown, a wick or a change in volume.</p>
<p>In a downtrend the process is mirrored. You measure from the high down to the low, and the retracement levels sit above the low, as places where a bounce might stall.</p>
<h2>Why the levels sometimes seem to work</h2>
<p>There is no physical reason for 61.8% to matter more than 60% or 63%. The tool works, to the extent that it does, because many traders use it. When lots of people place orders near the same levels, price can react there. This is a self-fulfilling effect, similar to the one described in <a href="round-number-levels">why round numbers act like support and resistance</a>. It also means the levels are zones, not exact prices, and that they fail often.</p>
<h2>Using retracements sensibly</h2>
<ul>
<li>Choose clear swing points. The levels are only as meaningful as the high and low you pick, and different traders will pick different ones.</li>
<li>Look for confluence. A retracement level that lines up with a previous support area or a round number has more reasons behind it than one in empty space.</li>
<li>Always define the stop. Place it beyond the level where your idea is wrong, and size the trade from it with the <a href="position-size-calculator">position size calculator</a>.</li>
<li>Do not treat a level as a prediction. A shallow retracement can signal strength, a deep one weakness, but price can run through every level in a strong move.</li>
</ul>
<p>Test the tool on past charts before using it with money. Mark the levels on a dozen old moves and count how often price reacted. The honest result is usually mixed, which is a good reason to treat it as one input among several.</p>
'''

PAGES['impermanent-loss-calculator'] = r'''
<h2>The formula behind the number</h2>
<p>For a standard constant-product pool, impermanent loss depends only on how much the relative price of the two tokens has changed. If the price ratio changes by a factor r, the loss compared with simply holding is 2√r ÷ (1 + r) − 1. For a 1.5x move that is about −2.0%. For a 2x move, about −5.7%. For 3x, about −13.4%. For 4x, exactly −20%. The result is the same whether the price goes up or down by the same factor, so a halving of the price (r = 0.5) produces the same −5.7% as a doubling.</p>
<h2>What the calculator does not include</h2>
<p>The figure is the loss from the pool's pricing mechanism alone. It does not include trading fees earned, which offset it, or any extra reward tokens. It also does not include the change in the dollar value of your holdings, which is usually larger than the impermanent loss itself. If both tokens fall by half, you have lost about half your money in dollar terms, and impermanent loss is a small part of that.</p>
<h2>How to decide whether a pool is worth it</h2>
<ol>
<li>Estimate how far the price ratio might move over your holding period. Use a range of cases, not one number.</li>
<li>Read the loss for each case from the calculator.</li>
<li>Estimate the fees you would earn on your deposit over the same time, using recent volume figures and the pool's fee tier. Be conservative, because volume changes.</li>
<li>Compare. If fees clearly exceed the plausible loss across your cases, the pool may be reasonable. If they only exceed it in the optimistic case, it probably is not.</li>
<li>Add network fees for depositing and withdrawing. On a small deposit, they can decide the outcome.</li>
</ol>
<h2>Stable pairs and volatile pairs</h2>
<p>Pairs of tokens that move together, such as two stablecoins, have a small impermanent loss because the ratio barely changes. Pairs that mix a volatile coin with a stablecoin have the largest loss. Remember that stable pairs carry other risks, such as a loss of the peg, which the formula cannot capture.</p>
<p>For an explanation with a full worked example, read <a href="impermanent-loss-explained">impermanent loss explained</a>. If you are comparing liquidity provision with simply holding a coin or staking it, the <a href="crypto-staking-calculator">staking calculator</a> shows the yield side of that comparison.</p>
'''

PAGES['risk-reward-calculator'] = r'''
<h2>What the ratio tells you and what it hides</h2>
<p>The risk-reward ratio compares how much you stand to gain with how much you stand to lose. If you risk $50 to make $150, the ratio is 1:3. On its own it says nothing about the odds of reaching the target. A 1:3 trade that succeeds one time in five loses money, while a 1:1 trade that succeeds 60% of the time makes it. The ratio only becomes meaningful when combined with a win rate, which is why it is paired with expectancy in <a href="risk-reward-ratio-and-win-rate">risk-reward ratio and win rate</a>.</p>
<h2>The break-even win rate</h2>
<p>For any ratio there is a win rate below which you lose money. The formula is 1 ÷ (1 + ratio). At 1:1 you need to win 50% of the time. At 1:2 you need 33.3%. At 1:3 you need 25%. These figures ignore fees, which push them higher. For example, if costs equal 0.1R per trade, a 1:2 trade needs roughly 36% instead of 33%. Before taking a trade, ask whether a win rate above the break-even is realistic for your method, based on your own records, not hope.</p>
<h2>Setting realistic targets</h2>
<p>It is easy to type a distant target into the calculator and see an impressive ratio. The target must be placed where there is a reason for price to go, such as a prior high or a clear resistance level, and the path must not run through obstacles. A 4:1 ratio that depends on price passing two strong resistance levels is more fragile than a 2:1 ratio with a clear route.</p>
<h2>Using the tool step by step</h2>
<ol>
<li>Enter your entry price.</li>
<li>Enter the stop price where the idea is clearly wrong.</li>
<li>Enter the target based on the chart, not on the ratio you hope to see.</li>
<li>Read the ratio and the break-even win rate. Then decide whether your method plausibly beats that rate.</li>
<li>Pass the stop distance to the <a href="position-size-calculator">position size calculator</a> to set the trade size.</li>
</ol>
<p>If the ratio is below about 1:1.5 after allowing for costs, consider skipping the trade. The ability to say no to a trade that does not pay enough is a bigger edge than most entry techniques.</p>
'''

PAGES['altcoin-profit-calculator'] = r'''
<h2>Why a low coin price is not a bargain</h2>
<p>A coin priced at $0.0005 is not cheaper in any meaningful way than one priced at $500. The price per unit depends on how many units exist. What matters is the market capitalisation, which is the price multiplied by the circulating supply. A coin with a supply of 100 billion units trading at $0.0001 has a market cap of $10 million. For it to reach $1 per unit, the market cap would have to rise to $100 billion, which is larger than almost every cryptocurrency that exists. The calculator will happily show the profit from a coin reaching $1, but the question is whether that is plausible, and checking the market cap is how you find out.</p>
<h2>Thin markets and the real cost of trading altcoins</h2>
<p>Smaller coins often have wide spreads and little depth in the order book. A market order of a few thousand dollars can move the price noticeably, so the price you pay is higher than the price on the screen, and the price you receive when selling is lower. Both slippage costs reduce the profit the calculator displays. The sensible approach is to add an estimate for slippage to the fee input, or to compare the planned order size with the visible depth, as described in <a href="how-to-read-an-order-book">how to read an order book</a>.</p>
<h2>Risk factors specific to smaller coins</h2>
<ul>
<li><strong>Concentrated holdings.</strong> If a few wallets hold most of the supply, a single seller can crash the price.</li>
<li><strong>Delistings.</strong> An exchange can remove a coin, leaving you with a position that is hard to sell.</li>
<li><strong>Unlock schedules.</strong> Tokens held by the team or early investors may be released on a schedule, adding supply to the market.</li>
<li><strong>Manipulation.</strong> Pump-and-dump groups target small coins because little money can move them.</li>
</ul>
<h2>A pre-trade routine</h2>
<ol>
<li>Check market cap, daily volume and the share of supply that is circulating.</li>
<li>Estimate slippage for your order size from the book.</li>
<li>Use the calculator to find the break-even price after fees and slippage.</li>
<li>Calculate the loss at your stop and size the trade so that loss is a small share of your account.</li>
</ol>
<p>The positions that go wrong are rarely those where the maths was done and found poor. They are the ones where it was never done at all. See also the <a href="crypto-profit-calculator">futures profit calculator</a> if you trade these coins with leverage.</p>
'''

PAGES['crypto-roi-calculator'] = r'''
<h2>ROI over different time spans</h2>
<p>A return of 50% means very different things over one month and over five years. Return on investment, by itself, ignores time, so comparing investments held for different periods requires an annualised figure. The conversion is (1 + total return) raised to the power of 1 ÷ years, minus 1. A 50% gain over two years is about 22.5% per year, because 1.5 to the power of 0.5 is about 1.2247. The same 50% over six months is about 125% per year when annualised, but that figure should be treated cautiously, since it assumes the same pace could be repeated.</p>
<h2>Losses and recovery</h2>
<p>ROI is not symmetrical. A fall of 50% needs a gain of 100% to get back to the starting point, and a fall of 80% needs a gain of 400%. This asymmetry is why ROI figures after big drawdowns look so different in each direction. When you review your results, look at both the percentage and the dollar amounts, because a 400% gain on a tiny position is worth less than a 10% gain on a large one.</p>
<h2>What to include in the cost basis</h2>
<p>An accurate ROI uses the full amount you paid, not just the price of the coins. Include trading fees, network fees for moving funds, and any withdrawal or deposit charges. If you bought several times, use the weighted average price from the <a href="crypto-average-price-calculator">average price calculator</a>. If you earned rewards, such as from staking, decide whether to count them in the return, and be consistent. For leveraged positions, the base should be the margin you put up, which is a different measure called return on equity.</p>
<h2>ROI is not the whole picture</h2>
<p>Two investments can show the same ROI with very different risk. One may have risen steadily, and the other may have fallen 60% along the way before recovering. The final figure hides the experience of holding each. Looking at the largest drop from peak to trough, known as maximum drawdown, gives a more honest view of what you had to endure. Also consider what the money could have earned elsewhere over the same period, since a positive ROI that trails a simple alternative is not necessarily a success.</p>
<p>For regular purchases over time, use the <a href="dca-calculator">DCA calculator</a>, and for a detailed walkthrough of trade results see <a href="how-to-calculate-crypto-profit-and-loss">how to calculate crypto profit and loss</a>.</p>
'''

PAGES['crypto-staking-calculator'] = r'''
<h2>APR, APY and compounding in numbers</h2>
<p>APR is the simple annual rate. APY includes the effect of compounding, which means rewards are added to your stake and then earn rewards themselves. The conversion is APY = (1 + APR ÷ n)^n − 1, where n is the number of compounding periods per year. A 5% APR compounded monthly gives about 5.12% APY, and compounded daily about 5.13%. At low rates the difference is small. At 50% APR compounded daily the APY is about 64.8%, which is why very high advertised yields look so large.</p>
<h2>The dollar problem</h2>
<p>Staking rewards are usually paid in the same token you stake, so the dollar value of your earnings depends on the token's price. If you stake a token that offers 8% a year and the price falls by 30%, your tokens increased in number but the value of your holding fell. The calculator shows the token amounts. The honest comparison is to ask what your position would be worth in dollars under different price scenarios, not only how many tokens you will hold.</p>
<h2>Inflation and who really benefits</h2>
<p>Many networks pay staking rewards by creating new tokens. If total supply grows by 6% a year and you receive a 6% reward, your share of the network has not changed. Stakers keep their proportion, while holders who do not stake are diluted. A high nominal yield on a token with high inflation is therefore not a pure gain; the part that merely offsets dilution does not increase your share. Look for the real yield, meaning the reward rate minus the rate of new supply.</p>
<h2>Lock-ups, fees and risks to add to the estimate</h2>
<ul>
<li><strong>Unbonding time.</strong> Many networks hold your tokens for days or weeks after you unstake.</li>
<li><strong>Validator or platform fees.</strong> A commission of 5% to 10% of rewards reduces your net rate.</li>
<li><strong>Slashing.</strong> On some networks, a validator that misbehaves or goes offline can lose part of the stake delegated to it.</li>
<li><strong>Platform risk.</strong> If you stake through an exchange or a protocol, its failure can mean losing access to your tokens.</li>
</ul>
<p>Use the calculator with a conservative net rate, after fees, and run it with a lower price scenario as well as the current one. For the concepts in more detail, read <a href="staking-apr-vs-apy">crypto staking: APR vs APY</a>.</p>
'''

PAGES['position-size-calculator'] = r'''
<h2>Lot sizes, tick sizes and why your exact result is not tradable</h2>
<p>The calculator returns the exact position size that matches your risk. Exchanges, however, only accept sizes in fixed steps. A contract may require a minimum quantity of 0.001 BTC and increments of 0.001, so a result of 0.0147 BTC has to be rounded to 0.014. Always round down, not up, so that the real risk is at or below your limit. The difference is small on large positions but can matter on small accounts, where the minimum size may be larger than the position you wanted, in which case the trade needs a smaller stop distance or a bigger account, not a larger risk.</p>
<h2>A full example with fees</h2>
<p>Take a $10,000 account risking 1%, so $100. You plan to buy at $50 with a stop at $48.75, a distance of $1.25, or 2.5%. The position size is $100 ÷ $1.25 = 80 units, worth $4,000. If fees are 0.1% per side, the round trip costs about $8, so the loss at the stop is closer to $108. To keep the total within $100, reduce the risk figure to about $92 and the size to roughly 73 units. The difference is minor on a liquid coin and larger where slippage is likely.</p>
<h2>Leverage is a result, not an input</h2>
<p>A position worth $4,000 on a $10,000 account is 0.4x of the account value. You need no leverage to open it. Leverage only enters when the position is larger than the margin you want to commit. The calculator shows the leverage that would be required for a given margin, and that figure is a check on the trade: if the stop distance is so small that you would need 30x leverage to take the position, you will be liquidated close to the stop and the setup deserves a second look. See <a href="liquidation-price-calculator">liquidation price calculator</a>.</p>
<h2>Several positions at once</h2>
<p>Each position is sized on its own, but your total exposure is the sum. If you hold three trades each risking 1%, and they are correlated, a single market move can hit all of them. Set a limit on total open risk, for example 3% to 5%, and size new trades with the remaining allowance. The reasoning behind this is covered in <a href="position-sizing-and-the-one-percent-rule">position sizing and the 1% rule</a>, and the <a href="risk-reward-calculator">risk-reward calculator</a> tells you whether the trade is worth taking at that size.</p>
'''

PAGES['dca-calculator'] = r'''
<h2>Reading the output</h2>
<p>The calculator shows how much you invested, how many coins you accumulated, your average cost, and the current value. The average cost is the most informative figure. Because a fixed amount buys more coins when the price is low, the average cost is lower than the simple average of the prices on your purchase dates. Comparing your average cost with the current price tells you whether the plan is ahead, but a single snapshot can mislead, since the outcome at any date depends heavily on where the price happens to be.</p>
<h2>Testing different schedules</h2>
<p>Try the same total amount over different intervals: weekly, every two weeks and monthly. You will find the results are usually close, and that the main differences come from fees. A small amount bought frequently with a flat fee can lose a large share to costs, while a larger monthly purchase pays proportionally less. Fees are therefore a better guide to the interval than any prediction about prices.</p>
<h2>Back-testing is not forecasting</h2>
<p>Running the calculator on past data shows what would have happened in that particular period. A plan started before a long rise looks excellent, and one started before a long fall looks poor. Neither says what will happen next. The value of the exercise is to see how the method behaves: how deep the temporary losses were, how long it took to recover, and whether you could have stayed with the plan through the worst stretch. If the worst stretch would have made you quit, the amount is too high for your comfort.</p>
<h2>Questions to settle before you start</h2>
<ul>
<li>Is the amount one you could leave untouched for years without needing it?</li>
<li>Are the fees a small percentage of each purchase?</li>
<li>Will you continue buying when the price has fallen, which is when the plan matters most?</li>
<li>Do you know how purchases are treated for tax where you live?</li>
</ul>
<p>For the reasoning behind the method and its weaknesses, read <a href="dollar-cost-averaging-crypto">dollar-cost averaging in crypto</a>, and use the <a href="crypto-average-price-calculator">average price calculator</a> to check your real purchase history.</p>
'''

PAGES['liquidation-price-calculator'] = r'''
<h2>The approximate formula</h2>
<p>For an isolated long position, the liquidation price is roughly the entry price multiplied by (1 − 1 ÷ leverage + maintenance margin rate). With an entry of $100, leverage of 10x and a maintenance margin rate of 0.5%, that gives 100 × (1 − 0.10 + 0.005) = $90.50. For a short, the corresponding price is entry × (1 + 1 ÷ leverage − maintenance margin rate), here $109.50. Exchanges include fees, tiered margin rates and funding in their own calculations, so the actual figure on your exchange may differ somewhat. Treat the calculator as a good estimate and confirm on the order ticket.</p>
<h2>How leverage moves the line</h2>
<p>At 2x leverage the long liquidation price is about half the entry price. At 5x it is about 80% of it, at 10x about 90%, at 20x about 95%, and at 50x about 98%. The higher the leverage, the less room the trade has to move against you, and at 50x an ordinary hourly wick can end it. The calculator makes this concrete by showing the percentage distance, which you can compare with how far the coin typically moves in a day.</p>
<h2>Why your stop must come before the liquidation price</h2>
<p>If the liquidation price lies between your entry and your stop, the stop is useless, because the exchange will close the position first. A stop only protects you if it triggers earlier. A well-formed trade therefore places the stop at the level where the idea is wrong, checks that the liquidation price is comfortably beyond it, and chooses the leverage and margin to make that true. If it cannot be made true, the position is too big or the leverage too high.</p>
<h2>Isolated and cross margin</h2>
<p>In isolated mode, the liquidation price depends only on the margin assigned to the position. In cross mode, the whole balance supports it, so the liquidation price is further away but the loss can reach the entire account. The calculator is most accurate for isolated positions. See <a href="spot-vs-futures">spot versus perpetual futures</a> for a comparison of the two modes.</p>
<p>After checking liquidation, size the trade from your stop with the <a href="position-size-calculator">position size calculator</a>, and estimate holding costs with the <a href="funding-fee-calculator">funding fee calculator</a>. You can see how forced closures cluster in the market in <a href="open-interest-explained">open interest explained</a>.</p>
'''