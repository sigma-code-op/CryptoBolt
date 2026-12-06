"""Trading Course Pro, new lessons part C (staying safe and in business, finish) and extensions of the original lessons.

Every number in a table or example is computed here. Education only: no signals, no predictions.
"""
import math


def build(H, lesson):
    tbl, key, example, definition, warn, tryit, widget, notes, ul, ol, callout, Q = (
        H.tbl, H.key, H.example, H.definition, H.warn, H.tryit, H.widget, H.notes, H.ul, H.ol, H.callout, H.Q)

    def recap(items):
        return callout('definition', '<strong>Lesson recap</strong>' + ul(items))

    # ============================================================ security and scams
    lesson('security-and-scams', 'Staying safe and in business', 'Security, custody and scams: protecting the account you are trading',
           'Lock down your accounts and recognise the scams that take far more money from beginners than the market does.', 15, False,
           '<p>A beginner is far more likely to lose money to a scam, a phishing link or a hacked account than to a bad trade. Security is not a side topic. A perfect trading plan on a compromised account is worth nothing.</p>'
           '<h2 id="custody">Where your coins live</h2>'
           + tbl(['', 'Exchange account', 'Self-custody wallet'],
                 [['Who holds the keys', 'The exchange', 'You'], ['Needed for trading', 'Yes, you cannot trade from a wallet in the same way', 'No, only for holding or DeFi'], ['Main risks', 'Account takeover, exchange failure or freeze', 'Lost or stolen seed phrase, phishing, wallet-drainer approvals'], ['Recovery if you make a mistake', 'Support may help', 'None. Nobody can reverse it'], ['Good for', 'The money you actively trade', 'Long-term holdings you will not touch']])
           + '<p>A sensible split for most people: keep on the exchange only the capital you are actively trading, and move the rest to a wallet you control (see lesson on core and satellite money). Do not store large amounts on any exchange you are not using.</p>'
           '<h2 id="lock">The account lock-down checklist</h2>'
           + ol(['<strong>A unique, long password</strong> for every exchange and email, kept in a password manager. Reused passwords are how accounts fall.',
                 '<strong>Two-factor authentication with an authenticator app or a hardware key,</strong> not SMS. SIM-swap attacks make text-message codes weak.',
                 '<strong>Secure your email first.</strong> Whoever controls your email can reset everything else.',
                 '<strong>Enable the exchange\'s anti-phishing code</strong> so real emails from the exchange carry a phrase you chose.',
                 '<strong>Turn on withdrawal address whitelisting</strong> and a withdrawal delay if available. An attacker cannot send your funds to a new address.',
                 '<strong>API keys:</strong> create them only when you need them, with trade permission only, <em>never</em> withdrawal permission, and restrict them to your IP. Delete keys you stop using. Never paste an API key into a website, a Telegram bot or a "copy trading" service you do not fully trust.',
                 '<strong>Save your recovery codes</strong> offline (paper), not in a screenshot or cloud note.',
                 '<strong>Bookmark</strong> the real exchange address and always open it from the bookmark. Never click a login link from an email, a message or an ad.'])
           + '<h2 id="scams">The scams, and the tell in each one</h2>'
           + tbl(['Scam', 'How it works', 'The tell'],
                 [['Signal groups and "guaranteed returns"', 'A Telegram or Discord group promises profits, then charges for access or pushes a platform', 'Any guarantee. Real trading has no guarantees.'],
                  ['Fake support', 'Someone messages you "from the exchange" and asks you to verify, share a code or install software', 'Real support never starts a chat asking for codes or your seed phrase.'],
                  ['Giveaway or "send 1, get 2"', 'A fake celebrity or exchange account promises to double what you send', 'Nobody doubles your money. The address is the scammer\'s.'],
                  ['Phishing sites and ads', 'A copy of the exchange login page, often a paid search ad above the real result', 'The address is slightly wrong. Always use your bookmark.'],
                  ['Romance or "mentor" investing', 'A friendly stranger guides you into a fake platform that shows profits but never lets you withdraw', 'You are asked to deposit more to withdraw, or pay a "tax" or "fee" first.'],
                  ['Wallet drainers and fake approvals', 'A website asks you to sign a transaction or approval that gives it permission to take your tokens', 'A "free mint" or airdrop that needs you to connect a wallet with real funds.'],
                  ['Rug pulls and honeypots', 'A new token where developers or contract rules stop you from selling', 'Anonymous team, hype with no product, you cannot sell a small test amount.']])
           + key('Anyone who contacts you first about money is a scammer until proven otherwise. A seed phrase and a recovery code are never typed into a website or shared with a person, for any reason.')
           + '<h2 id="compromised">If you think you were compromised</h2>'
           + ol(['Change your email password first, then your exchange password, from a device you trust.', 'Revoke all API keys and log out all sessions.', 'Contact the exchange through its official site, not through a message that reached you.', 'Move remaining funds to a new wallet if a seed phrase was exposed. Assume the old wallet is lost.', 'Write down what happened. Report scams to the exchange and, where available, to local authorities.'])
           + example('A beginner follows a "mentor" from a social app. The mentor shows profits on a trading website. The beginner deposits $200, sees it grow to $480, then is told to pay a $120 "tax" to withdraw. The website was built to show fake numbers. The fix is the rule above: any request for more money before a withdrawal is the scam, and a platform that is not a regulated, well-known exchange has no business holding your money.')
           + tryit('Go through the lock-down checklist on every exchange and email you use. Count how many of the eight items you already have. Do the rest today.')
           + notes('security-check', 'The security items I still need to do, and where my recovery codes are stored (do NOT write codes or passwords here).', 3)
           + recap(['Keep on the exchange only what you trade with.', 'Use unique passwords, an authenticator app, withdrawal whitelisting and trade-only API keys.', 'Never share a seed phrase or recovery code with anyone or any site.', 'Anyone who contacts you first, or promises guaranteed returns, is a scam.']),
           [Q('Which two-factor method is stronger?', ['SMS codes', 'Authenticator app or hardware key', 'Email codes', 'A shared PIN'], 1, 'SMS can be hijacked with a SIM swap.'),
            Q('A stranger offers to double what you send "as a promotion". This is:', ['A promotion', 'A scam', 'A rebate', 'A staking offer'], 1, 'Nobody doubles your money. The address belongs to the scammer.'),
            Q('What permission should a trading API key never have?', ['Read', 'Trade', 'Withdrawal', 'Balance view'], 2, 'Without withdrawal permission, a stolen key cannot empty your account.'),
            Q('How should you reach your exchange login?', ['From a search ad', 'From a link in an email', 'From a bookmark you saved yourself', 'From a chat message'], 2, 'Bookmarks avoid look-alike phishing sites.')])

    # ============================================================ records and tax basics
    gross, fees, fund = 212.0, 41.0, 9.0
    net = gross - fees - fund
    lesson('records-and-taxes-basics', 'Staying safe and in business', 'Records, taxes and the business side of trading',
           'Keep records that let you compute real net results and answer a tax office, wherever you live.', 12, False,
           '<p>If you trade regularly, you are running a small business, even if the profits are tiny. Businesses keep records. This lesson is general education. Tax rules differ widely between countries and change over time, so it is <strong>not tax or legal advice</strong>: ask a qualified local professional about your own situation.</p>'
           '<h2 id="why">Why records matter beyond taxes</h2>'
           + ul(['Your journal tells you what <em>you think</em> happened. Exchange statements tell you what <em>actually</em> happened, including fees and funding you forgot.',
                 'Net results are what count. Gross profit, before fees and funding, is not profit.',
                 'Exchanges can change their export tools, restrict accounts or close down. Your own copy of the history may be the only one you have.'])
           + '<h2 id="net">Gross versus net: an example month</h2>'
           + tbl(['Item', 'Amount'], [['Gross trading profit (sum of closed P&L)', f'+${gross:,.2f}'], ['Trading fees paid', f'-${fees:,.2f}'], ['Funding paid on held perpetuals', f'-${fund:,.2f}'], ['<strong>Net result for the month</strong>', f'<strong>+${net:,.2f}</strong>']])
           + f'<p>The "profit" on the screen was ${gross:,.0f}. After costs, the real result was ${net:,.0f}, about {100 * net / gross:.0f}% of the headline number. Over a year, ignoring this difference is how people believe they are profitable when they are not.</p>'
           '<h2 id="log">What to keep</h2>'
           + tbl(['Record', 'How', 'How often'],
                 [['Full trade history export (CSV) from every exchange', 'Exchange account, history or reports section', 'Monthly'], ['Deposits and withdrawals, with dates and addresses', 'Exchange export and wallet history', 'Monthly'], ['Fee and funding statements', 'Included in most futures exports', 'Monthly'], ['Your own journal (setup, R result, notes)', 'The Trade journal tool in this course', 'Every trade'], ['Screenshots or notes of big decisions', 'Your own folder, dated', 'As needed'], ['Annual summary: net result, fees, funding, number of trades', 'A one-page sheet', 'Yearly']])
           + '<h2 id="tax">The tax picture in general terms</h2>'
           '<p>Many countries tax crypto in some way, often as property or as income, and some treat each sale, swap or futures settlement as a taxable event. Some have specific reporting rules, thresholds or holding-period differences. Some have no clear guidance yet. Three general habits help in every case:</p>'
           + ol(['<strong>Record the cost of each coin when you acquire it</strong> and what you received when you dispose of it, in your local currency if possible.', '<strong>Keep a clean separation</strong> between trading money and personal money, so the history is understandable later.', '<strong>Ask a professional before the year ends,</strong> not after, so you can plan instead of explain.'])
           + '<h2 id="business">Treat it like a small business</h2>'
           + ul(['<strong>Trading capital is separate</strong> from rent, savings and emergency money.', '<strong>Set a monthly cost:</strong> data, tools and any course are expenses. Include them in your real profit.', '<strong>Decide what you do with profits</strong> before you earn them: for example, withdraw a fixed share each month so gains become real, and leave the rest to compound.', '<strong>Review quarterly:</strong> after 3 months, is this a skill that earns, a hobby that costs, or a habit that harms? Be honest.'])
           + key('The only profit that counts is net profit, after fees, funding, slippage, tools and tax. Records are what make that number real.')
           + tryit('Export last month\'s trade history from your exchange (or write down what you would export). Compute gross profit, fees and funding, and the net result. Save the file in a dated folder.')
           + notes('records-plan', 'My records routine: what I export, where I save it, and on which day of the month.', 3)
           + recap(['Net profit, not gross profit, is your real result.', 'Export your history monthly; do not rely on the exchange to keep it.', 'Tax rules differ by country. Ask a local professional before year-end.', 'Separate trading money from living money.']),
           [Q('Gross profit is $300, fees are $60 and funding is $20. What is the net result?', ['$300', '$240', '$220', '$80'], 2, '300 − 60 − 20 = 220.'),
            Q('Why export your own trade history regularly?', ['Because exchanges require it', 'The exchange may change or lose access to old data', 'It reduces fees', 'It boosts leverage'], 1, 'You may need the records long after the exchange tool changes.'),
            Q('Where should you get tax advice for your situation?', ['A random forum', 'A qualified local professional', 'This lesson alone', 'Social media'], 1, 'Rules differ between countries and change.'),
            Q('Which is the best habit for trading capital?', ['Mix it with rent money', 'Keep it separate from money you need to live', 'Borrow to increase it', 'Never track it'], 1, 'Only trade money you can afford to lose entirely.')])

    # ============================================================ core and satellite
    path_fall = [100, 80, 60, 70, 90, 110]
    path_rise = [60, 70, 80, 90, 100, 110]

    def dca_result(path):
        units = sum(100 / p for p in path)
        value = units * path[-1]
        lump_units = 600 / path[0]
        lump = lump_units * path[-1]
        return units, value, lump

    dca_rows = []
    for name, path in (('Fell then recovered (100, 80, 60, 70, 90, 110)', path_fall), ('Rose steadily (60, 70, 80, 90, 100, 110)', path_rise)):
        u, v, l = dca_result(path)
        dca_rows.append([name, f'${v:,.0f} ({100 * (v / 600 - 1):+.0f}%)', f'${l:,.0f} ({100 * (l / 600 - 1):+.0f}%)', f'{600 / u:,.2f}'])
    port_rows = []
    for total in (1000, 5000, 20000):
        for share in (10,):
            sat = total * share / 100
            port_rows.append([f'${total:,}', f'{share}%', f'${sat:,.0f}', f'${sat * 0.01:,.2f}', f'${total - sat:,.0f}'])
    lesson('core-and-satellite', 'Staying safe and in business', 'Core and satellite: how trading fits with the rest of your money',
           'Decide how much of your money is for trading, how much is for long-term holding, and when to stop trading.', 14, False,
           '<p>Trading and investing are different jobs. Investing is owning something for years and accepting its swings. Trading is trying to profit from shorter movements with defined risk. Most beginners mix the two and get the worst of each: they hold their "long-term" coins through a collapse and trade their "trading" money into a wipe-out. The <strong>core and satellite</strong> structure keeps them apart.</p>'
           '<h2 id="structure">The structure</h2>'
           + tbl(['', 'Core', 'Satellite'],
                 [['Purpose', 'Long-term ownership', 'Active trading to test and use a skill'], ['Typical holdings', 'Large, established coins, bought in stages', 'The markets in your plan'], ['Holding time', 'Years', 'Hours to weeks'], ['Leverage', 'None', 'Small, rule-based, isolated margin'], ['Where it sits', 'Self-custody where sensible', 'Exchange account'], ['What you do in a crash', 'Hold or buy more per plan, never panic-sell', 'Stop at the stop; follow the loss limits'], ['Size', 'Most of your crypto money', 'A small share you could lose entirely']])
           + '<p>A satellite share of 10% or less is a common starting point for someone learning, <em>not a recommendation for you</em>: the right figure is the amount you could lose in full without changing how you live.</p>'
           + tbl(['Total crypto money', 'Satellite share', 'Satellite (trading) money', 'Dollar risk at 1% per trade', 'Core'], port_rows)
           + '<p>A small trading account is not a problem: it is how you learn with small stakes. What destroys beginners is trying to make a small account behave like a large one with leverage.</p>'
           '<h2 id="dca">Building the core: dollar-cost averaging</h2>'
           '<p>Dollar-cost averaging (DCA) means investing a fixed amount on a fixed schedule instead of all at once. It does not beat the market; it reduces the risk of putting everything in at a bad moment. Here is $600 invested as $100 a month for six months, versus all $600 on day one, in two made-up price paths:</p>'
           + tbl(['Price path', 'DCA ($100 a month) value at the end', 'Lump sum on day one value', 'DCA average cost'], dca_rows)
           + '<p>Neither is "better". In a rising market the lump sum wins; in a market that falls first, DCA wins. DCA is a way to protect your <em>behaviour</em> from regret. You can model your own schedule with the <a href="dca-calculator">DCA calculator</a>, and read the <a href="dollar-cost-averaging-crypto">DCA guide</a>.</p>'
           '<h2 id="rules">Rules that keep the two jobs separate</h2>'
           + ol(['<strong>A fixed transfer rule.</strong> Satellite profits above a level move to the core (for example, withdraw a share each month). This protects gains from the next bad streak.', '<strong>Never top up the satellite after a loss</strong> because you want to "win it back". If it hits its circuit-breaker, it goes to paper trading.', '<strong>Never sell the core to fund trading.</strong>', '<strong>Rebalance on a schedule</strong> (for example once a quarter), not on a feeling.'])
           + '<h2 id="notrade">When not to trade</h2>'
           + ul(['You are above your weekly loss limit, or you broke your plan this week.', 'You are ill, exhausted, drunk, grieving, or just had a big life event.', 'The money is rent, school fees, a loan or family money.', 'You cannot state your setup, entry, stop and size before pressing the button.', 'You are bored. Boredom is not a setup.'])
           + key('Decide the trading budget once, in writing, when you are calm. A trader without a budget is a gambler with a better chart.')
           + tryit('Write your own numbers: total crypto money, satellite share, dollar risk per trade (1% or less of the satellite), the monthly transfer rule and the circuit-breaker at which the satellite goes back to paper trading.')
           + notes('budget', 'Total crypto money, satellite %, risk per trade ($), monthly profit rule, and my circuit-breaker.', 4)
           + recap(['Keep long-term holding (core) and active trading (satellite) in separate buckets.', 'Satellite money is only what you could lose entirely.', 'DCA reduces timing regret; it is not a guaranteed edge.', 'Write when you will NOT trade, and move profits to the core by rule.']),
           [Q('What is the main purpose of the satellite share?', ['To hold for ten years', 'To apply a trading skill with limited, rule-based risk', 'To pay bills', 'To use maximum leverage'], 1, 'It is the capital you can afford to lose while you learn and apply the skill.'),
            Q('In a market that falls first and recovers, DCA compared with a lump sum on day one usually:', ['Does worse', 'Does better', 'Gives identical results', 'Cannot be compared'], 1, 'DCA buys more units at the lower prices.'),
            Q('Your satellite account hits its circuit-breaker. What does the structure say?', ['Add money from the core', 'Go back to paper trading and review', 'Increase leverage', 'Stop journaling'], 1, 'Never refill after a loss. Review first.'),
            Q('Which is a valid reason NOT to trade today?', ['A friend posted a signal', 'You have already hit your weekly loss limit', 'You are bored', 'The price is moving'], 1, 'A limit that has been hit means no trading until the review.')])

    # ============================================================ news, narratives and cycles
    ev_rows = []
    for base in (0.5, 1.0, 2.0):
        ev_rows.append([f'{base:g}%', f'{base / 2:g}%', f'{base / 4:g}%', '0%'])
    lesson('news-and-cycles', 'Staying safe and in business', 'News, narratives and market cycles without chasing',
           'Handle scheduled events, rumours and hype with rules, and use cycles for context, not predictions.', 13, False,
           '<p>Crypto trades on information, rumours and stories. Beginners think the edge is in reading the news first. It almost never is. By the time a headline reaches your feed, thousands of faster traders and bots have already moved the price. Your edge is not speed: it is a <em>rule for how you behave around news</em>.</p>'
           '<h2 id="types">Types of events</h2>'
           + tbl(['Event type', 'Examples', 'What usually happens', 'Your rule'],
                 [['Scheduled macro', 'Interest-rate decisions, inflation data, jobs reports', 'Volatility spikes, thin liquidity, fast reversals', 'Cut size or stay flat from 30 minutes before to 30 minutes after'], ['Scheduled crypto', 'Token unlocks, network upgrades, ETF decisions, exchange listings', 'Run-ups into the event, sell-offs after, or the reverse', 'Put the date in your calendar; no new full-size trades into it'], ['Unscheduled shocks', 'Hacks, exchange failures, regulatory news, large liquidations', 'Violent moves in either direction, wide spreads', 'No chasing. If already in a trade, your stop and risk limit are the plan'], ['Narratives', 'AI coins, memecoins, "the next Layer 1"', 'Hype, rapid rotation, often ends with a sharp reversal', 'Trade only your plan\'s setups; hype is not a setup'], ['Social media hype', 'Influencers, "alpha" groups, trending lists', 'Early insiders sell into the buyers who arrive', 'If you are reading about it, you are not early']])
           + '<h2 id="size">Sizing around events</h2>'
           '<p>You cannot predict the result of an event, but you can control how much it can hurt you. A simple rule is to scale risk down as the event approaches:</p>'
           + tbl(['Normal risk per trade', 'Event day risk (half)', 'In the hour around the event (quarter)', 'During a shock or outage'], ev_rows)
           + '<h2 id="rumor">"Buy the rumour, sell the news"</h2>'
           '<p>The phrase is common because the pattern is common: prices often move before an expected event and fall when it happens, because everyone who wanted to buy already has. It is not a law. Sometimes a good event starts a trend. Treat it as a reason to avoid <em>chasing into</em> events, not as a trading system.</p>'
           '<h2 id="cycles">Cycles: context, not a calendar</h2>'
           '<p>Crypto has gone through repeated phases: strong rallies, then long declines, then slow recoveries. Many people link them to the Bitcoin halving, to global liquidity or to sentiment. These patterns are based on only a handful of cycles, so they are a small sample and can change. Use them to answer a single question: <em>is this a time to be aggressive or careful?</em> Never use them as a prediction with a date on it.</p>'
           + ul(['<strong>Context, not timing.</strong> A "late-cycle" feeling means smaller size, not a short.', '<strong>Check sentiment</strong> with funding, open interest and the <a href="fear-and-greed-index">Fear and Greed Index</a>, and use it to see what the crowd is doing.', 'Read <a href="bitcoin-halving-explained">Bitcoin halving explained</a> for the background and the limits of the argument.'])
           + '<h2 id="dominance">Altcoins versus Bitcoin</h2>'
           '<p>Most coins move in the same direction as Bitcoin, only more violently. When Bitcoin falls sharply, most altcoins fall harder, and your "diversified" positions behave as one big bet (see portfolio heat in lesson 2). Before opening a trade in a smaller coin, check what Bitcoin is doing on a higher timeframe.</p>'
           + key('You cannot out-race the news. You can out-discipline it: decide in advance what you will do around events, size down when uncertainty is high, and never trade a headline.')
           + tryit('Create an event calendar for the next 30 days: scheduled macro dates, the biggest token events for the coins you trade, and your size rule for each. Share it with nobody and keep it where you see it before every session.')
           + notes('event-rules', 'My event rule: what I do (size, stay flat, avoid) before and after scheduled events and during shocks.', 3)
           + recap(['Your edge is behaviour around news, not speed.', 'Cut risk before scheduled events; do not chase after shocks.', 'Cycles are a small-sample context for risk, never a timing tool.', 'Altcoins usually follow Bitcoin, only harder.']),
           [Q('A major inflation report is due in 20 minutes. What is the plan-based action?', ['Go all-in', 'Reduce size or stay flat around the release', 'Move the stop away', 'Ignore it'], 1, 'Liquidity thins and spreads widen. Smaller risk protects you.'),
            Q('Why is trading headlines usually a poor edge?', ['Headlines are always wrong', 'Faster traders and bots have already moved the price by the time you read them', 'News is illegal to trade', 'Spreads disappear'], 1, 'Speed is not your edge.'),
            Q('How should you use a market cycle idea?', ['As a date to buy and sell', 'As context for whether to be aggressive or careful', 'As a guarantee', 'As a signal'], 1, 'Cycles are based on few observations. Use them for risk context.'),
            Q('A trending social-media coin has already moved 300%. Which rule fits?', ['Chase it with leverage', 'Only take setups from your plan; hype is not a setup', 'Short it immediately', 'Double your size'], 1, 'No setup, no trade.')])

    # ============================================================ capstone
    score_rows = [['1', 'I can state my edge hypothesis and its expectancy in R after costs.', 'Lessons 1, 4'], ['2', 'I know my risk per trade, my daily and weekly limits and my circuit-breaker.', 'Lessons 2, 3'], ['3', 'I know my liquidation distance and my leverage rule.', 'Lesson 6'], ['4', 'My written plan has a testable entry, stop and target for each setup.', 'Lessons 9, 11 to 13'], ['5', 'I have chosen a style and timeframe I can keep for 90 days.', 'Lesson 10'], ['6', 'I have management rules written down and a plan to test them.', 'Lesson 14'], ['7', 'I keep a journal and review it every week.', 'Lessons 16, 17'], ['8', 'My accounts are locked down and I know the scam tells.', 'Lesson 20'], ['9', 'I keep records and know my real net results.', 'Lesson 21'], ['10', 'I have a trading budget and rules for when not to trade.', 'Lesson 22']]
    lesson('capstone-system-document', 'Finish', 'Capstone: assemble your complete trading system document',
           'Bring every piece into one reviewed document and pass a ten-point readiness check before you risk real money.', 18, False,
           '<p>You have the pieces: an edge test, risk rules, market mechanics, a plan, playbooks, management, a journal, safety and a budget. This lesson turns them into one document you can read in ten minutes and follow on your worst day. If it is not written down in one place, it is not a system.</p>'
           '<h2 id="document">The twelve sections of your system document</h2>'
           + ol(['<strong>Purpose:</strong> why I trade, what success means (skill and process, not a money target), and what would make me stop.', '<strong>Capital and budget:</strong> total crypto money, satellite size, risk per trade in $ and %, transfer rule, circuit-breaker.', '<strong>Style and sessions:</strong> markets, timeframes, trading windows, maximum trades a day, overnight rule.', '<strong>Market states:</strong> how I define uptrend, downtrend, range and transition, and which playbook is allowed in each.', '<strong>Playbooks:</strong> for each, the conditions, entry trigger, stop rule and targets as yes/no sentences.', '<strong>Position size and leverage:</strong> formula, isolated margin, liquidation at least 3x the stop distance.', '<strong>Management:</strong> what happens at +1R, partials, trailing, time stop. What I never do (widen a stop, average down).', '<strong>Costs check:</strong> fee tier, typical slippage, funding rule, minimum stop distance so costs stay under 0.15R.', '<strong>Event rules:</strong> size and behaviour around scheduled events and shocks.', '<strong>Daily routine:</strong> pre-session check, daily loss limit, end-of-session journal.', '<strong>Review routine:</strong> weekly review, monthly decision, quarterly honest check.', '<strong>Safety and records:</strong> account lock-down, records routine, what I do if compromised.'])
           + '<p>Use the <a href="#tool-plan">Plan builder</a> to produce the printable one-page version and keep the long version in your notes. When you change anything, add the date and reason at the bottom.</p>'
           '<h2 id="score">The ten-point readiness check</h2>'
           '<p>Score each statement honestly: yes only if it is written down, not just in your head.</p>'
           + tbl(['#', 'I can say yes to this', 'Where this is covered'], score_rows)
           + '<p>Rules for the result:</p>' + ul(['<strong>10 of 10:</strong> you are ready to start the 30-day program (the last lesson) on paper.', '<strong>8 or 9:</strong> fix the gaps, then start. Do not skip the weak ones.', '<strong>7 or fewer:</strong> go back to the lessons in the right-hand column. No real money yet.'])
           + callout('example', '<strong>Where it fails:</strong> a beautiful system document is not an edge. It makes you consistent, but only testing proves whether the system makes money. That is the point of the last two lessons.')
           + '<h2 id="notes">Write your capstone here</h2>'
           + notes('capstone-purpose', '1. Purpose and what would make me stop.', 3)
           + notes('capstone-budget', '2. Capital, satellite size, risk per trade, circuit-breaker.', 3)
           + notes('capstone-rules', '3. My three most important rules, in one sentence each.', 4)
           + notes('capstone-score', '4. My readiness score (out of 10) and the three items I will fix first.', 3)
           + key('A written system turns a bad day into a lookup instead of a decision. You are not trying to be right on that day; you are trying to follow the document.')
           + tryit('Finish the four boxes above, print the one-page plan from the Plan builder and keep both next to your screen. Then continue to the 30-day program.')
           + recap(['Pull every rule into one document of twelve sections.', 'Score yourself on ten written yes/no items before you risk real money.', 'A system makes you consistent; only testing shows whether it works.', 'Date every change and give a reason.']),
           [Q('What makes a rule "written" for the readiness check?', ['It is in your head', 'It is in your system document in testable words', 'A friend knows it', 'It is an indicator'], 1, 'Unwritten rules disappear on bad days.'),
            Q('You score 7 out of 10. What does the capstone say?', ['Start trading with real money', 'Go back to the lessons for the missing items, no real money yet', 'Increase risk', 'Skip testing'], 1, 'Gaps in the system show up first in your account.'),
            Q('What does a system document NOT prove?', ['That you follow rules', 'That the system makes money', 'That you have a plan', 'That your risk is defined'], 1, 'Only testing shows whether it has an edge.'),
            Q('How should you change your system?', ['Mid-session when it feels wrong', 'On the review day, with a date and a reason, one change at a time', 'After every loss', 'Whenever you like'], 1, 'Controlled changes keep your data meaningful.')])


def extensions(H):
    """Extra sections appended to the original lessons. Each goes just before the lesson's final "Your turn" box."""
    tbl, key, example, warn, ul, ol, callout, widget, notes = H.tbl, H.key, H.example, H.warn, H.ul, H.ol, H.callout, H.widget, H.notes
    ext = {}

    # ---- lesson 1: sample size and profit factor
    ss_rows = []
    for n in (20, 50, 100, 200, 500):
        ss_rows.append([str(n), f'±{196 * math.sqrt(.45 * .55 / n):.0f} points', f'±{1.5 * 1.96 / math.sqrt(n):.2f}R'])
    need = (1.96 * 1.5 / 0.2) ** 2
    ext['edge-and-expectancy'] = (
        '<h2 id="sample">How many trades before you can trust the numbers?</h2>'
        '<p>Your measured win rate and expectancy are <em>estimates</em>. The fewer trades behind them, the wider the uncertainty. The table shows the 95% margin of error around a measured 45% win rate and around a measured expectancy (assuming an average spread of about 1.5R between outcomes).</p>'
        + tbl(['Number of trades', 'Win rate uncertainty', 'Expectancy uncertainty'], ss_rows)
        + f'<p>After 20 trades, a measured 45% win rate could really be anywhere from about 23% to 67%. To distinguish a true +0.20R edge from zero with reasonable confidence, you need roughly {need:.0f} trades. That is why one good week proves nothing and why this course keeps pushing you to collect data before risking real money.</p>'
        '<h2 id="pf">Profit factor, in one line</h2>'
        '<p><strong>Profit factor</strong> = total of all winning trades divided by the total of all losing trades (both in R). Below 1.0 you lose money; around 1.3 to 1.5 after costs is a respectable result for a discretionary beginner system, and anything above 3 on a small sample usually means luck or overfitting. Always report it next to the number of trades.</p>'
        '<h2 id="mistakes-edge">Three common mistakes</h2>'
        + ul(['<strong>Measuring in dollars.</strong> A $50 win after risking $5 and a $50 win after risking $50 are very different trades. Use R.',
              '<strong>Ignoring costs.</strong> A gross +0.15R edge can be net negative (lesson 4).',
              '<strong>Cherry-picking trades.</strong> If you skip "bad" trades when you calculate, you are measuring your hindsight, not your system.']))

    # ---- lesson 2: portfolio heat and sizing recipes
    ext['risk-and-position-sizing'] = (
        '<h2 id="recipes">Three sizing recipes</h2>'
        + tbl(['Method', 'How it works', 'Good for', 'Watch out for'],
              [['Fixed fractional', 'Risk the same % of the account on every trade (for example 1%)', 'Most beginners. Position size shrinks after losses and grows after wins.', 'It grows risk in dollars after wins, so review before raising %.'], ['Fixed dollar', 'Risk the same dollars every trade', 'Very small accounts, strict simplicity', 'Risk % rises as the account shrinks, which is the wrong direction.'], ['Volatility-adjusted', 'Stop from ATR; size from the stop (lesson 8)', 'Anyone trading several coins', 'Needs the ATR calculation each trade.']])
        + '<h2 id="heat">Portfolio heat and correlation</h2>'
        '<p>If you hold three trades at 1% risk each, you do not risk 1%; you risk <strong>3% at the same time</strong>. That is your <em>portfolio heat</em>. It gets worse because crypto coins are strongly correlated: when Bitcoin drops, long positions in ETH, SOL and most altcoins usually fall together, so three longs behave like one large long.</p>'
        + tbl(['Open trades', 'Risk each', 'Heat if independent', 'Heat if they all fall together'], [['1 long (BTC)', '1%', '1%', '1%'], ['3 longs (BTC, ETH, SOL)', '1%', '3%', '3% and likely all at once'], ['5 longs in altcoins', '1%', '5%', '5%, plus larger gaps than BTC']])
        + '<p>A simple rule: <strong>cap total open risk at 3%</strong> (or whatever your plan says), and count highly correlated positions as a single trade. If you want a second long, you need to close part of the first or cut each position\'s risk.</p>'
        + key('Risk per trade is not the same as risk at one time. Always add up the stops of everything that is open.'))

    # ---- lesson 3: a full sample plan
    ext['trading-plan'] = (
        '<h2 id="sample-plan">A complete sample plan (made-up, for the level of detail)</h2>'
        + tbl(['#', 'Decision', 'Sara\'s answer'],
              [['1', 'Markets', 'BTC and ETH perpetuals on one exchange. No new coins, no coin with less than a given daily volume.'], ['2', 'Timeframes', 'Bias: 4-hour. Entry: 1-hour. Check at 08:00 and 20:00.'], ['3', 'Sessions and trade limits', 'Maximum 3 trades a day and 2 open at once. No trades in the hour around scheduled macro news.'], ['4', 'Setups', 'Trend pullback and breakout retest only. Range reaction is paper-only until tested.'], ['5', 'Entry', 'A 1-hour candle closes back above the 20-period moving average with the 4-hour structure up (two higher highs and two higher lows).'], ['6', 'Stop', 'Below the last 1-hour swing low, or 1.5× ATR, whichever is farther. Placed as an order on the exchange.'], ['7', 'Targets', 'Half at 1.5R, the rest on a structure trail. Never widen the stop.'], ['8', 'Risk', '0.5% per trade, total open risk 1.5%, daily limit -1.5R, weekly -4R, circuit-breaker at -8% from the peak.'], ['9', 'Review', 'Journal every trade the same day. Weekly review Sunday. One rule change a month at most.']])
        + '<p>Notice what the sample does: every line can be answered with yes or no, a number or a level. Where yours uses words like "maybe", "feel" or "usually", rewrite them. Notice also that the plan includes what <em>not</em> to do. Most of a plan\'s value is in the things it forbids.</p>')

    # ---- lesson 7: pre-session
    ext['pre-session-routine'] = (
        '<h2 id="no-trade">No-trade days</h2>'
        '<p>A good trader has days where the plan says <strong>do nothing</strong>. Write the conditions for them ahead of time so you do not argue with yourself in the moment:</p>'
        + ul(['You hit your weekly loss limit or the circuit-breaker.', 'A scheduled high-impact event is inside your no-trade window.', 'You cannot name the market state (up, down, range, transition) in one word.', 'You slept badly, are ill, upset or distracted. Your error rate is higher; so is your risk.', 'The coin has abnormally wide spreads or thin depth compared with your normal.'])
        + '<h2 id="close">The session close</h2>'
        '<p>A routine is not complete until it has an end. Before you close the platform: (1) log every trade, including the ones you skipped; (2) check that every open position has its stop and target on the exchange; (3) write one sentence on whether you followed the plan; (4) close the charts. The last step matters, because staring at charts after the session is where the extra trades come from.</p>')

    # ---- lesson 8: journal fields and review
    ext['journal-and-review'] = (
        '<h2 id="fields">Fields that make a journal useful</h2>'
        + tbl(['Field', 'Why it matters'],
              [['Date, time, coin, direction', 'Finds time-of-day and coin patterns'], ['Setup name (from your playbooks)', 'Shows which setup earns and which leaks'], ['Entry, stop, target, size', 'Lets you verify risk was 1R as planned'], ['Intended and actual fill', 'Measures slippage'], ['Result in R, after costs', 'The one number that compares trades'], ['Followed the plan? (yes/no)', 'Separates mistakes from bad luck (lesson 17)'], ['Mood before entry (1 word)', 'Shows what your emotions cost'], ['Screenshot of the chart', 'Review is far better with the picture']])
        + '<h2 id="weekly">The weekly review in seven questions</h2>'
        + ol(['How many trades did I take, and how many were in the plan?', 'What was my result in R, gross and after costs?', 'Which single trade cost me the most, and why?', 'Which rule did I break most often?', 'Which setup earned best and worst? (Does the sample justify a conclusion?)', 'Did my mood affect my entries? Which one?', 'What is the one thing I will change, if anything?'])
        + '<p>Write the answers in a few lines. The point is the habit, not an essay. Compare month to month with the <a href="#tool-journal">Edge Report</a>: it automates the counting so you can spend the time on the thinking.</p>')

    # ---- lesson 9: psychology
    ext['psychology-rules'] = (
        '<h2 id="tilt">The tilt scale</h2>'
        '<p>Tilt is when emotion, not the plan, is placing your trades. Rate yourself before each session from 1 to 5, and agree the action in advance:</p>'
        + tbl(['Level', 'How it feels', 'Action'],
              [['1', 'Calm, curious, ready to follow rules', 'Trade as planned'], ['2', 'Slightly irritated or bored', 'Trade, but half size and re-read your plan'], ['3', 'Frustrated, thinking about the last loss', 'Paper trade only, or stop for the day'], ['4', 'Angry, wanting revenge, "one more trade"', 'Close the platform for 24 hours'], ['5', 'Sleepless, anxious, checking the price all night', 'Take a break from trading and talk to a trusted person']])
        + '<h2 id="cool">A 10-minute cooling-off protocol</h2>'
        + ol(['Close the chart. Stand up and move away from the screen.', 'Drink water, walk or breathe slowly for ten minutes.', 'Write the last trade in the journal in neutral language.', 'Re-read your plan. Ask: does the next trade I want come from the plan?', 'If not, you are finished for the session.'])
        + '<h2 id="precommit">Make the right behaviour automatic</h2>'
        + ul(['<strong>Place stops and targets as real orders</strong> so you cannot move them in the heat of the moment.', '<strong>Use exchange tools:</strong> price alerts instead of staring at charts, and keep leverage settings low by default.', '<strong>Limit the feed.</strong> Mute trading groups during sessions; they create FOMO.', '<strong>Tell one person your rules.</strong> Accountability helps more than willpower.', '<strong>Protect sleep.</strong> Most large errors happen when tired.']))

    # ---- lesson 10: testing traps with computed luck table
    def p_ge(n, avg):
        # coin-flip system: win 50% of +1R, lose 50% of -1R. P(average R per trade >= avg)
        need_total = avg * n
        tot = 0.0
        for w in range(n + 1):
            if 2 * w - n >= need_total - 1e-9:
                tot += math.comb(n, w) / 2 ** n
        return tot

    luck_rows = []
    for n in (10, 20, 30, 50, 100):
        p = p_ge(n, 0.2)
        luck_rows.append([str(n), f'{100 * p:.0f}%', f'{100 * (1 - (1 - p) ** 20):.0f}%'])
    ext['test-before-you-trade'] = (
        '<h2 id="luck">Why small samples fool everyone</h2>'
        '<p>Imagine a "strategy" that is a pure coin flip: it wins 1R half the time and loses 1R half the time. Its true expectancy is exactly zero. How often will it <em>look</em> like a +0.2R edge in a short test? The table is exact.</p>'
        + tbl(['Number of trades tested', 'Chance a zero-edge system shows at least +0.2R per trade', 'Chance at least one of 20 such systems does'], luck_rows)
        + '<p>On 20 trades, about one in three useless systems will look good, and if you try twenty ideas, at least one will almost certainly look like a winner. That is how traders "find" strategies that vanish the moment they use real money.</p>'
        '<h2 id="traps">The five traps</h2>'
        + ul(['<strong>Overfitting:</strong> tuning settings until the past looks perfect. The more knobs, the more fiction.', '<strong>Look-ahead bias:</strong> using information in the test that you would not have had at the time (for example the close of a candle that was still open at entry).', '<strong>Survivorship bias:</strong> testing only coins that still exist and are popular today.', '<strong>Ignoring costs and slippage:</strong> especially on small stops (lesson 4).', '<strong>Testing on too short a period:</strong> a test that contains only a bull run tells you how the system behaves in a bull run.'])
        + '<h2 id="walk">A cleaner method</h2>'
        + ol(['Write the rules fully before you test. No changes after seeing results.', 'Split the data: build on the first 70%, then test once on the last 30% you never touched.', 'Test several coins and several periods, including a falling market and a sideways one.', 'Include fees, a realistic slippage and funding.', 'Require at least 100 trades before you believe any number.', 'Then paper trade it forward for a month. Backtests are a filter; forward results are evidence.'])
        + '<p>The CryptoBolt <a href="crypto-backtester">backtester</a> includes an automatic out-of-sample split and a Monte Carlo view for exactly this reason.</p>')

    # ---- playbooks: checklist, typical errors, what to log
    def playbook_ext(name, checks, errors, log, state_fit):
        return ('<h2 id="pb-check">Pre-trade checklist: ' + name + '</h2><p>Print it or copy it into your notes. If any answer is "no", there is no trade.</p>' + ol(checks)
                + '<h2 id="pb-errors">How traders usually get it wrong</h2>' + ul(errors)
                + '<h2 id="pb-log">What to log every time</h2>' + ul(log)
                + '<h2 id="pb-state">When it fits and when it does not</h2><p>' + state_fit + ' The market-state labels come from <a href="#market-structure-and-volatility">the structure lesson</a>, and the exit rules from <a href="#trade-management">trade management</a>. Test any change to either one separately.</p>')

    ext['playbook-trend-pullback'] = playbook_ext(
        'trend pullback',
        ['Is the higher-timeframe structure clearly up (or down) by my written definition?', 'Did price pull back into the area I defined before the session?', 'Is the pullback calmer and smaller than the move that came before it?', 'Is there a candle that closed back in the trend direction?', 'Is the stop beyond the pullback low (or high), with the position sized so a stop costs 1R?', 'Is the first target at least 1R away after costs?', 'Is there no major news in my no-trade window?'],
        ['<strong>Buying every dip.</strong> Without a defined area and a trend definition, every dip looks like an opportunity.', '<strong>Calling a reversal a pullback.</strong> If the pullback breaks the last swing low, the trend has changed. The stop is there to tell you so.', '<strong>Entering before the candle closes.</strong> The close is the confirmation; the wick is just noise.', '<strong>Stops that are too tight</strong> inside normal volatility. Check the ATR rule from the structure lesson.'],
        ['The reference area used (breakout level, moving average, or 50% retracement), so you can later compare which works best.', 'How deep the pullback was relative to the prior move.', 'Whether the entry candle closed in your favour on the first try or after several attempts.'],
        'It fits clear trends with orderly pauses. It does not fit tight, choppy ranges or the first minutes after a news shock.')
    ext['playbook-range-reaction'] = playbook_ext(
        'range reaction',
        ['Are there at least two clear touches on each side, and is the range wide enough that the costs stay under 0.15R?', 'Am I trading near an edge, not the middle?', 'Is volatility flat or falling (no big expansion into the edge)?', 'Did price wick beyond the edge and close back inside, or print a clear rejection candle?', 'Is the stop just beyond the wick, sized for 1R?', 'Is the first target the middle of the range, with at least 1R to it?', 'Have I counted how many times this edge has already been touched? (Three or more makes it weaker.)'],
        ['<strong>Trading the touch.</strong> A touch alone is not a signal; you need the reaction.', '<strong>Fading a range that is about to break.</strong> Rising volume into an edge, or ever-tighter highs and lows, is the warning.', '<strong>Using a range that is too narrow.</strong> After fees and slippage nothing is left.', '<strong>Holding after the close outside the range.</strong> That is the failure the stop exists for; do not move it.'],
        ['The number of touches on the edge you traded.', 'Whether volume was rising or falling into the edge.', 'How far the first target was in R, after costs.'],
        'It fits sideways markets with obvious edges. It does not fit trending markets, or coins where the range has been "tested" many times.')
    ext['playbook-breakout-retest'] = playbook_ext(
        'breakout and retest',
        ['Is the level clear, and has it held for a meaningful time?', 'Did a candle close decisively beyond it (not just a wick)?', 'Was volume higher than usual on the break?', 'Did price return to the level and hold it as new support (or resistance)?', 'Did a candle close in the breakout direction after the retest?', 'Is the stop back inside the old range, past the retest low or high, sized for 1R?', 'Is this a liquid hour? (Weekends and thin hours produce many fakes.)'],
        ['<strong>Chasing the first candle.</strong> If there is no retest, there is no trade.', '<strong>Calling a wick a break.</strong> You need the close beyond the level.', '<strong>Hoping the retest will hold.</strong> Wait for the candle that confirms it.', '<strong>Targets set by hope.</strong> Use the projected height of the range or the next real level, and compute the reward-to-risk before entry.'],
        ['Whether there was a retest and how long it took.', 'Volume on the breakout versus the recent average.', 'The time of day and the day of the week.'],
        'It fits levels that have held for weeks and markets with healthy liquidity. It does not fit weekends or breakouts right into major news.')

    ext['thirty-day-program'] = ('<h2 id="finish">', (
        '<h2 id="fit">Where the extra lessons fit into your 30 days</h2>'
        + tbl(['Days', 'Add this to the day\'s work', 'Lesson'],
              [['1 to 2', 'Lock down your accounts and write down the security checklist items you still need.', '20'], ['3 to 4', 'Write your daily limit, weekly limit and circuit-breaker. Compute the cost in R of your typical stop.', '3, 4'], ['5 to 7', 'Choose a style and timeframe, write your leverage rule (liquidation at least 3x the stop), and run the readiness check.', '6, 10, 24'], ['8 to 10', 'Define market states in your plan before marking playbook examples.', '8'], ['13 to 15', 'Include slippage, fees and funding in the backtest. Test one management rule at a time.', '4, 14, 19'], ['16 to 28', 'Run a post-mortem on every loss bigger than -1R and every rule-breaking win. Set your event rules.', '17, 23'], ['29 to 30', 'Compute your net result, export records and set your trading budget and transfer rule.', '21, 22']])
        + '<h2 id="scorecard">The weekly scorecard</h2><p>Fill this in at every weekly review (days 7, 15, 22 and 29). Numbers, not feelings.</p>'
        + tbl(['Metric', 'Pass level for going live at a quarter of planned risk'], [['Number of paper trades', 'At least 30 in total, ideally 50'], ['Rule adherence', 'Above 90%, and no day above the daily loss limit'], ['Expectancy after costs', 'Above zero in R, with profit factor above about 1.2'], ['Worst drawdown in the period', 'Inside your circuit-breaker'], ['Biggest mistake this week', 'Named, with the rule that fixes it'], ['Tilt level on your worst day', 'Handled by the cooling-off protocol, no revenge trades']])
        + '<p>Passing is permission to go live at a quarter of planned risk for a month, not proof of profit. Failing is useful data. Either way, repeat the cycle with one change.</p>'))
    return ext


ORDER = [
    ('edge-and-expectancy', 'Edge and risk'), ('risk-and-position-sizing', 'Edge and risk'), ('drawdown-and-ruin', 'Edge and risk'), ('hidden-costs', 'Edge and risk'),
    ('perps-funding-open-interest', 'How crypto markets work'), ('leverage-and-liquidation', 'How crypto markets work'), ('order-book-and-liquidity', 'How crypto markets work'), ('market-structure-and-volatility', 'How crypto markets work'),
    ('trading-plan', 'Your system'), ('timeframe-and-style', 'Your system'), ('playbook-trend-pullback', 'Your system'), ('playbook-range-reaction', 'Your system'), ('playbook-breakout-retest', 'Your system'), ('trade-management', 'Your system'), ('pre-session-routine', 'Your system'),
    ('journal-and-review', 'Discipline and proof'), ('trade-post-mortems', 'Discipline and proof'), ('psychology-rules', 'Discipline and proof'), ('test-before-you-trade', 'Discipline and proof'),
    ('security-and-scams', 'Staying safe and in business'), ('records-and-taxes-basics', 'Staying safe and in business'), ('core-and-satellite', 'Staying safe and in business'), ('news-and-cycles', 'Staying safe and in business'),
    ('capstone-system-document', 'Finish'), ('thirty-day-program', 'Finish'),
]