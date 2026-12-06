#!/usr/bin/env python3
"""Content for the paid, account-gated Trading Course Pro.

  python3 scripts/course_pro_content.py        # writes supabase/course-pro-seed.sql

The lesson bodies live in the database (table course_lesson_content), protected by row level
security, so locked lessons are NOT in the static site. Re-running the seed is safe (upsert).
All numbers in tables and examples are computed here. Education only: no signals, no predictions.
"""
import json
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from course_pro_diagrams import FIGS  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'supabase' / 'course-pro-seed.sql'


# ------------------------------------------------------------------ maths helpers
def be_winrate(r): return 100 / (1 + r)
def expectancy(win, aw, al=1.0, cost=0.0): return win * aw - (1 - win) * al - cost
def streak_left(risk, n): return (1 - risk) ** n


def sim_hit_dd(win, rr, risk, dd=0.30, trades=200, runs=20000, seed=7):
    rnd = random.Random(seed)
    hit = 0
    for _ in range(runs):
        eq = peak = 1.0
        for _ in range(trades):
            eq *= (1 + risk * rr) if rnd.random() < win else (1 - risk)
            peak = max(peak, eq)
            if eq <= peak * (1 - dd):
                hit += 1
                break
    return 100 * hit / runs


# ------------------------------------------------------------------ html helpers
def tbl(head, rows):
    h = ''.join(f'<th scope="col">{x}</th>' for x in head)
    r = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in row) + '</tr>' for row in rows)
    return f'<div class="mk-table-wrap"><table class="mk-table"><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table></div>'


def callout(kind, html):
    return f'<div class="mk-callout mk-callout-{kind}" role="note">{html}</div>'


def key(html): return callout('key-idea', '<strong>Key idea:</strong> ' + html)
def example(html): return callout('example', '<strong>Example:</strong> ' + html)
def definition(title, html): return callout('definition', f'<strong>{title}</strong><br>{html}')
def warn(html): return callout('example', '<strong>Where it fails:</strong> ' + html)
def tryit(html): return f'<div class="cc-try"><strong>Your turn:</strong> {html}</div>'
def widget(name): return f'<div data-widget="{name}"></div>'
def notes(k, label, rows=2): return f'<div data-notes="{k}" data-label="{label}" data-rows="{rows}"></div>'
def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
def ol(items): return '<ol>' + ''.join(f'<li>{i}</li>' for i in items) + '</ol>'


def Q(q, opts, ans, why):
    return {'q': q, 'options': opts, 'answer': ans, 'explain': why}


LESSONS = []


def lesson(slug, group, title, goal, minutes, preview, body, quiz):
    LESSONS.append(dict(slug=slug, group=group, title=title, goal=goal, minutes=minutes, preview=preview, body=body, quiz=quiz))


# ================================================================== 1
w3 = [('Trader A', .45, 1.8), ('Trader B', .65, .5), ('Trader C', .35, 3.0)]
rows = [[n, f'{w*100:.0f}%', f'+{aw:.1f}R', '-1.0R', f'{expectancy(w, aw):+.3f}R', f'{expectancy(w, aw, cost=.10):+.3f}R'] for n, w, aw in w3]
be_rows = [[f'{r}:1', f'{be_winrate(r):.1f}%', f'{100*1.2/(1+r):.1f}%'] for r in (0.5, 1, 1.5, 2, 3)]
lesson('edge-and-expectancy', 'Edge and risk', 'The maths of an edge: R, win rate and expectancy',
       'Measure any strategy as one number, expectancy in R, and see why win rate alone is a trap.', 14, True,
       '<p>Most beginners ask, "what is the best indicator?" A better question is: <em>if I took this exact setup 100 times, what would happen on average?</em> That average is called <strong>expectancy</strong>. If it is below zero after costs, no amount of discipline fixes it. If it is above zero, discipline is what lets it show up in your results.</p>'
       '<h2 id="r">R: measuring in risk, not dollars</h2>'
       '<p><strong>1R is the amount you lose if your stop is hit.</strong> If you risk $10 on a trade, 1R = $10. A trade that makes $25 is +2.5R. A trade stopped out is -1R. Measuring in R lets you compare trades of different sizes, and compare yourself with a version of you with a bigger account.</p>'
       + definition('Expectancy per trade', '(win rate × average win) − (loss rate × average loss), all in R, minus costs per trade (fees and slippage, also in R).')
       + '<h2 id="three-traders">Three traders, one lesson</h2>'
       + tbl(['', 'Win rate', 'Avg win', 'Avg loss', 'Expectancy', 'After 0.10R costs'], rows)
       + '<p>Trader B wins two trades out of three and still loses money, because small wins do not cover big losses. Trader C loses most trades and is the strongest of the three. <strong>Win rate alone tells you almost nothing.</strong> It only means something next to the size of wins and losses.</p>'
       '<h2 id="try">Try it: your own numbers</h2>' + widget('expectancy')
       + '<h2 id="breakeven">Break-even win rate</h2>'
       '<p>If your average win is R times your average loss, the win rate you need just to break even (before costs) is <strong>1 ÷ (1 + R)</strong>. The last column shows the win rate needed to average +0.2R per trade.</p>'
       + tbl(['Reward : risk', 'Break-even win rate', 'Win rate for +0.2R edge'], be_rows)
       + '<p>Use this as a sanity check. A system claiming a 2:1 reward-to-risk <em>and</em> a 70% win rate is claiming something very rare. Be suspicious.</p>'
       '<h2 id="costs">Costs are part of the edge</h2>'
       '<p>Fees, spread and slippage are paid on every trade, win or lose. The tighter your stop is relative to price, the bigger a share of 1R your costs become. If your stop is 0.4% away and round-trip costs are 0.08% of the position, costs are <strong>0.2R</strong> before you start. A strategy with +0.15R expectancy before costs is a loser after them.</p>'
       + key('Expectancy, not win rate, tells you whether a strategy works. Always compute it after costs, in R.')
       + tryit('Write the results of your last 10 trades in R (or invent a plan). Work out win rate, average win, average loss and expectancy with the calculator above. Change one number at a time and see which one matters most.'),
       [Q('A trader wins 40% of trades, with an average win of 2.5R and an average loss of 1R. What is the expectancy before costs?', ['+0.40R', '+1.00R', '-0.10R', '+0.90R'], 0, '0.40 × 2.5 − 0.60 × 1 = 1.00 − 0.60 = +0.40R per trade.'),
        Q('What win rate is needed to break even at a 1.5:1 reward-to-risk (before costs)?', ['33%', '40%', '50%', '60%'], 1, '1 ÷ (1 + 1.5) = 0.40, so 40%.'),
        Q('Why can a 65% win rate still lose money?', ['It cannot, 65% is always profitable', 'Average losses can be larger than average wins', 'Because markets are random', 'Because fees only apply to winners'], 1, 'Small wins and big losses give a negative expectancy, as Trader B shows.'),
        Q('Your stop is 0.4% away and round-trip costs are 0.08% of the position. What are costs in R?', ['0.02R', '0.2R', '0.8R', '2R'], 1, '0.08% ÷ 0.4% = 0.2, so costs are 0.2R on every trade.')])

# ================================================================== 2
acct, risk = 1000, 0.01
size_rows = [[f'{s}%', f'${acct*risk:.0f}', f'${acct*risk/(s/100):,.0f}', f'{acct*risk/(s/100)/acct:.1f}x'] for s in (0.5, 1, 2, 4)]
streak_rows = [[f'{int(r*100)}%'] + [f'{streak_left(r, n)*100:.1f}%' for n in (5, 10, 15)] for r in (0.01, 0.02, 0.05, 0.10)]
rec_rows = [[f'{d}%', f'{100*d/(100-d):.1f}%'] for d in (5, 10, 20, 30, 40, 50, 70)]
sim_rows = [[f'{int(r*100)}%', f'{sim_hit_dd(0.40, 2.0, r):.1f}%'] for r in (0.01, 0.02, 0.05, 0.10)]
lesson('risk-and-position-sizing', 'Edge and risk', 'Risk and position sizing: the numbers that keep you alive',
       'Size every trade from your stop and a fixed risk percentage, and know how many losses in a row you can survive.', 16, True,
       '<p>Position size is the single most important decision you control. You cannot control where price goes. You fully control how much you lose if you are wrong.</p>'
       + definition('The formula you need before every trade', 'Position size = (account × risk %) ÷ stop distance %.<br>Your stop decides the size, not the other way round. Leverage is a <em>result</em> of this calculation, not a setting you choose first.')
       + '<h2 id="try">Try it: size a trade</h2>' + widget('sizing')
       + '<h2 id="example">Worked example: $1,000 account, 1% risk ($10 per trade)</h2>'
       + tbl(['Stop distance', 'Risk', 'Position size', 'Leverage used'], size_rows)
       + '<p>A wide stop forces a small position; a tight stop allows a large one. Beginners get hurt when they pick a leverage first (say 20x) and then place a stop wherever it fits. With a 2% stop and 1% risk you only ever need 0.5x. <strong>Leverage is how you hold the position, not how much you risk.</strong></p>'
       '<h2 id="streaks">How many losses in a row can you survive?</h2>'
       '<p>Losing streaks are normal, even for good strategies. This table shows what share of the account is left after N full losses in a row at a fixed risk per trade.</p>'
       + tbl(['Risk per trade', 'After 5 losses', 'After 10 losses', 'After 15 losses'], streak_rows)
       + '<p>At 1% risk, ten losses in a row leave you with about 90% of your money. At 10% risk the same streak leaves about 35%. Same strategy, completely different outcome.</p>'
       '<h2 id="recovery">The recovery trap</h2><p>Losses are not symmetric. A 50% drawdown needs a 100% gain to recover.</p>'
       + tbl(['Drawdown', 'Gain needed to recover'], rec_rows)
       + '<h2 id="sim">How likely is a deep drawdown? (simulated)</h2>'
       '<p>Take a strategy with a 40% win rate and a 2:1 reward-to-risk, so +0.2R expectancy before costs. We simulated 20,000 runs of 200 trades each (fixed random seed) and counted how often the account fell 30% from a peak at some point.</p>'
       + tbl(['Risk per trade', 'Chance of a 30% drawdown within 200 trades'], sim_rows)
       + '<p>This is a model, not a forecast. Real markets have gaps, slippage and changing conditions. It shows the shape of the problem: even with a positive edge, big risk per trade makes deep drawdowns likely.</p>'
       + callout('key-idea', '<strong>Rules of thumb while you learn:</strong> risk 0.25% to 1% per trade; set a daily loss limit (for example 2R or 3R) and stop for the day when you hit it; never move a stop further away; check that the liquidation price is far beyond your stop. The <a href="position-size-calculator">position size calculator</a> does the arithmetic with more options.')
       + callout('key-idea', '<strong>Only in Pro:</strong> open the <a href="#tool-simulator">Risk simulator</a> to watch 800 possible futures for <em>your</em> win rate and risk, and see how often a deep drawdown happens before you risk real money.')
       + tryit('Write your account size, your risk % and a daily loss limit. Pick a coin and a stop you would really use and compute the size by hand, then check it with the calculator above.'),
       [Q('Account $2,000, risk 1%, stop 2% away. What is the position size?', ['$400', '$1,000', '$2,000', '$4,000'], 1, 'Risk = $20. Size = $20 ÷ 0.02 = $1,000, which is 0.5x leverage on a $2,000 account.'),
        Q('At 5% risk per trade, about how much of the account is left after 10 losses in a row?', ['About 95%', 'About 80%', 'About 60%', 'About 35%'], 2, '0.95^10 ≈ 0.599, so roughly 60% is left.'),
        Q('What gain is needed to recover from a 50% drawdown?', ['50%', '75%', '100%', '150%'], 2, 'Going from 50 back to 100 is a 100% gain. Losses are harder to recover than they look.'),
        Q('Which statement is correct?', ['Pick leverage first, then place the stop', 'The stop decides the size, and leverage is a result', 'Higher leverage always means higher risk per trade', 'Risk per trade does not matter if the win rate is high'], 1, 'Size comes from the stop distance and your fixed risk %. Leverage only describes how the position is held.')])

# ================================================================== 3
lesson('trading-plan', 'Your system', 'Your written trading plan',
       'Write nine decisions down while you are calm, so you can follow them when you are not.', 18, False,
       '<p>A plan is a set of decisions made when you are calm, so you can follow them when you are not. If a rule is not written, it does not exist on a bad day.</p>'
       '<h2 id="rules-testable">Make every rule testable</h2>'
       '<p>"Buy when it looks strong" cannot be tested or followed. "Buy when the 15-minute candle closes above the previous swing high, with the 4-hour trend up, and the stop under the last higher low" can. Each rule should be a yes/no question.</p>'
       + key('If a line of your plan contains the words "maybe", "feel" or "looks", rewrite it until someone else could check it.')
       + '<h2 id="nine">Your nine decisions</h2>'
       '<p>Fill these in below. Your answers are saved to your account automatically. Examples are in grey so you can see the level of detail to aim for.</p>'
       + notes('plan-markets', '1. Markets I trade (and the ones I do not). Example: BTC and ETH perpetuals only; no new coins, no illiquid tokens.')
       + notes('plan-timeframes', '2. Timeframes. Example: bias from the 4-hour chart, entries from the 15-minute chart.')
       + notes('plan-sessions', '3. Sessions and maximum trades per day. Example: two 90-minute sessions, maximum 3 trades a day.')
       + notes('plan-setups', '4. Setups allowed (named playbooks only). You will study three in the next lessons.')
       + notes('plan-entry', '5. Entry trigger, written as a yes/no sentence anyone could check.', 3)
       + notes('plan-stop', '6. Stop rule. Beyond the level that proves the idea wrong, never at a random percentage.')
       + notes('plan-targets', '7. Target rule. Example: first target 1R, final target 2R or the next level.')
       + notes('plan-risk', '8. Risk per trade (%) and daily loss limit (R). Example: 0.5% per trade, daily loss limit 2R.')
       + notes('plan-review', '9. Review schedule. Example: journal every trade, review every Sunday, one decision per month.')
       + '<h2 id="changes">Changing your plan</h2>'
       '<p>Change at most one thing at a time, and only on your weekly review, never mid-session. Write the date and the reason when you change it. If you cannot say why in one sentence, do not change it.</p>'
       + callout('key-idea', '<strong>Only in Pro:</strong> the <a href="#tool-plan">Plan builder</a> turns these answers into a one-page printable plan with your risk in dollars and a live pre-trade checklist.')
       + tryit('Complete all nine boxes. Then read the plan aloud. Anything you cannot say with a straight face is not a rule yet.'),
       [Q('Which entry rule is testable?', ['"Buy when it looks strong"', '"Buy when I feel confident"', '"Buy when the 15-minute candle closes above the last swing high and the 4-hour trend is up"', '"Buy when the news is good"'], 2, 'It is a set of yes/no checks that anyone, including a backtest, could verify.'),
        Q('When is the right time to change a rule in your plan?', ['Mid-session when a trade feels wrong', 'After one losing trade', 'On the weekly review, one change at a time', 'Whenever you have a new idea'], 2, 'Changes made in the heat of a session are emotional. Review days give you data and distance.'),
        Q('Where should your stop sit?', ['At a random 2% from entry', 'Wherever fits your preferred leverage', 'At the level that proves the trade idea wrong', 'As close as possible to the entry'], 2, 'A stop is the point where the idea is invalidated, not a number chosen for comfort.')])


# ================================================================== 4-6 playbooks
def playbook(slug, title, goal, minutes, concept, cond, entry, stop, target, fail, ex, quiz, fig=None):
    ex_entry, ex_stop, ex_tgt, ex_note = ex
    acct_ = 1000; r_ = 0.01
    risk_d = acct_ * r_
    dist = abs(ex_entry - ex_stop)
    size = risk_d / dist
    reward = abs(ex_tgt - ex_entry) * size
    r_mult = abs(ex_tgt - ex_entry) / dist
    fee = ex_entry * size * 0.001
    body = (f'<p>{concept}</p>'
            '<div class="mk-callout mk-callout-key-idea" role="note"><strong>A study framework, not a recommendation.</strong> No playbook works all the time. Your job is to define it precisely, test it (lesson 19) and discover when it fails.</div>'
            '<h2 id="conditions">Conditions: all must be true</h2>' + ul(cond)
            + '<h2 id="rules">Entry, stop and targets</h2>'
            + tbl(['Part', 'Rule'], [['Entry', entry], ['Stop', stop], ['Targets', target]])
            + ('<h2 id="charts">What it looks like on a chart</h2><p>Two charts of made-up prices that match the worked example below: the setup working, and the <em>same</em> setup failing. Both are normal. A playbook is a bet with a known cost, not a promise.</p>' + FIGS[fig][0] + FIGS[fig][1] if fig else '')
            + '<h2 id="where-fails">Where it fails</h2>' + callout('example', '<strong>Know this before you trade it:</strong> ' + fail)
            + '<h2 id="worked">Worked example (made-up numbers)</h2>'
            f'<p>{ex_note} Account $1,000, risk 1% = ${risk_d:.0f}. Entry {ex_entry:g}, stop {ex_stop:g}, first target {ex_tgt:g}. The stop distance is {dist:g}, so size = ${risk_d:.0f} ÷ {dist:g} = <strong>{size:.2f} units</strong> (about ${ex_entry*size:,.0f} of position).</p>'
            + tbl(['Outcome', 'Result', 'In R'], [['Stopped out', f'-${risk_d:.2f}, plus about ${fee:.2f} in costs (0.1% round trip)', '-1.00R, plus costs'], ['Target hit', f'+${reward:.2f}, minus about ${fee:.2f} in costs', f'+{r_mult:.2f}R, minus costs']])
            + f'<p>With a reward-to-risk of {r_mult:.1f}:1, you only need to win about {be_winrate(r_mult):.0f}% of the time to break even before costs. Whether this setup really wins that often is exactly what lesson 19 teaches you to find out.</p>'
            + tryit('Open a chart, scroll back and mark ten examples where <em>every</em> condition was met. For each, write entry, stop and result in R honestly, including the failures. This is the start of a manual backtest.'))
    lesson(slug, 'Your system', title, goal, minutes, False, body, quiz)


playbook('playbook-trend-pullback', 'Playbook 1: Trend pullback', 'Define a trend-pullback setup precisely and know when it breaks down.', 14,
         'In a trend, price moves in waves. The idea is to join the trend after a small pause instead of chasing a spike.',
         ['Higher timeframe: a clear series of higher highs and higher lows (long) or lower highs and lower lows (short).',
          'Price pulls back toward a reference area defined in advance: a prior breakout level, a moving average, or the 50% retracement of the last swing.',
          'The pullback is smaller and calmer than the move before it.'],
         'A candle closes back in the trend direction after touching the area.', 'Beyond the pullback low (long) or high (short).',
         'The prior swing extreme (about 1R to 2R), then the next level.',
         'Trends end. A pullback that keeps going is the start of a reversal. Tight ranges with no trend produce many false signals. Do not trade it right before major news.',
         (100, 97, 106, 'Long in an uptrend after a pullback to a former breakout level.'),
         [Q('What makes a trend-pullback setup valid?', ['Any dip in price', 'A clear higher-timeframe trend, a pre-defined pullback area, and a calm pullback', 'A single green candle', 'A news headline'], 1, 'The playbook needs every condition to be true, defined in advance.'),
          Q('Where does the stop go on a long?', ['A fixed 1% below entry', 'Beyond the pullback low', 'At the previous high', 'Wherever matches your leverage'], 1, 'If price breaks the pullback low, the idea of a pause within the trend is wrong.'),
          Q('What is the main risk of this playbook?', ['It never works', 'The trend can end, and a pullback that continues is a reversal', 'It needs a paid indicator', 'It only works on weekends'], 1, 'Trends end. A pullback that keeps going is the start of a reversal.')], fig='trend')

playbook('playbook-range-reaction', 'Playbook 2: Range reaction', 'Trade the reaction at a range edge, never the touch alone, and know why ranges break.', 14,
         'When price repeats between a clear support and resistance, the edges attract buyers and sellers. You trade the reaction, never the touch alone.',
         ['At least two clear touches on each side over a meaningful time.', 'Price is closer to one edge than to the middle (never trade the middle).', 'Volatility is flat or falling.'],
         'Price wicks beyond the edge and closes back inside the range, or a strong rejection candle forms.', 'Just outside the range, beyond the wick.',
         'The middle of the range for the first target, the opposite edge for the second.',
         'Ranges end in breakouts. After three or more touches a level is weaker, not stronger. If volume rises as price approaches the edge, expect a break and skip it.',
         (100, 98, 104, 'Long at the bottom edge of a range after a wick below support closed back inside.'),
         [Q('Why is the middle of a range a bad place to trade?', ['It has the highest fees', 'It offers no edge: stops are far and rewards are small', 'Exchanges block it', 'It is only for experts'], 1, 'Near the middle you get a poor reward-to-risk and no structural level for your stop.'),
          Q('What do you actually trade in this playbook?', ['The touch of the edge', 'The reaction after the touch', 'The breakout', 'The news'], 1, 'A touch alone is not a signal. A confirmed reaction (wick and close back inside) is.'),
          Q('Rising volume as price approaches the edge usually suggests:', ['A safe entry', 'A likely break, so skip the trade', 'A guaranteed reversal', 'Nothing at all'], 1, 'Pressure building at an edge often precedes a break out of the range.')], fig='range')

playbook('playbook-breakout-retest', 'Playbook 3: Breakout and retest', 'Filter fake breakouts by waiting for a retest, and accept that you will miss some moves.', 14,
         'A break out of a range or level can be real or fake. Waiting for a retest filters some fakes at the cost of missing some moves.',
         ['A clear level that has held for a while.', 'A decisive close beyond the level, ideally on higher than usual volume.', 'Price returns to retest the level and holds it as new support (long) or resistance (short).'],
         'A candle closes in the breakout direction after the retest holds.', 'Back inside the old range, past the retest low or high.',
         'The height of the prior range projected from the breakout, or the next major level.',
         'Many breakouts fail quickly, especially in thin weekend trading. Chasing the first candle is the classic mistake. If there is no retest you miss the trade, and that is fine.',
         (100, 98, 106, 'Long after a close above a level that held for weeks, with a retest that held.'),
         [Q('Why wait for a retest?', ['It guarantees profit', 'It filters some fake breakouts, at the cost of missing some moves', 'It lowers fees', 'It is required by exchanges'], 1, 'A retest that holds is extra evidence. The price is that fast moves without a retest are missed.'),
          Q('There was no retest and price ran away. What does the plan say?', ['Chase it with a market order', 'Skip it: no setup, no trade', 'Double your size next time', 'Move the stop'], 1, 'Missing a move costs nothing. Chasing one can cost a lot.'),
          Q('Where does the stop go on a long breakout-retest?', ['Above the breakout', 'Back inside the old range, past the retest low', 'At the all-time high', 'At break-even immediately'], 1, 'If price falls back inside the range, the breakout idea has failed.')], fig='breakout')

# ================================================================== 7
lesson('pre-session-routine', 'Your system', 'Market context and the pre-session routine',
       'Use a 10-minute routine to decide Green, Amber or Red before you trade.', 12, False,
       '<p>The same setup behaves differently in different conditions. A 10-minute routine before each session keeps you from trading blind.</p>'
       + tbl(['Step', 'Question to answer', 'Where to look'], [
           ['1. Trend', 'What is the 4-hour and daily direction? Up, down or range?', 'Your chart'],
           ['2. Levels', 'What are the nearest major highs, lows and round numbers?', 'Your chart; <a href="round-number-levels">round-number levels</a>'],
           ['3. Volatility', 'Is the current range bigger or smaller than usual?', 'ATR or the recent daily range'],
           ['4. Positioning', 'Is funding extreme? Is open interest rising fast into a level?', 'Funding and open interest in the <a href="app">terminal</a>'],
           ['5. Events', 'Is there scheduled news, a token unlock or an exchange event today?', 'Economic calendar and project announcements'],
           ['6. Yourself', 'Am I rested, calm and not trying to win money back?', 'An honest answer, written down']])
       + '<h2 id="funding-oi">Funding and open interest in plain words</h2>'
       '<p>On perpetual futures, <strong>funding</strong> is a payment between longs and shorts every few hours. Very high positive funding means longs pay a lot to stay in, which often shows crowded positioning. <strong>Open interest</strong> is the number of open contracts. Rising open interest with a rising price means new money is entering; falling open interest during a rally can mean shorts are closing rather than new buying. These are context clues, not signals, and they can stay extreme for a long time. See <a href="funding-rate-explained">funding rates explained</a> and <a href="open-interest-explained">open interest explained</a>.</p>'
       '<h2 id="go-no-go">The go / no-go decision</h2>'
       + ul(['<strong>Green:</strong> trend is clear, levels are mapped, no major event in the next two hours, you feel calm. Trade your plan at normal risk.',
             '<strong>Amber:</strong> something is unclear (choppy market, news soon). Trade half size or only your best setups.',
             '<strong>Red:</strong> you are tired, angry, chasing losses or the market is in a news storm. Do not trade. Staying out is a position.'])
       + key('Most expensive trades are taken on Red days. The routine exists to make "no trade" an easy, normal decision.')
       + tryit('For the next five days complete the routine and write one line: "Green, Amber or Red, and why". At the end of the week check whether your results in R were different on Green and Amber days.')
       + notes('routine-log', 'Your five-day log (day, colour, one-line reason)', 5),
       [Q('You feel angry after yesterday\'s loss and want to win it back. Which colour is the day?', ['Green', 'Amber', 'Red', 'It depends on the chart'], 2, 'Revenge trading is the classic Red-day trap. Your own state is part of the routine.'),
        Q('Very high positive funding most often suggests:', ['Shorts are crowded', 'Longs are crowded and paying to stay in', 'The price must fall tomorrow', 'The exchange is broken'], 1, 'It shows crowded long positioning. It is context, not a prediction.'),
        Q('Major news is due in 90 minutes and the chart is choppy. A sensible choice is:', ['Full size, as usual', 'Double size to catch the move', 'Amber: half size or best setups only, or wait', 'Ignore the news'], 2, 'Uncertainty means reduced risk or no trade.')])

# ================================================================== 8
trades = [2, -1, -1, 1.5, -1, 3, -1, -1, 2, -1]
wins = [t for t in trades if t > 0]; losses = [t for t in trades if t < 0]
cur = longest = 0
for t in trades:
    cur = cur + 1 if t < 0 else 0
    longest = max(longest, cur)
exp_ = sum(trades) / len(trades)
lesson('journal-and-review', 'Discipline and proof', 'The journal and the weekly review',
       'Keep an honest record in R and run a 30-minute weekly review that changes at most one thing.', 14, False,
       '<p>Your memory will lie to you. It remembers big wins and forgets small, repeated mistakes. A journal is the only honest record you will have.</p>'
       '<h2 id="log">What to log on every trade</h2>'
       + ul(['Date, market, direction and setup name (from your plan).', 'Entry, stop, planned target, position size, and planned risk in dollars and in R.',
             'Result in R <strong>after fees</strong>, not in dollars.', 'Did I follow every rule? Yes or No. If No, which one?', 'Mood before and after (one word), and a screenshot of the chart at entry.'])
       + '<h2 id="metrics">The metrics that matter</h2><p>Here is a sample journal of ten trades, in R:</p>'
       + tbl([str(i + 1) for i in range(10)], [[f'{t:+g}R' for t in trades]])
       + tbl(['Metric', 'Value', 'What it tells you'], [
           ['Total', f'{sum(trades):+g}R', 'Net result in risk units'], ['Win rate', f'{100*len(wins)/len(trades):.0f}%', 'Only useful next to the next two lines'],
           ['Average win', f'{sum(wins)/len(wins):+.3f}R', 'Size of winners'], ['Average loss', f'{sum(losses)/len(losses):+.1f}R', 'Size of losers (should be about -1R)'],
           ['Expectancy', f'{exp_:+.2f}R per trade', 'The average result of a typical trade'], ['Longest losing streak', f'{longest}', 'What to expect, and prepare for']])
       + '<p>Ten trades is far too few to trust. It is a sample for learning the arithmetic. You need a hundred or more trades before the numbers say much, which is why lesson 19 uses backtests and paper trading to build the sample faster.</p>'
       '<h2 id="weekly">The weekly review (30 minutes, same time every week)</h2>'
       + ol(['Count trades, total R, expectancy and <strong>rule adherence</strong> (the percentage of trades where every rule was followed).', 'Sort trades by setup. Which one makes money and which one leaks?',
             'Find your single most costly mistake of the week and write one rule to prevent it.', 'Decide: continue unchanged, change <strong>one</strong> thing, or pause. Write the decision down.'])
       + key('Rule adherence is the most important number. If you break your rules on 30% of trades, you are not testing your strategy, you are testing your mood. Fix adherence before you fix the strategy.')
       + callout('key-idea', '<strong>Only in Pro: your Trade journal and Edge Report.</strong> Log each trade in the <a href="#tool-journal">journal tool</a>. It calculates every metric above automatically, draws your equity curve and then does what a spreadsheet cannot: it finds <em>your</em> leaks, such as the setup, mood or rule-break that is costing you R. Not sure what it looks like? The tool has a sample report.')
       + notes('review-template', 'Your first weekly review (trades, total R, adherence, biggest mistake, decision)', 4),
       [Q('In the sample journal, what is the expectancy per trade?', ['+0.10R', '+0.25R', '+0.40R', '+2.50R'], 1, 'Total +2.5R over 10 trades is +0.25R per trade.'),
        Q('Why record results in R rather than dollars?', ['Dollars are not allowed', 'R lets you compare trades of different sizes and accounts', 'R includes taxes', 'It is shorter to write'], 1, 'R normalises for size so patterns are visible.'),
        Q('Your rule adherence is 70%. What should you fix first?', ['The strategy', 'The indicators', 'Following your own rules', 'The timeframe'], 2, 'Until you follow the rules, you cannot tell whether the strategy works.'),
        Q('How many things should you change after a weekly review?', ['As many as needed', 'At most one', 'Everything that lost', 'None, ever'], 1, 'Changing one thing at a time lets you see its effect.')])

# ================================================================== 9
lesson('psychology-rules', 'Discipline and proof', 'Psychology: rules for the bad days',
       'Replace willpower with written if-then rules for the moments you know are coming.', 12, False,
       '<p>Willpower runs out. Rules do not. Build them for the moments you know are coming: after a big loss, after a big win, when you are bored, when you see a coin pumping without you.</p>'
       + tbl(['Situation', 'What it feels like', 'Rule'], [
           ['Loss streak', '"I need to win it back."', 'After 3 losses or the daily limit: stop, close the chart, take a walk. No exceptions.'],
           ['Big win', '"I am good at this, I can size up."', 'Do not change size after wins. Size changes only after a monthly review.'],
           ['FOMO', '"It is going without me."', 'No setup, no trade. Missing a move costs nothing; chasing one can cost a lot.'],
           ['Boredom', '"Nothing is happening, let me try something."', 'Write the trade in the journal first. If it is not in the plan, skip.'],
           ['Stop approaching', '"It will come back, I will move it."', 'Stops move only in the direction of reducing risk.'],
           ['Hope', '"I will hold until I am even."', 'A loss that exceeds -1R is a rule break. Log it and review it.']])
       + '<h2 id="if-then">If-then planning</h2>'
       '<p>Research on habits (often called implementation intentions) finds that specific "if X happens, then I do Y" plans work better than vague intentions. Write yours: <em>"If I hit my daily loss limit, then I close the platform and write three lines in the journal."</em> Keep the list short and visible.</p>'
       + notes('ifthen', 'Your five if-then rules for your own worst habits', 6)
       + '<h2 id="protect">Protect your decisions</h2>'
       + ul(['Make big decisions (risk %, strategy changes) only on review days, never during a session.', 'Use fewer screens and fewer indicators. More information is not more clarity.',
             'Take at least one full day off each week. Sleep is part of risk management.', 'Never trade money you need for rent, food, school fees or family. Only money you can afford to lose entirely.'])
       + key('A rule you can follow when you are angry is worth more than a clever strategy you abandon when you are angry.'),
       [Q('You just won three trades in a row and feel invincible. What does the rule say?', ['Double the size', 'Keep the size; change size only after a monthly review', 'Trade more setups', 'Skip the journal'], 1, 'Streaks of luck are the most dangerous time to take more risk.'),
        Q('Price is moving toward your stop and you want to move it further away. The rule is:', ['Move it, price will come back', 'Stops move only in the direction of reducing risk', 'Remove the stop', 'Add to the position'], 1, 'Moving a stop away turns a planned small loss into an unplanned large one.'),
        Q('Which money is acceptable to trade with?', ['Rent money if the setup is good', 'Money you can afford to lose entirely', 'A loan', 'Family savings'], 1, 'Trading with needed money creates the stress that wrecks decisions.')])

# ================================================================== 10
lesson('test-before-you-trade', 'Discipline and proof', 'Test before you trade',
       'Test an idea honestly, avoid the common backtesting traps, and decide with pre-written criteria.', 16, False,
       '<p>A strategy is a claim. Testing is how you check it. You have three tools, from cheapest to most expensive: a manual backtest, an automated backtest and paper trading.</p>'
       + tbl(['Stage', 'How', 'What it can tell you', 'Limits'], [
           ['Manual backtest', 'Scroll back on the chart, mark each setup that met your rules, log it in R.', 'Whether the rules are clear and roughly how they behave.', 'Hindsight bias. Easy to cheat without meaning to.'],
           ['Automated backtest', 'Run rules over many candles with fees and slippage. The <a href="crypto-backtester">CryptoBolt backtester</a> does this.', 'Expectancy over hundreds of trades, drawdowns, parameter sensitivity.', 'The past is not the future. Overfitting is easy.'],
           ['Paper trading', 'Trade the plan in real time with simulated money in <a href="trade">paper trading</a>.', 'Whether you can follow the plan and execute it.', 'No real emotions or slippage.']])
       + '<h2 id="traps">Seven backtesting traps</h2>'
       + ul(['<strong>Overfitting:</strong> tuning settings until the past looks great. If a tiny change in a setting ruins the result, the edge is probably noise.',
             '<strong>No out-of-sample test:</strong> keep a block of data (for example the last 30%) that you did not tune on, and check it once.',
             '<strong>Ignoring costs:</strong> include fees and slippage, or the result is fiction.', '<strong>Too few trades:</strong> 20 trades prove nothing. Aim for 100 or more.',
             '<strong>Look-ahead bias:</strong> using information (like a candle\'s close) before it would have existed.',
             '<strong>Survivorship bias:</strong> testing only coins that still exist and are popular today.', '<strong>One market regime:</strong> a trend strategy tested only in a bull run is untested.'])
       + '<h2 id="criteria">Pass / fail criteria: decide before you look</h2>'
       '<p>Write the criteria first, so you cannot move the goalposts after seeing the numbers.</p>'
       + tbl(['Criterion', 'Example threshold'], [['Number of trades in the sample', '100 or more'], ['Expectancy after fees and slippage', 'Above +0.10R'],
                                                  ['Out-of-sample result', 'Still positive, and not dramatically worse than in-sample'], ['Worst drawdown', 'Smaller than what you could tolerate in real life'],
                                                  ['Sensitivity', 'Still positive when key settings change by about 20%'], ['Paper trading', '30 days, rule adherence above 90%, no trade over planned risk']])
       + notes('criteria', 'Write YOUR pass / fail criteria now, before you test anything', 4)
       + '<h2 id="live">Going live, carefully</h2>'
       '<p>If the criteria pass, the next step is not full size. Start with the smallest real size you can, at a quarter of your planned risk, for at least a month. The goal of this phase is to check that you behave the same with real money as you do on paper.</p>'
       + callout('key-idea', '<strong>Use your own numbers:</strong> after you have logged 10 or more trades in the <a href="#tool-journal">journal</a>, press "Use my journal numbers" in the <a href="#tool-simulator">Risk simulator</a> to see how your real results could play out over the next 100 trades.')
       + tryit('Run your chosen playbook through the <a href="crypto-backtester">backtester</a> with fees and slippage on. Record the result on the first 70% of the data. Then check the remaining 30% once, and apply your criteria.'),
       [Q('Why keep out-of-sample data?', ['To make the backtest look better', 'To check the idea on data you did not tune on', 'Exchanges require it', 'To reduce fees'], 1, 'An idea that only works on the data it was tuned on is probably overfit.'),
        Q('Which sample size is the minimum sensible target?', ['5 trades', '20 trades', 'About 100 trades or more', 'Exactly 1,000'], 2, 'Small samples are mostly noise. Aim for 100 or more.'),
        Q('When should you write your pass / fail criteria?', ['After you see the results', 'Before you look at the results', 'Never', 'Only if it fails'], 1, 'Writing them first stops you from moving the goalposts.'),
        Q('The criteria pass. What is the right first live step?', ['Full size immediately', 'A quarter of planned risk for at least a month', 'Double size to make up for lost time', 'Stop journaling'], 1, 'The aim is to check that you behave the same with real money.')])

# ================================================================== 11
plan = [('1-2', 'Finish the free course lessons you skipped. Write your account size, risk % and daily loss limit.'), ('3-4', 'Lessons 1 and 2 exercises: compute 5 position sizes by hand and check them with the calculator.'),
        ('5-6', 'Fill in your trading plan (lesson 9). Read it aloud.'), ('7', 'First weekly review, even with no trades. Fix anything vague in the plan.'),
        ('8-10', 'Choose ONE playbook. Mark 10 historical examples on the chart (lessons 11 to 13).'), ('11-12', 'Run the pre-session routine for two days with no trading. Log Green / Amber / Red.'),
        ('13-14', 'Automated backtest of your playbook with fees. Record the result on the first 70% of the data.'), ('15', 'Check the held-out 30% once. Apply your criteria. Weekly review.'),
        ('16-21', 'Paper trade the plan: at most 2 trades a day. Journal every one in R with a screenshot.'), ('22', 'Weekly review: expectancy, rule adherence, biggest mistake. Change at most one rule.'),
        ('23-28', 'Keep paper trading. Practise the daily loss limit and the cooldown rules from lesson 18.'), ('29', 'Count: at least 30 paper trades? Rule adherence above 90%? Expectancy above 0 after fees?'),
        ('30', 'Decision day: continue paper trading, adjust one thing and repeat, or (only if the criteria pass) go live at a quarter of planned risk.')]
lesson('thirty-day-program', 'Discipline and proof', 'The 30-day program',
       'Follow a day-by-day schedule that ends with evidence, not hope.', 10, False,
       '<p>A schedule you can follow without thinking. Each day takes 20 to 60 minutes. Treat it as an experiment: the goal is to finish with <em>evidence</em>, not to make money.</p>'
       + tbl(['Day', 'Task'], [[a, b] for a, b in plan])
       + key('After 30 days you will not be a profitable trader. You will have a written plan, a journal of real data and a clear answer to "does my idea hold up?". Most people skip that answer and find out with real money. You will not have to.')
       + '<h2 id="finish">When you finish</h2><p>Complete this quiz and mark the lesson done. When every lesson is complete, your Certificate of Completion unlocks: add your name and download it as an image or PDF from the Your certificate section. Keep using the toolkit after the course ends: your <a href="#tool-journal">journal</a>, <a href="#tool-simulator">simulator</a> and <a href="#tool-plan">plan builder</a> stay in your account.</p>'
       + '<p>Trading carries a high risk of loss and most people lose money. Nothing in this course is financial advice, a signal or a prediction.</p>',
       [Q('What is the main goal of the 30 days?', ['Make money quickly', 'Finish with evidence about whether your idea holds up', 'Win every trade', 'Find a secret indicator'], 1, 'The program is an experiment that produces evidence.'),
        Q('On decision day the criteria did NOT pass. What is a sensible choice?', ['Go live anyway', 'Adjust one thing and repeat, or continue paper trading', 'Double the risk', 'Delete the journal'], 1, 'Failing the criteria is information. Fix one thing and test again.'),
        Q('What should real money look like if the criteria pass?', ['Full planned size', 'A quarter of planned risk for at least a month', 'Maximum leverage', 'Borrowed funds'], 1, 'Prove that you behave the same with real money before scaling up.')])


# ------------------------------------------------------------------ SQL output
def q(s): return "$cb$" + s + "$cb$"


def _expand():
    """Add the new lessons, extend the originals and put everything in course order (runs at import, so every importer sees the full course)."""
    import types
    from course_pro_more import finalize
    H = types.SimpleNamespace(tbl=tbl, key=key, example=example, definition=definition, warn=warn, tryit=tryit, widget=widget, notes=notes,
                              ul=ul, ol=ol, callout=callout, Q=Q, be_winrate=be_winrate, expectancy=expectancy, sim_hit_dd=sim_hit_dd)
    LESSONS[:] = finalize(LESSONS, H)


_expand()


def main():
    out = ['-- Trading Course Pro: lesson seed. Generated by scripts/course_pro_content.py. Safe to re-run (upsert).',
           '-- Run supabase/course-pro.sql first.', 'begin;']
    for i, L in enumerate(LESSONS, 1):
        out.append(f"insert into public.course_lessons (id, course, position, group_name, title, goal, minutes, is_preview) values ({q(L['slug'])}, 'pro', {i}, {q(L['group'])}, {q(L['title'])}, {q(L['goal'])}, {L['minutes']}, {'true' if L['preview'] else 'false'}) "
                   "on conflict (id) do update set position=excluded.position, group_name=excluded.group_name, title=excluded.title, goal=excluded.goal, minutes=excluded.minutes, is_preview=excluded.is_preview;")
        out.append(f"insert into public.course_lesson_content (id, body_html, quiz) values ({q(L['slug'])}, {q(L['body'])}, {q(json.dumps(L['quiz'], ensure_ascii=False))}::jsonb) "
                   "on conflict (id) do update set body_html=excluded.body_html, quiz=excluded.quiz;")
    out.append('commit;')
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text('\n'.join(out) + '\n', encoding='utf-8')
    words = sum(len(L['body'].split()) for L in LESSONS)
    print(f'wrote {OUT} ({len(LESSONS)} lessons, ~{words} words of HTML, {OUT.stat().st_size//1024} KB)')


if __name__ == '__main__':
    main()