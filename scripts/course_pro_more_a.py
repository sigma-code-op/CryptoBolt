"""Trading Course Pro, new lessons, part A (edge and risk, crypto market mechanics).

Every number in a table or example is computed here. Education only: no signals, no predictions.
"""
import math


def p_run(n, p_loss, k):
    """Probability of at least one run of k or more losses in n independent trades."""
    state = [0.0] * k          # state[i] = probability the current losing run has length i (never reached k)
    state[0] = 1.0
    hit = 0.0
    for _ in range(n):
        nxt = [0.0] * k
        for i, pr in enumerate(state):
            if not pr:
                continue
            nxt[0] += pr * (1 - p_loss)
            if i + 1 == k:
                hit += pr * p_loss
            else:
                nxt[i + 1] += pr * p_loss
        state = nxt
    return hit


def build(H, lesson):
    tbl, key, example, definition, warn, tryit, widget, notes, ul, ol, callout, Q = (
        H.tbl, H.key, H.example, H.definition, H.warn, H.tryit, H.widget, H.notes, H.ul, H.ol, H.callout, H.Q)

    def recap(items):
        return callout('definition', '<strong>Lesson recap</strong>' + ul(items))

    # ============================================================ drawdown and ruin
    rec_rows = [[f'-{d}%', f'+{100 * (1 / (1 - d / 100) - 1):.0f}%', f'{(1 - d / 100) * 1000:,.0f}'] for d in (5, 10, 20, 30, 40, 50, 60, 70, 80, 90)]
    streak_rows = []
    for wr in (60, 50, 40, 30):
        streak_rows.append([f'{wr}%'] + [f'{100 * p_run(100, 1 - wr / 100, k):.0f}%' for k in (4, 6, 8, 10)])
    dd_rows = []
    for risk in (0.5, 1, 2, 5, 10):
        def pct(v):
            return '<1%' if v < 0.5 else f'{v:.0f}%'
        dd_rows.append([f'{risk:g}%', pct(H.sim_hit_dd(.45, 2.0, risk / 100, .30, 200, 4000, 11)), pct(H.sim_hit_dd(.45, 2.0, risk / 100, .50, 200, 4000, 11))])
    lesson('drawdown-and-ruin', 'Edge and risk', 'Drawdowns, losing streaks and the maths of ruin',
           'Know how deep and how long the bad patch will be before it happens, and size so you survive it.', 16, False,
           '<p>Every trader with a real edge still has long bad patches. Nobody tells beginners that the <em>normal</em> experience of a profitable system includes weeks where nothing works. '
           'A drawdown is the fall from your highest account value to a later low. This lesson puts numbers on it so a bad patch is something you planned for, not a surprise that makes you break your rules.</p>'
           '<h2 id="recovery">Losses are harder to recover than they look</h2>'
           '<p>A 50% loss does not need a 50% gain to repair. It needs 100%. The deeper the hole, the more the maths turns against you.</p>'
           + tbl(['Drawdown', 'Gain needed to get back to even', 'What is left of a $1,000 account'], rec_rows)
           + '<p>This is why professionals care more about <strong>not losing</strong> than about winning big. Between -10% and -20% a recovery is realistic. Beyond -40% most accounts never come back, because the trader changes behaviour to chase the loss, which creates the next one.</p>'
           '<h2 id="streaks">Losing streaks are normal, not a sign that something is broken</h2>'
           '<p>If trades were independent coin flips with your win rate, how likely is a run of consecutive losses somewhere in your next 100 trades? The table is exact, not simulated.</p>'
           + tbl(['Your win rate', '4 losses in a row', '6 in a row', '8 in a row', '10 in a row'], streak_rows)
           + '<p>Read the 40% row: a trader who wins 4 trades in 10 should <em>expect</em> a run of 6 losses at some point in 100 trades. If you have not planned for that run, you will take it personally, and that is when rules get broken.</p>'
           '<h2 id="try-streak">Try it: streaks for your own win rate</h2>' + widget('streak')
           + '<h2 id="size-vs-dd">Your risk setting decides how deep the hole gets</h2>'
           '<p>Take the same strategy every time: it wins 45% of trades, wins pay +2R, losses cost -1R. Its expectancy is a healthy +0.35R per trade. Only the risk per trade changes. The table shows how often a 200-trade run drops the account by 30% or by 50% at some point (4,000 simulated 200-trade runs per row with a fixed random seed, made-up strategy).</p>'
           + tbl(['Risk per trade', 'Chance of a 30% drawdown', 'Chance of a 50% drawdown'], dd_rows)
           + '<p>Same edge, completely different survival odds. A good strategy risked too hard looks exactly like a bad strategy: it blows up. This is the single most useful fact in the course.</p>'
           + key('You do not control your win rate, but you fully control your risk per trade. Choose it so that the worst drawdown you can reasonably expect is one you can live with and follow your rules through.')
           + '<h2 id="rules">Three drawdown rules to put in your plan</h2>'
           + ol(['<strong>Daily loss limit.</strong> Example: stop for the day after -2R. A bad day cannot become a bad month.',
                 '<strong>Weekly loss limit.</strong> Example: -5R. Hit it and you review instead of trade until Monday.',
                 '<strong>Account circuit-breaker.</strong> Example: at -10% from the peak, cut risk per trade in half; at -20%, go back to paper trading until the journal shows what changed.'])
           + '<p>Write the numbers in your plan now, while you are calm. A circuit-breaker only works if it was decided before the drawdown.</p>'
           '<h2 id="ruin">What "risk of ruin" actually means</h2>'
           '<p>Risk of ruin is the probability that a strategy takes you to a level you cannot continue from (an empty account, or the point where you quit). It depends on three things: your edge, the size of each bet and how many trades you take. The edge you cannot change quickly. The size of each bet, you can. Halving your risk per trade does not halve your risk of ruin: it reduces it by far more, which is why professional risk managers are conservative with position size and relaxed about everything else.</p>'
           + example('Two traders have the same system. Maya risks 1% per trade and Dan risks 5%. After 10 losing trades in a row (which the table above says is possible), Maya is down about 9.6% and keeps trading normally. Dan is down about 40% and now needs a gain of about 67% to get back to even. Same luck, same skill, very different futures.')
           + tryit('Open the <a href="#tool-simulator">Risk simulator</a>, enter a win rate and reward-to-risk you believe, and find the highest risk per trade at which a 30% drawdown stays below 10% likely. That is your <em>ceiling</em>. Your actual setting should sit below it.')
           + notes('dd-limits', 'Write your own limits: daily loss limit (R), weekly loss limit (R), and the drawdown at which you halve your risk.', 3)
           + recap(['A 50% loss needs a 100% gain. Depth of drawdown matters more than the size of the next win.', 'Streaks of 6 to 10 losses are normal for most win rates, so plan for them in advance.', 'Risk per trade, not the strategy, decides how often you hit a deep drawdown.', 'Write a daily limit, a weekly limit and a circuit-breaker into your plan.']),
           [Q('What gain is needed to recover from a 40% drawdown?', ['40%', '55%', '67%', '100%'], 2, 'From 60 back to 100 is a 66.7% gain. Losses compound against you.'),
            Q('A trader wins 40% of trades. Is a run of 6 losses somewhere in 100 trades unusual?', ['Yes, it would mean the system is broken', 'No, it is expected at some point', 'Only with leverage', 'Only on bad days'], 1, 'At a 40% win rate the chance of a 6-loss run within 100 trades is high. It is part of normal variance.'),
            Q('You have a strategy with positive expectancy. What most strongly determines whether you hit a 50% drawdown?', ['The colour of the chart theme', 'Your risk per trade', 'Which exchange you use', 'The time of day'], 1, 'Risk per trade drives drawdown depth far more than anything else you can change.'),
            Q('When should you decide your daily loss limit?', ['After the first big losing day', 'Mid-session when you feel tilted', 'Before you trade, in your written plan', 'Never, discipline is enough'], 2, 'Limits only work if they were decided while you were calm.')])

    # ============================================================ hidden costs
    cost_rows = []
    for stop in (0.5, 1, 2, 4):
        cost_rows.append([f'{stop:g}%'] + [f'{rt / stop:.2f}R' for rt in (0.06, 0.10, 0.16, 0.30)])
    sys_rows = []
    for stop in (0.5, 1, 2, 4):
        net = 0.25 - 0.16 / stop
        sys_rows.append([f'{stop:g}%', '+0.25R', f'-{0.16 / stop:.2f}R', f'{net:+.2f}R', 'Works' if net > 0.05 else ('Marginal' if net > 0 else 'Loses money')])
    fund_rows = []
    for fr in (0.01, 0.03, 0.10):
        per_day = fr * 3
        fund_rows.append([f'{fr:g}%', f'{per_day:.2f}%', f'{per_day * 30:.1f}%', f'{per_day * 30 * 5:.1f}%'])
    lesson('hidden-costs', 'Edge and risk', 'Fees, slippage and funding: the costs that quietly decide results',
           'Measure the full cost of a trade in R and see which setups the costs make impossible.', 15, False,
           '<p>Most beginners compare strategies by their gross results. Professionals compare them <em>after costs</em>, because costs are the one guaranteed part of every trade. On a crypto exchange there are three: <strong>fees</strong>, <strong>slippage</strong> and (for perpetual futures) <strong>funding</strong>.</p>'
           '<h2 id="fees">Fees: maker and taker</h2>'
           '<p>A <strong>maker</strong> order adds liquidity to the order book (a limit order that waits). A <strong>taker</strong> order removes it (a market order, or a limit order that fills immediately). Takers usually pay more. Exchanges publish fee tiers, and rates change with your 30-day volume, so check your own account. As an example of the order of magnitude, a round trip (entry and exit) as taker on both sides often lands between 0.08% and 0.15% of the position value on futures and a bit more on spot.</p>'
           '<h2 id="slip">Slippage: the price you did not get</h2>'
           '<p>Slippage is the difference between the price you expected and the price you got. It is small on BTC in calm markets and can be large on small coins or during fast moves. A <strong>stop-market</strong> order can fill well beyond your stop price in a spike, and that loss is bigger than 1R. You cannot remove slippage, so you measure it: write your intended and actual fill in the journal.</p>'
           '<h2 id="r-cost">Costs in R: why tight stops are expensive</h2>'
           '<p>Costs are a percentage of the position. Risk is the stop distance, also a percentage. So the cost of a trade in R is <strong>round-trip cost % ÷ stop distance %</strong>. The closer the stop, the more of each 1R the exchange takes.</p>'
           + tbl(['Stop distance', 'Costs 0.06%', 'Costs 0.10%', 'Costs 0.16%', 'Costs 0.30% (thin coin)'], cost_rows)
           + '<p>Now apply it. Say a setup makes +0.25R per trade before costs and costs 0.16% round trip.</p>'
           + tbl(['Stop distance', 'Gross expectancy', 'Costs', 'Net expectancy', 'Verdict'], sys_rows)
           + '<p>The same idea is profitable with a 2% stop and a loser with a 0.5% stop. Many "scalping edges" disappear for this reason alone.</p>'
           '<h2 id="try-cost">Try it: the full cost of one trade</h2>' + widget('costs')
           + '<h2 id="funding">Funding: the price of holding a perpetual</h2>'
           '<p>Perpetual futures have no expiry, so exchanges use a <strong>funding rate</strong>, paid between longs and shorts every few hours (usually every 8), to keep the contract price near the spot price. When funding is positive, longs pay shorts; when it is negative, shorts pay longs. The rate is charged on the <em>position value</em>, not on your margin, so leverage multiplies it relative to your own money.</p>'
           + tbl(['Funding rate per 8h', 'Cost per day (3 payments)', 'Cost over 30 days', 'Over 30 days at 5x, relative to your margin'], fund_rows)
           + '<p>At the common default of 0.01% per 8 hours the cost looks tiny. But in a hot market funding can be many times higher, and a swing trade held for two weeks at high leverage can pay more in funding than it risks. Always look at the funding rate before you hold overnight, and when you hold with it (you receive it), remember it can change sign.</p>'
           + key('Net expectancy = gross expectancy − fees − slippage − funding, all in R. A setup is only real if it still has positive expectancy after all three.')
           + example('A trade has a 1% stop. Entry and exit as taker cost 0.10% round trip (0.10R). Slippage on the stop averages 0.03% (0.03R). It is held for 2 days at 0.01% per 8h (0.06% in total, 0.06R). Total drag: about 0.19R per trade before you have made a cent. If your edge is +0.20R, you are about break-even.')
           + tryit('Look up your own exchange fee tier (maker and taker) and write down your round-trip cost for a typical trade. Then compute the R cost for the stop distance you usually use. If it is above 0.15R, you are probably stopping too tight or trading the wrong instrument.')
           + notes('cost-numbers', 'Your numbers: round-trip fee %, typical slippage %, typical stop distance %, and the cost in R.', 3)
           + recap(['Cost in R = round-trip cost % ÷ stop distance %.', 'Tight stops make costs a large share of every trade.', 'Funding is charged on position value, so leverage magnifies it against your margin.', 'Judge every setup by net expectancy after all costs.']),
           [Q('A trade has a 0.5% stop and 0.10% round-trip costs. What is the cost in R?', ['0.05R', '0.10R', '0.20R', '0.50R'], 2, '0.10 ÷ 0.5 = 0.2R. Tight stops make costs expensive.'),
            Q('Funding on a perpetual future is charged on:', ['Your margin only', 'The full position value', 'Only on profitable trades', 'Only at expiry'], 1, 'The rate applies to position value, so leverage makes it larger relative to your own money.'),
            Q('A setup has +0.20R expectancy before costs and 0.25R costs per trade. What is true?', ['It is profitable', 'It loses about 0.05R per trade', 'Costs do not matter', 'It needs more leverage'], 1, '0.20 − 0.25 = −0.05R per trade.'),
            Q('Why record intended and actual fill prices?', ['To impress others', 'To measure your real slippage', 'Exchanges require it', 'It reduces fees'], 1, 'You cannot manage slippage you never measure.')])

    # ============================================================ perps, funding, open interest
    fp = [['Up', 'Up', 'New positions are being opened and the move is being pushed by fresh money. Often called a trend with participation.'],
          ['Up', 'Down', 'Shorts are closing (a squeeze or covering). The move may lack fresh buyers and fade when the covering ends.'],
          ['Down', 'Up', 'New shorts are being opened into the fall. Fresh selling pressure, and also fuel for a squeeze if price turns.'],
          ['Down', 'Down', 'Longs are closing or being liquidated. The move can end quickly when the forced selling is done.']]
    lesson('perps-funding-open-interest', 'How crypto markets work', 'Perpetual futures, funding rates and open interest',
           'Understand the instrument most crypto traders actually use, and read funding and open interest as context, not as signals.', 17, False,
           '<p>On spot you own the coin. On a <strong>perpetual future</strong> (a "perp") you hold a contract that tracks the price, with no expiry date and the option of leverage. Most crypto trading volume happens on perps, which is why you need to understand how they behave before you touch one.</p>'
           '<h2 id="perp">How a perpetual works</h2>'
           + ul(['<strong>Long</strong> profits when price rises; <strong>short</strong> profits when price falls. You can short without owning the coin.',
                 '<strong>Margin</strong> is the money you post as collateral. <strong>Leverage</strong> is position value divided by margin.',
                 '<strong>Mark price</strong> (a fair-price estimate based on the index) is used for unrealised profit and for liquidation. <strong>Last price</strong> is the most recent trade. They can differ in a fast market, and the exchange acts on the mark price.',
                 '<strong>Funding</strong> keeps the perp near spot: when the perp trades above spot, longs pay shorts; below spot, shorts pay longs.'])
           + '<h2 id="funding-read">Reading the funding rate</h2>'
           '<p>Funding is a <em>sentiment thermometer</em>. A high positive rate means many traders are long and paying to stay long: the market is crowded on one side. A negative rate means the crowd is short. This does not tell you the direction of the next move. It tells you which side would be hurt by a move against it.</p>'
           + tbl(['Funding', 'What it suggests', 'What it does NOT mean'],
                 [['Near 0.01% per 8h (the usual baseline)', 'Balanced or mildly bullish positioning', 'That price is safe'],
                  ['Much higher than baseline and rising', 'Crowded longs, expensive to hold, vulnerable to a sharp drop', 'That a top is in. Crowded markets can stay crowded for weeks'],
                  ['Negative', 'Crowded shorts, vulnerable to a squeeze', 'That a bottom is in'],
                  ['Flips sign quickly', 'Positioning is changing', 'Anything tradable on its own']])
           + '<h2 id="oi">Open interest: money in the game</h2>'
           '<p><strong>Open interest (OI)</strong> is the total value of open contracts that have not been closed. It is <em>not</em> volume. Volume counts how much traded; OI counts how much is still held. OI rises when new positions are opened and falls when positions are closed or liquidated. Combined with price direction it gives four readings:</p>'
           + tbl(['Price', 'Open interest', 'Reading (a hypothesis to test)'], fp)
           + callout('example', '<strong>Where it fails:</strong> these are descriptions of what is probably happening, not predictions. The same pattern has preceded rallies and crashes. Use funding and OI to decide <em>how much risk</em> to take and <em>where the crowd is exposed</em>, never as a stand-alone entry signal.')
           + '<h2 id="liq-cascade">Why OI matters for risk</h2>'
           '<p>When OI is high and funding is stretched, many leveraged positions sit close to their liquidation prices. A modest move against them forces market-sell orders, which move price further, which liquidates more positions. This is a <strong>liquidation cascade</strong>. It is why crypto candles sometimes drop 5% to 10% in minutes and recover almost as fast. If you are leveraged in that moment, your stop may fill far from where you placed it.</p>'
           + example('A coin has been rising for a week. OI has risen 40% and funding has moved from 0.01% to 0.08% per 8 hours. Holding a long for 3 days (9 payments) now costs about 0.72% in funding, which is 0.72R on a 1% stop, before price has moved at all. A sensible response is not "short it". It is: smaller size, a wider stop with a smaller position, or no new longs until funding cools.')
           + '<h2 id="basis">Spot vs perp: when to use which</h2>'
           + tbl(['', 'Spot', 'Perpetual future'],
                 [['You own the coin', 'Yes', 'No, you hold a contract'], ['Can short easily', 'No', 'Yes'], ['Leverage', 'None (unless margin)', 'Built in'], ['Liquidation risk', 'None', 'Yes'], ['Ongoing cost', 'None', 'Funding'], ['Good for a beginner', 'Learning and long-term holding', 'Only on paper first, then small size']])
           + '<p>If you are still learning, practise perps in the CryptoBolt paper-trading terminal first. Positions, funding and liquidation behave like the real thing, with no money at risk. The <a href="funding-rate-explained">funding rate guide</a> and <a href="open-interest-explained">open interest guide</a> go further.</p>'
           + key('Funding and open interest tell you who is crowded and how much leverage is in the system. Use them to size down and to know where stops may be hunted, not to predict direction.')
           + tryit('Open the CryptoBolt terminal, pick BTC and one smaller coin, and note funding and open interest for each. Write down what the crowd looks like (long-heavy, short-heavy, balanced) and what move would hurt it most.')
           + notes('perp-read', 'Today I see: coin, funding, OI direction, and what I think the crowd is exposed to.', 3)
           + recap(['A perp has no expiry; funding keeps it near spot.', 'Positive funding: longs pay shorts. Negative: shorts pay longs.', 'Open interest is held positions, not volume.', 'Use funding and OI for risk context, never as a stand-alone signal.']),
           [Q('Open interest measures:', ['Total traded volume today', 'Total value of open contracts still held', 'Number of traders online', 'The exchange fee income'], 1, 'OI is positions still open. Volume is how much traded.'),
            Q('Funding is strongly positive. Which statement is correct?', ['Price must fall tomorrow', 'Longs pay shorts, the market is crowded long', 'Shorts pay longs', 'Leverage is capped'], 1, 'Positive funding means longs pay shorts. It signals crowding, not a guaranteed reversal.'),
            Q('Price rises while open interest falls. The most likely reading is:', ['Fresh buyers entering', 'Shorts closing or being squeezed', 'Exchange outage', 'Spot buying only'], 1, 'Rising price with falling OI often means positions are being closed, not new ones opened.'),
            Q('Which is the better use of funding data?', ['As a buy or sell button', 'To decide how much risk to take and where the crowd is exposed', 'To pick leverage', 'To time the exact top'], 1, 'Context, not a signal.')])

    # ============================================================ leverage and liquidation
    mm = 0.005
    liq_rows = [[f'{lev}x', f'{100 * (1 / lev - mm):.1f}%', f'{1000 * (1 - (1 / lev - mm)):.0f}'] for lev in (2, 3, 5, 10, 20, 50, 100)]
    safe_rows = [[f'{s}%', f'{1 / (3 * s / 100 + mm):.0f}x', f'{1 / (2 * s / 100 + mm):.0f}x'] for s in (1, 2, 3, 5, 8)]
    lesson('leverage-and-liquidation', 'How crypto markets work', 'Leverage and liquidation: what actually happens',
           'Calculate your liquidation price before you trade and keep your stop well inside it.', 16, False,
           '<p>Leverage does not change how often you are right. It changes how little you need to be wrong by to lose everything in the position. This lesson is about the line you must never cross: your <strong>liquidation price</strong>.</p>'
           '<h2 id="what">What liquidation is</h2>'
           '<p>When you open a leveraged position, you post <strong>margin</strong>. If the loss on the position eats the margin down to the exchange\'s <strong>maintenance margin</strong>, the exchange force-closes the position, takes the remaining margin and sometimes charges a liquidation fee. You do not get a choice, a warning that waits for you or a second try. That is liquidation.</p>'
           '<h2 id="approx">The approximate distance</h2>'
           '<p>For an isolated long, the liquidation price is roughly <strong>entry × (1 − 1/leverage + maintenance margin rate)</strong>. For a short the signs flip. Exact formulas depend on the exchange, the position size tier, fees and funding, so always read the liquidation price your exchange shows, but this approximation gets the picture right. The table uses a 0.5% maintenance margin and an entry price of 1,000.</p>'
           + tbl(['Leverage', 'Price move against you that liquidates', 'Liquidation price for a long entered at 1,000'], liq_rows)
           + '<p>At 100x, a move of less than 0.5% liquidates you, which is smaller than a normal one-minute candle on many coins. At 10x, a 9.5% fall liquidates you. Even that is an ordinary move in crypto: large coins make it within a few weeks at times, and small coins can do it in a day.</p>'
           '<h2 id="try-liq">Try it: your liquidation price</h2>' + widget('liq')
           + '<h2 id="margin-modes">Isolated vs cross margin</h2>'
           + tbl(['', 'Isolated margin', 'Cross margin'],
                 [['What backs the position', 'Only the margin you assigned to it', 'Your whole futures account balance'], ['Worst case on one trade', 'You lose that position\'s margin', 'One bad position can drain the whole account'], ['Good for', 'Learning, defined risk per trade', 'Advanced hedging with strict rules'], ['Beginner default', 'Yes', 'No']])
           + '<p>Use isolated margin until you have months of journal data. It turns "how much can I lose?" into a number you set in advance.</p>'
           + '<h2 id="rule">The rule: stop first, leverage second</h2>'
           '<p>Your stop is where your idea is proven wrong. Your liquidation price is where the exchange takes over. A stop <em>inside</em> your liquidation distance means you decide when to exit. A liquidation price <em>inside</em> your stop means the exchange decides, and you lose the whole margin instead of 1R. A good rule: <strong>put the liquidation at least 3 times further from entry than your stop</strong>. That gap also covers slippage and the fast wicks that stop orders often fill through.</p>'
           + tbl(['Your stop distance', 'Maximum leverage for liquidation 3× the stop', 'Maximum leverage for 2× the stop (minimum)'], safe_rows)
           + '<p>Notice how the answer comes from the stop, not from a favourite leverage number. A wider stop forces lower leverage. That is the correct direction: you size the position from the stop, and leverage is just the result (lesson 2).</p>'
           '<h2 id="others">Other ways the exchange can act against you</h2>'
           + ul(['<strong>Wicks:</strong> exchanges liquidate on mark price, which smooths out some wicks but not all. Thin coins can still spike through your level.',
                 '<strong>Insurance fund and auto-deleveraging (ADL):</strong> if a liquidated position cannot be closed at a price that keeps the account non-negative, the exchange uses an insurance fund and, in extreme cases, closes profitable opposing positions. You will rarely see this, but it is part of the contract you accept.',
                 '<strong>Adding margin:</strong> topping up a losing isolated position moves the liquidation price but also increases the money at risk in a trade that is already wrong. It is averaging down by another name.',
                 '<strong>Fees and funding:</strong> they slowly eat margin, so liquidation creeps closer on a position held for days.'])
           + key('Liquidation is a failure of position sizing, not bad luck. If you size from the stop and keep liquidation far behind it, you should never be liquidated.')
           + example('Account $1,000, risk 1% ($10). Long at 100, stop at 97 (3% away). Position size = $10 ÷ 3 = 3.33 units = $333 of value, which is only 0.33x your account. Liquidation is irrelevant. Now suppose you instead open a $5,000 position (5x) "to make it worth it" with the same stop: a 3% stop loses $150 (15% of the account). The leverage was chosen first, so the loss is 15 times what the plan allowed.')
           + tryit('Use the calculator above with your usual entry, stop and leverage. Is your liquidation at least 3 times as far as your stop? If not, reduce leverage until it is, and see what that does to the size of your position.')
           + notes('liq-rule', 'My leverage rule, in my own words (for example: isolated margin only, liquidation at least 3x the stop, never above 5x while learning).', 3)
           + recap(['Liquidation is where the exchange force-closes your position; read the exact price on your exchange.', 'Keep your stop well inside the liquidation distance (at least 3x as a working rule).', 'Use isolated margin while learning.', 'Leverage is the result of your stop and risk, never a starting point.']),
           [Q('A long is entered at 100 with 20x isolated leverage and a 0.5% maintenance margin. About where is liquidation?', ['About 80', 'About 95.5', 'About 99', 'About 90'], 1, '1/20 = 5%, minus 0.5% maintenance = 4.5% below entry, so about 95.5.'),
            Q('Your stop is 2% away. Which statement is best?', ['Pick 50x because it is "efficient"', 'Check that liquidation is far beyond the stop and size from the stop', 'Remove the stop', 'Add margin when it falls'], 1, 'The stop should always trigger long before liquidation.'),
            Q('Which margin mode is the better beginner default?', ['Cross, because it is safer', 'Isolated, because loss is limited to assigned margin', 'Neither matters', 'Whichever has the higher leverage'], 1, 'Isolated margin caps the loss on each position at the margin you assigned.'),
            Q('Adding margin to a losing isolated position mostly:', ['Reduces risk', 'Moves liquidation further away but increases the money at risk in a wrong trade', 'Cancels fees', 'Guarantees recovery'], 1, 'It is averaging down on a trade that has already shown it is wrong.')])