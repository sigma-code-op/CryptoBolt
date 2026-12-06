"""Trading Course Pro, new lessons, part B (market mechanics, your system, discipline).

Every number in a table or example is computed here. Education only: no signals, no predictions.
"""


def walk_book(levels, dollars):
    """Market-buy `dollars` of notional against ask levels [(price, units)]. Returns (avg price, filled dollars)."""
    left, units, spent = dollars, 0.0, 0.0
    for price, size in levels:
        take = min(size, left / price)
        units += take
        spent += take * price
        left -= take * price
        if left <= 1e-9:
            break
    return (spent / units if units else 0.0), spent


def build(H, lesson):
    tbl, key, example, definition, warn, tryit, widget, notes, ul, ol, callout, Q = (
        H.tbl, H.key, H.example, H.definition, H.warn, H.tryit, H.widget, H.notes, H.ul, H.ol, H.callout, H.Q)

    def recap(items):
        return callout('definition', '<strong>Lesson recap</strong>' + ul(items))

    # ============================================================ order book and liquidity
    deep = [(100.01, 300), (100.02, 500), (100.04, 800), (100.07, 1200), (100.12, 2000), (100.20, 3500)]
    thin = [(100.15, 150), (100.35, 220), (100.70, 300), (101.20, 500), (102.00, 900), (103.50, 1500)]
    mid = 100.0
    sl_rows = []
    for dollars in (2000, 10000, 50000, 150000):
        row = [f'${dollars:,}']
        for book in (deep, thin):
            avg, spent = walk_book(book, dollars)
            row.append(f'{avg:.3f}' + f' ({100 * (avg - mid) / mid:.2f}% above mid)' if spent >= dollars * 0.999 else 'not enough depth')
        sl_rows.append(row)
    d50, t50, d150, t150 = (walk_book(deep, 50000)[0], walk_book(thin, 50000)[0], walk_book(deep, 150000)[0], walk_book(thin, 150000)[0])
    t20 = walk_book(thin, 20000)[0]
    imp = 100 * (t20 - mid) / mid
    thin_book_rows = [[f'{p:.2f}', f'{u:,}', f'${p * u:,.0f}'] for p, u in thin]
    lesson('order-book-and-liquidity', 'How crypto markets work', 'The order book, liquidity and slippage',
           'Read depth and spread so you know what a market order will really cost before you press the button.', 14, False,
           '<p>The price on the chart is the last trade. The price you get is decided by the <strong>order book</strong>: the list of waiting buy orders (bids) and sell orders (asks). Understanding it explains slippage, wicks, stop hunts and why a small coin is a different animal from Bitcoin.</p>'
           '<h2 id="parts">The parts of the book</h2>'
           + ul(['<strong>Bid:</strong> the highest price a buyer is waiting to pay. <strong>Ask:</strong> the lowest price a seller is waiting to accept.',
                 '<strong>Spread:</strong> the gap between best bid and best ask. A wide spread is an immediate cost for anyone who trades at market.',
                 '<strong>Depth:</strong> how much size sits at each price level. Deep books absorb large orders with little price change; thin books do not.',
                 '<strong>Limit order:</strong> sits in the book at your price (a maker). <strong>Market order:</strong> takes whatever is there, level by level (a taker).'])
           + '<h2 id="walk">What a market order really does</h2>'
           '<p>A market buy does not fill at one price. It eats the asks from the cheapest level upward until your size is filled. Here is the thin coin\'s ask side (made-up numbers, best bid 99.85, so mid price 100.00 and a 0.30% spread):</p>'
           + tbl(['Ask price', 'Units waiting', 'Dollar size at that level'], thin_book_rows)
           + '<p>Now compare a market buy of different sizes in a deep book (a large coin: 0.02% spread, thousands of units per level) and this thin one:</p>'
           + tbl(['Market buy size', 'Deep book: average fill', 'Thin book: average fill'], sl_rows)
           + f'<p>The deep book barely moves, even for a large order: a $150,000 buy costs about {100 * (d150 - mid) / mid:.2f}% above mid price. In the thin book the same order costs about {100 * (t150 - mid) / mid:.2f}%, and a $50,000 order about {100 * (t50 - mid) / mid:.2f}% (against {100 * (d50 - mid) / mid:.2f}% in the deep book). A stop order of that size on the way out pays it again, usually in a worse market. This is why the cost of a strategy depends on the coin, not only on the exchange fee.</p>'
           + key('Your real cost on any trade is fee + half the spread + the price impact of your size. Check depth before you size up, especially on small coins and at the exits.')
           + '<h2 id="stops">Why stops get filled badly</h2>'
           '<p>A <strong>stop-market</strong> order becomes a market order once triggered. In a fast move the book thins out, so the fill can be far worse than the stop price. A <strong>stop-limit</strong> order avoids the bad fill but can fail to fill at all if price gaps through, leaving you in a losing trade with no stop. Neither is "better": know which risk you are choosing and size for it. On volatile small coins, assume your stop may fill 0.3 to 1.0R worse than planned and size accordingly.</p>'
           '<h2 id="read">Reading the book without fooling yourself</h2>'
           + ul(['<strong>Large resting orders ("walls")</strong> can be pulled in a second. Do not assume support or resistance because of a wall.',
                 '<strong>Imbalance</strong> (far more bids than asks) is a snapshot, not a forecast.',
                 '<strong>Liquidity moves with time.</strong> Weekends, Asian night hours for a US-led coin, and the minutes around big news are thinner than the middle of a normal day.',
                 '<strong>Spoofing</strong> (fake orders placed to be cancelled) exists. Treat the book as context.'])
           + example(f'You plan a $20,000 position in the thin coin above. A market buy fills at an average of {t20:.2f}, which is {imp:.2f}% above mid price. Exiting costs about the same again, so the round trip is about {2 * imp:.2f}% before fees. With a 2% stop that is already {2 * imp / 2:.2f}R, and a stop-market exit in a fast move will be worse. A better plan is a smaller position, a limit order, or a more liquid coin.')
           + tryit('Pick two coins you might trade. In the CryptoBolt terminal look at the order book and note the spread and how much sits within 0.5% of the price on each side. Which one would you trust with your typical position size?')
           + notes('book-notes', 'Coin A: spread and depth. Coin B: spread and depth. Largest position I am comfortable entering and exiting.', 3)
           + '<p>For a longer walkthrough of reading the book, see <a href="how-to-read-an-order-book">How to read an order book</a>.</p>'
           + recap(['A market order walks the book and fills at several prices.', 'Spread and depth are real costs, especially on small coins.', 'Stops can fill worse than planned in fast moves; size for it.', 'Order book walls and imbalances are context, not signals.']),
           [Q('A market buy order is larger than the size at the best ask. What happens?', ['It fails', 'It fills across several price levels', 'It waits for the price', 'The exchange refunds the fee'], 1, 'It consumes the book level by level, so the average fill is worse than the best ask.'),
            Q('Which coin is more likely to give you heavy slippage on a stop?', ['A deep, liquid coin', 'A thin coin during a fast move', 'A stablecoin pair', 'None, stops always fill at the stop price'], 1, 'Thin books and fast moves are the worst combination.'),
            Q('A large wall of buy orders sits just below price. What is the sensible attitude?', ['It guarantees support', 'It can be pulled instantly, so treat it as context', 'It means the price will rise', 'It proves manipulation'], 1, 'Resting orders can disappear in a second.'),
            Q('Your real cost of a market-order trade is best described as:', ['The exchange fee only', 'Fee plus half the spread plus the price impact of your size', 'The spread only', 'Zero if the coin is popular'], 1, 'All three parts are paid.')])

    # ============================================================ market structure and volatility
    candles = [(101.2, 99.4, 100.8), (102.0, 100.5, 101.4), (101.9, 99.8, 100.1), (100.9, 99.2, 99.6),
               (101.5, 99.5, 101.2), (103.0, 101.0, 102.6), (103.4, 101.7, 102.0), (102.9, 100.8, 101.1)]
    prev, trs, atr_rows = 100.0, [], []
    for i, (h, l, c) in enumerate(candles, 1):
        tr = max(h - l, abs(h - prev), abs(l - prev))
        trs.append(tr)
        atr_rows.append([str(i), f'{h:.1f}', f'{l:.1f}', f'{c:.1f}', f'{tr:.2f}'])
        prev = c
    atr = sum(trs) / len(trs)
    entry = 101.1
    stop_d = 1.5 * atr
    size = 10 / stop_d
    vol_rows = []
    for a in (1, 2, 4, 8):
        sd = 1.5 * a
        vol_rows.append([f'{a}%', f'{sd:.1f}%', f'${10 / (sd / 100):,.0f}', f'{10 / (sd / 100) / 1000:.2f}x'])
    lesson('market-structure-and-volatility', 'How crypto markets work', 'Market structure and volatility: trend, range and ATR',
           'Label what the market is doing in plain terms, and size your stop and position from real volatility.', 17, False,
           '<p>Before you can use any playbook you need to know what kind of market you are in. A pullback setup is a good idea in a trend and a bad one in a range. This lesson gives you three tools: <strong>structure</strong> (what is price doing?), <strong>volatility</strong> (how far does it normally move?) and <strong>volume</strong> (is anyone participating?).</p>'
           '<h2 id="swings">Swing highs, swing lows and structure</h2>'
           '<p>A <strong>swing high</strong> is a candle high with lower highs on both sides. A <strong>swing low</strong> is the mirror image. The sequence of swings is the structure:</p>'
           + tbl(['State', 'How to recognise it', 'What it means for you'],
                 [['Uptrend', 'Higher highs and higher lows', 'Look for pullbacks to buy; avoid shorting every bounce'],
                  ['Downtrend', 'Lower highs and lower lows', 'Look for rallies to short, or stay out if you only trade spot'],
                  ['Range', 'Price bounces between a clear top and bottom, no progress', 'Trade the edges only, with small size, and expect eventual breakouts'],
                  ['Transition', 'The last swing is broken (a "break of structure") but a new pattern has not formed', 'Smaller size or no trade until the new structure is clear']])
           + '<p>A trend is not a prediction, it is a description of what has happened. It stays valid until a swing low (in an uptrend) is broken. That level is also where most trend traders put their stop, which is why it matters: it is where the idea is proven wrong.</p>'
           '<h2 id="mtf">Top-down: use more than one timeframe</h2>'
           '<p>Start on a higher timeframe (4-hour or daily) to decide the bias: trend up, trend down or range. Then drop to a lower timeframe (15-minute or 1-hour) to find the entry that fits the bias. Trades against the higher-timeframe trend can work, but they need a larger edge, tighter risk and honest testing.</p>'
           '<h2 id="atr">Volatility: how far does price normally move?</h2>'
           '<p><strong>True range</strong> of a candle is the largest of: high minus low, high minus the previous close, previous close minus low. The <strong>Average True Range (ATR)</strong> is the average of true range over N candles. It tells you what is <em>normal</em> movement, so you can place a stop outside the noise. Here are 8 made-up candles (previous close 100.0):</p>'
           + tbl(['Candle', 'High', 'Low', 'Close', 'True range'], atr_rows)
           + f'<p>The average of those true ranges is <strong>{atr:.2f}</strong>, so on this chart a typical candle spans about {atr:.1f} points ({100 * atr / entry:.1f}% of price). A common approach is a stop 1.5 times ATR from entry, which lets normal noise pass without ending the trade. With entry {entry}, the stop is {entry - stop_d:.2f} (a distance of {stop_d:.2f}). To risk $10 on that stop, size = $10 ÷ {stop_d:.2f} = {size:.2f} units.</p>'
           '<p>The important lesson is what ATR does to position size. With the same dollar risk, a calmer market lets you hold more; a wilder one forces you to hold less:</p>'
           + tbl(['ATR as % of price', 'Stop at 1.5× ATR', 'Position value for $10 risk', 'Leverage on a $1,000 account'], vol_rows)
           + key('Do not use the same stop distance in every market. Measure volatility, set the stop outside normal noise, and let position size absorb the difference. Volatility changes, so recalculate for each trade.')
           + '<h2 id="vol-regime">Volatility comes in waves</h2>'
           '<p>Quiet periods tend to be followed by large moves, and large moves tend to be followed by more large moves (volatility clusters). That does not tell you the direction. It tells you to expect your stop distance and costs to change, and to treat a long, tight range as a reason to be careful, not confident.</p>'
           '<h2 id="volume">Volume: participation, not prophecy</h2>'
           + ul(['A breakout on rising volume has more participation than one on thin volume, which is why breakout playbooks ask for it.',
                 'A move on falling volume is easier to reverse.',
                 'Volume spikes mark places where many traders changed positions. They are worth noting as levels, not guaranteeing anything.'])
           + warn('Structure labels are made after the fact and different traders draw them differently. Two people can look at the same chart and see an uptrend and a range. That is why you write your definition down in the plan (for example, "uptrend = two higher highs and two higher lows on the 4-hour chart") and test it.')
           + tryit('Take a chart of a coin you follow on the 4-hour timeframe. Mark the last five swing highs and lows, label the state (up, down, range, transition) and calculate the ATR over 14 candles on the chart. Write the stop distance at 1.5× ATR and the position size for a 1% risk on your account.')
           + notes('structure-def', 'My written definition of an uptrend, a downtrend and a range, and the volatility measure I use for stops.', 4)
           + '<p>The free course covers the basics in <a href="course-trend-support-resistance">Trend, support and resistance</a>. This lesson turns them into rules.</p>'
           + recap(['Structure: higher highs and lows is an uptrend, lower highs and lows is a downtrend, no progress is a range.', 'Use a higher timeframe for bias and a lower one for entries.', 'ATR measures normal movement; place stops outside it and let size absorb volatility.', 'Write your definitions down so they can be tested.']),
           [Q('In an uptrend, where does the idea get proven wrong?', ['When price makes a new high', 'When the last swing low is broken', 'When volume falls', 'When the news is bad'], 1, 'A break of the last higher low means the structure that defined the trend has failed.'),
            Q('ATR doubles in a wilder market while your risk stays $10 and your stop is 1.5× ATR. What happens to position size?', ['It doubles', 'It halves', 'It stays the same', 'It becomes zero'], 1, 'A stop twice as wide means half the position for the same dollar risk.'),
            Q('What is the main reason to use two timeframes?', ['To make charts look busy', 'To find bias on a high timeframe and entries on a lower one', 'To avoid stops', 'To double your fees'], 1, 'The higher timeframe gives context; the lower one gives precision.'),
            Q('Which statement about volatility is best?', ['It is constant', 'It comes in waves, so stops and sizes must be recalculated', 'It only matters for scalping', 'It predicts direction'], 1, 'Volatility clusters and changes, so use current values.')])

    # ============================================================ timeframe and style
    styles = [('Scalping', 'Seconds to minutes', 0.3), ('Day trading', 'Minutes to hours', 1.0), ('Swing trading', 'Days to weeks', 3.0), ('Position trading', 'Weeks to months', 8.0)]
    style_rows = []
    for name, hold, st in styles:
        style_rows.append([name, hold, f'{st:g}%', f'{0.12 / st:.2f}R'])
    lesson('timeframe-and-style', 'Your system', 'Choosing a timeframe and a trading style that fits your life',
           'Pick one style you can actually keep up with, based on your time, your sleep and your costs.', 13, False,
           '<p>Most beginners copy whatever style they saw on social media. A better question is: <em>what style can I run for a year without hurting my sleep, my work or my account?</em> Your timeframe is a lifestyle decision first and a technical one second.</p>'
           '<h2 id="styles">The four styles</h2>'
           + tbl(['Style', 'Typical holding time', 'Typical stop', 'Round-trip cost (0.12%) in R'], style_rows)
           + '<p>Costs in R fall quickly as the stop gets wider (lesson 4). That is why short-term styles need a much better edge to survive.</p>'
           + tbl(['', 'Scalping', 'Day trading', 'Swing trading', 'Position trading'],
                 [['Screen time needed', 'Hours, undivided', 'Several hours a day', 'Minutes, a few times a day', 'Minutes a week'],
                  ['Trades per week', 'Dozens to hundreds', 'Roughly 5 to 25', 'Roughly 1 to 5', 'Roughly 0 to 2'],
                  ['Stress and error rate', 'Highest', 'High', 'Moderate', 'Lowest'],
                  ['Cost sensitivity', 'Extreme', 'High', 'Low', 'Very low'],
                  ['Needs fast execution', 'Yes', 'Often', 'No', 'No'],
                  ['Fits a full-time job', 'No', 'Rarely', 'Yes', 'Yes'],
                  ['Overnight/gap risk', 'None', 'Low', 'Yes', 'Yes']])
           + '<h2 id="choose">How to choose</h2>'
           + ol(['<strong>Count your free hours.</strong> If you work 9 to 5 or study, scalping is almost certainly the wrong choice for you.',
                 '<strong>Sleep rule.</strong> Crypto never closes. Do not hold leveraged positions that you cannot monitor or that have no stop on the exchange. A swing trader sleeps well because the stop is already in the market.',
                 '<strong>Check your costs.</strong> Multiply your typical stop by your round-trip cost. If it is above 0.15R, move to a slower style.',
                 '<strong>Pick one style for 90 days.</strong> Switching styles every week means you never collect enough data to learn anything.',
                 '<strong>Match the playbooks.</strong> Trend pullback and breakout retest work on any timeframe, but you need enough trades to judge them. A swing trader gets 2 trades a week, so judging a playbook takes months. Plan for that.'])
           + key('Use the slowest style that still gives you enough trades to learn from. Slower means lower costs, fewer mistakes and a life.')
           + example('Sara works until 6 pm and studies at night. She picks swing trading on the 4-hour chart, checks charts twice a day (08:00 and 20:00), places limit orders with stops already attached, and caps herself at 3 open trades. A swing style gives her about 3 trades a week. In 3 months that is roughly 40 trades, enough to start judging her setups, so she commits to the same style for 90 days.')
           + '<h2 id="sessions">Sessions and rhythm</h2>'
           '<p>Liquidity and volatility change through the 24 hours. Many coins are most active when US and European markets overlap, and quieter in the Asian night and at weekends. Decide your window (for example two 90-minute sessions) and trade only inside it, even if the market keeps moving after you stop.</p>'
           + tryit('Write down: how many hours a week can you give trading? When do you sleep? What do you do about open positions at night? Choose a style and a timeframe pair (for example swing, 4-hour bias, 1-hour entry) and commit to it for 90 days.')
           + notes('style-choice', 'My style, timeframes, trading windows and overnight rule.', 3)
           + recap(['Pick a style from your time, sleep and costs, not from social media.', 'Slower styles have lower costs and fewer errors.', 'Never hold what you cannot monitor or protect with a stop on the exchange.', 'Commit to one style for 90 days so you collect real data.']),
           [Q('A person works full time and cannot watch charts during the day. Which style is the most realistic?', ['Scalping', 'Day trading', 'Swing trading', 'None are possible'], 2, 'Swing trading needs a few short check-ins a day.'),
            Q('Why do shorter styles need a bigger edge?', ['They are more fun', 'Costs are a larger share of each 1R', 'Exchanges ban them', 'They use more indicators'], 1, 'With a close stop, fees and slippage eat a large fraction of the risk unit.'),
            Q('Why commit to one style for 90 days?', ['To impress followers', 'So you collect enough consistent data to judge it', 'To avoid learning', 'Because markets are closed'], 1, 'Switching constantly prevents any dataset from forming.'),
            Q('Which is the safest overnight rule for a beginner?', ['Hold with no stop', 'Hold only positions that have a stop on the exchange, or stay flat', 'Add leverage', 'Move stops away'], 1, 'Protection must exist when you are not watching.')])

    # ============================================================ trade management
    trades = [(0.4, False, -1.0), (0.2, False, -1.0), (0.6, False, -1.0), (0.3, False, -1.0), (0.5, False, -1.0), (0.8, False, -1.0), (0.1, False, -1.0),
              (1.3, False, -1.0), (1.6, False, -1.0), (1.1, False, -1.0), (2.4, False, -1.0), (2.1, False, -1.0),
              (3.0, True, 2.4), (2.2, True, 1.5), (4.5, False, 3.5), (3.2, True, 2.5), (6.0, False, 5.0), (2.6, True, 1.8), (5.0, True, 4.0), (1.8, False, 0.6)]

    def r_hold(t):
        return t[2]

    def r_target(t):
        return 2.0 if t[0] >= 2.0 else t[2]

    def r_be(t):
        mfe, dip, fin = t
        if mfe >= 1.0 and (fin < 0 or dip):
            return 0.0
        return fin

    def r_half(t):
        mfe, dip, fin = t
        return 0.5 * 1.0 + 0.5 * fin if mfe >= 1.0 else fin

    def r_half_be(t):
        mfe, dip, fin = t
        if mfe < 1.0:
            return fin
        rest = 0.0 if (fin < 0 or dip) else fin
        return 0.5 * 1.0 + 0.5 * rest

    rules = [('A. Hold to the original exit (stop or final)', r_hold), ('B. Fixed target at +2R', r_target), ('C. Move stop to break-even at +1R', r_be),
             ('D. Take half off at +1R, leave the stop where it is', r_half), ('E. Half off at +1R, then stop to break-even', r_half_be)]
    m_rows = []
    for name, fn in rules:
        rs = [fn(t) for t in trades]
        wins = sum(1 for x in rs if x > 0.001)
        m_rows.append([name, f'{sum(rs):+.1f}R', f'{sum(rs) / len(rs):+.2f}R', f'{100 * wins / len(rs):.0f}%'])
    tools_rows = [['Initial stop', 'Defines the loss before you enter', 'None. Always have one.'],
                  ['Break-even stop', 'Removes the risk of a loser after a gain', 'Normal pullbacks stop you out of trades that then run (see rule C).'],
                  ['Partial profit', 'Banks some gain, calms the mind', 'Cuts the size of your biggest winners, so the average win falls.'],
                  ['Trailing stop', 'Lets winners run while protecting gains', 'A tight trail exits during normal noise; a loose one gives back a lot.'],
                  ['Time stop', 'Exits if nothing happens within a set number of candles', 'Can exit just before the move; set by testing, not feeling.'],
                  ['Scaling in', 'Adds to a winner that has proven itself', 'Raises total risk; the stop must move so total risk stays inside 1R.']]
    lesson('trade-management', 'Your system', 'Trade management: stops, targets, partials and trails',
           'Test what happens to your results when you change how you exit, instead of guessing.', 16, False,
           '<p>Entries get all the attention, but most of your expectancy is decided <em>after</em> you enter. Management is the set of rules for what you do once the trade is open. Beginners usually manage by emotion: they take profit early because it feels good, and they hold losers because it feels bad. This lesson shows how to turn management into rules you can test.</p>'
           '<h2 id="tools">The six management tools</h2>' + tbl(['Tool', 'What it does', 'The cost'], tools_rows)
           + '<h2 id="same-trades">Same 20 trades, five different exit rules</h2>'
           '<p>Below are 20 made-up trades from the same entry method. For each we know how far price went in your favour (in R), whether it came back to your entry after reaching +1R, and where the trade finished if you simply held. Only the <em>exit rule</em> changes between rows.</p>'
           + tbl(['Exit rule', 'Total result', 'Per trade', 'Winning trades'], m_rows)
           + '<p>Look at what happens: a rule that sounds careful (moving to break-even) can destroy the profits of a system that needs room to run, because normal pullbacks stop you out of trades that would have won. Meanwhile taking half off lowers your best winners but also lowers the swings in your equity. <strong>There is no best rule in general. The best rule is the one that works on your data.</strong></p>'
           + callout('example', '<strong>Where it fails:</strong> 20 trades is far too few to choose a rule in real life, and these numbers are made up to show a pattern. Use the idea, not the numbers: change one management rule at a time, run it on at least 50 to 100 trades (paper or backtest), and compare expectancy after costs.')
           + '<h2 id="rules">Management rules that rarely hurt</h2>'
           + ul(['<strong>Never widen a stop.</strong> A stop only moves in the direction of reducing risk.',
                 '<strong>Never add to a loser</strong> (averaging down). It turns a 1R loss into a 2R or 3R loss.',
                 '<strong>Decide the plan before entry:</strong> where is the stop, where are the targets, what happens at +1R. Write it before you click.',
                 '<strong>One management change at a time,</strong> tested over at least 50 trades.',
                 '<strong>If you scale in</strong> to a winner, move the stop so total risk on the whole position stays within your 1R.'])
           + '<h2 id="trail">Trailing stops in practice</h2>'
           '<p>Two simple trails you can test: (1) <strong>structure trail</strong>, where the stop moves under each new higher swing low; (2) <strong>ATR trail</strong>, where the stop sits 2 to 3 ATR below the highest price since entry. Both leave room for normal noise. Which gives better expectancy on your setup is a question for data, not opinion.</p>'
           + example('Long from 100 with a stop at 97 (1R = 3). Price goes to 106 (+2R) and prints a new swing low at 102. A structure trail moves the stop to 101.9, locking in about +0.6R. If price then falls through 101.9, the trade ends at +0.6R. If you had moved to break-even at +1R (stop at 100) and price had pulled back to 100.5 before running to 112, the trade would have survived. The trail is a tradeoff, not a trick.')
           + key('Management is a set of rules you choose and test, not feelings in the moment. Change one at a time, and judge it by expectancy after costs over enough trades.')
           + tryit('Write your management rules as numbered if-then statements: "If price reaches +1R, then ...". Check each against your last 10 paper trades: would the rule have helped or hurt?')
           + notes('manage-rules', 'My management rules (stop, partials, trailing, time stop) and the one I will test first.', 4)
           + recap(['Most of your expectancy is decided after entry.', 'Moving to break-even and taking partials each have a real cost; test them.', 'Never widen a stop or average down.', 'Change one rule at a time and judge it over 50 to 100 trades.']),
           [Q('Which statement about moving your stop to break-even is true?', ['It always improves results', 'It removes losers but can stop you out of trades that would have run', 'It is forbidden', 'It increases risk'], 1, 'It protects capital but reduces the number of winners that survive pullbacks.'),
            Q('Why is averaging down dangerous?', ['It reduces fees', 'It increases the loss on a trade that is already wrong', 'It improves the entry', 'It lowers leverage'], 1, 'You add risk to an idea that has been invalidated.'),
            Q('What is the proper way to compare two exit rules?', ['Use your gut', 'Run both on the same set of trades (50 to 100 or more) and compare expectancy after costs', 'Pick whichever feels safer', 'Use whichever a YouTuber uses'], 1, 'Same trades, one change, enough sample.'),
            Q('You scale into a winning trade. What must you check?', ['Nothing', 'That total risk on the whole position stays within your 1R', 'That leverage is at maximum', 'That the stop is removed'], 1, 'Adding size increases risk unless the stop moves to compensate.')])

    # ============================================================ post-mortems
    log = [(1, 'Trend pullback', True, 1.8), (2, 'Trend pullback', True, -1.0), (3, 'Range reaction', True, -1.0), (4, 'Breakout retest', True, 2.2),
           (5, 'Range reaction (chased entry)', False, 1.5), (6, 'Trend pullback', True, -1.0), (7, 'Trend pullback (moved stop)', False, -1.9),
           (8, 'Breakout retest', True, 2.4), (9, 'No setup (revenge, 3x size)', False, -2.6), (10, 'Range reaction', True, 1.1), (11, 'Trend pullback', True, -1.0), (12, 'Breakout retest', True, 1.6)]
    log_rows = [[str(n), s, 'Yes' if ok else 'No', f'{r:+.1f}R'] for n, s, ok, r in log]
    followed = [r for _, _, ok, r in log if ok]
    broke = [r for _, _, ok, r in log if not ok]
    allr = [r for *_, r in log]
    lesson('trade-post-mortems', 'Discipline and proof', 'Post-mortems: learning from wins and losses',
           'Review trades by the quality of the decision, not the result, and find the one habit that costs you most.', 15, False,
           '<p>The journal records what happened. A post-mortem asks <em>why</em>, and the answer is almost never "the market". Good traders review their trades the way pilots review flights: calmly, in writing, looking for the process error rather than someone to blame.</p>'
           '<h2 id="matrix">Judge the decision, not the outcome</h2>'
           '<p>A single result tells you very little because randomness is large. What you can judge is whether you followed your plan. That gives four boxes:</p>'
           + tbl(['', 'Followed the plan', 'Broke the plan'], [['Won', '<strong>Deserved win.</strong> Repeat it.', '<strong>Dangerous win.</strong> You were paid for a mistake, which teaches you to repeat it.'], ['Lost', '<strong>Good loss.</strong> Part of the cost of doing business. Change nothing.', '<strong>Deserved loss.</strong> Find the rule break and fix it.']])
           + '<p>The "dangerous win" is the most important box. It is how bad habits get rewarded. A trader who chases an entry and gets lucky will chase again, until the day it costs them.</p>'
           '<h2 id="log">A made-up two-week log</h2>' + tbl(['#', 'Setup', 'Followed all rules?', 'Result'], log_rows)
           + f'<p>All 12 trades together average {sum(allr) / len(allr):+.2f}R per trade, which looks fine. But split them by rule-following: the {len(followed)} trades where the plan was followed average {sum(followed) / len(followed):+.2f}R, while the {len(broke)} trades where it was broken average {sum(broke) / len(broke):+.2f}R. Those three mistakes cost {-sum(broke):.1f}R in total, even though one of them "won". Without them, the same two weeks were worth {sum(followed):+.1f}R. This is exactly what the <a href="#tool-journal">Edge Report</a> in your journal finds automatically.</p>'
           + key('Your results are not driven by your best setup. They are driven by your few worst habits. Find the one that costs the most R and fix only that.')
           + '<h2 id="cases">Five common post-mortems</h2>'
           + tbl(['What happened', 'Verdict', 'Rule that fixes it'],
                 [['Stop was hit at -1R on a textbook setup, then price reversed and ran.', 'Good loss. No error. Randomness.', 'None. Do not change the plan after one loss.'],
                  ['"Moved the stop a little" and lost 1.9R instead of 1R.', 'Deserved loss. Broke the stop rule.', 'Stops only move toward reducing risk. Place the stop as an order on the exchange.'],
                  ['Chased a fast candle with no setup and got lucky for +1.5R.', 'Dangerous win. No valid entry.', 'No setup, no trade. Log a "bad win" the same as a loss.'],
                  ['After -2R, opened a 3x-size trade to "get it back" and lost 2.6R.', 'Deserved loss. Tilt and oversizing.', 'Daily loss limit of -2R. Stop for the day, write three lines, close the screen.'],
                  ['Skipped a valid setup after three losses because "it will fail" and it ran +2.5R.', 'Missed trade. Fear after a streak.', 'Take every valid setup or none. Decide before the session, not after a loss.']])
           + '<h2 id="template">A 6-line review you can finish in 5 minutes</h2>'
           + ol(['What did I plan (setup, entry, stop, target)?', 'What did I actually do?', 'Which rule did I break, if any?', 'What was I feeling before the entry?', 'Was this a good decision independent of the result?', 'What single thing will I do differently next time?'])
           + '<p>Do this for every loss larger than -1R, every win that broke a rule, and every missed setup. After a month, count the causes. The most frequent one is your priority for the month.</p>'
           + tryit('Take your last five paper or real trades. Label each as deserved win, dangerous win, good loss or deserved loss. Then write the one rule that would have prevented the worst one.')
           + notes('postmortem', 'My most expensive mistake so far, the rule it broke, and the rule I will add or enforce.', 4)
           + recap(['Judge decisions by process, not by result.', 'A "dangerous win" teaches a bad habit; log it as a mistake.', 'Splitting results by rule-following usually shows your habits cost more than your setups earn.', 'Fix one habit per month.']),
           [Q('You followed your plan fully and lost 1R. This is:', ['A mistake', 'A good loss', 'A reason to change the plan', 'Proof the system is broken'], 1, 'A loss within the plan is normal cost of doing business.'),
            Q('You broke a rule, but the trade won. What is the right label?', ['Skill', 'A dangerous win', 'A good trade', 'Luck that proves the rule is wrong'], 1, 'It rewards the mistake and makes it more likely next time.'),
            Q('After a -2R day you open a trade 3x your normal size. This is best described as:', ['Smart recovery', 'Tilt', 'Position sizing', 'Diversification'], 1, 'Oversizing to recover a loss is revenge trading.'),
            Q('What should you do after a single losing trade that followed the plan?', ['Rewrite the plan', 'Nothing, keep following it and judge over many trades', 'Double the risk', 'Stop trading permanently'], 1, 'One trade is far too small a sample to change anything.')])