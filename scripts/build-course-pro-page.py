#!/usr/bin/env python3
"""Generate the two Trading Course Pro pages from the ebook.html shell (head, nav, footer, styles):

  trading-course-pro.html  public sales page (indexable)
  course-pro.html          the account-gated player (noindex; lessons are loaded from Supabase)

  python3 scripts/build-course-pro-page.py

Re-run after changing ebook.html's nav/footer so the pages stay in sync. Idempotent.
"""
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from course_pro_content import LESSONS  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = open(ROOT / 'ebook.html', encoding='utf-8', newline='').read()
NL = '\r\n' if '\r\n' in SRC else '\n'
SRC = SRC.replace('\r\n', '\n')
head0, rest = SRC.split('<main id="main" tabindex="-1">', 1)
_, tail0 = rest.split('</main>', 1)

N_LESSONS = len(LESSONS)
N_QUIZ = sum(len(L['quiz']) for L in LESSONS)
N_PREVIEW = sum(1 for L in LESSONS if L['preview'])
N_MODULES = len({L['group'] for L in LESSONS})
HOURS = round(sum(L['minutes'] for L in LESSONS) / 60)
SALES = 'https://cryptobolt.io/trading-course-pro'
PLAYER = 'https://cryptobolt.io/course-pro'
OGT = 'Trading Course Pro: build a plan you can test'
OGD = f'{N_LESSONS} lessons in {N_MODULES} modules, a trade journal that finds your leaks, a risk simulator, a plan builder and a certificate of completion. $6 one-time. 2 free lessons.'
DESC = f'{N_LESSONS} lessons, a trade journal, risk simulator, plan builder and certificate of completion in your CryptoBolt account. $6 one-time. 2 free lessons.'
ALT = 'Trading Course Pro cover with the text Build a plan you can test'

faq = [
    ('How does the course work?', f'It is an online course inside your free CryptoBolt account: {N_LESSONS} lessons in {N_MODULES} modules (about {HOURS} hours of study) with worked examples and annotated charts, {N_QUIZ} quiz questions, interactive calculators, and a toolkit of three tools: a trade journal with an Edge Report, a risk simulator and a plan builder. When every lesson is complete you can download a Certificate of Completion. Your progress, notes and trades are saved to your account. It works on your phone or computer, any time.'),
    ('What is the Edge Report?', 'It is a feature of the trade journal. You log each trade in R. After 10 trades it compares your setups, moods, weekdays and rule-breaking, and tells you in plain English where your results leak, for example which setup loses money, or what happens to your results when you break a rule. It also checks whether you behave differently after a losing streak.'),
    ('What do I get when I finish?', f'A written trading plan and system document, three playbooks you have defined and tested on paper, a journal with your own data, a day-by-day 30-day testing program, and a Certificate of Completion (image and PDF, with a With Distinction version for a {90}% or higher quiz average). The certificate shows that you finished an educational course. It is not a professional qualification.'),
    ('Is my journal private?', 'Yes. Your trades and notes are stored in your account and protected by database access rules so that only you can read them. Other students and the public cannot.'),
    ('How do I get access after paying?', 'Create a free CryptoBolt account, send an order request with your account email, and pay using the details we reply with. As soon as the payment is confirmed we switch access on for your account, and every lesson unlocks the next time you open the course page. No download, no code to type.'),
    ('Can I try it first?', f'Yes. {N_PREVIEW} lessons are free previews: the maths of an edge and risk and position sizing. Sign in or not, you can open them and judge the quality before you pay.'),
    ('Is this a signal service or does it tell me what to buy?', 'No. It gives no signals, no price predictions and no profit promises. It teaches the process: measuring an edge, sizing risk, writing a plan, testing it and keeping honest records.'),
    ('I already did the free course. Is this different?', 'Yes. The free course explains what trading is: charts, order types, fees, leverage and risk. Trading Course Pro turns that into a process, with expectancy maths, a plan saved to your account, three playbooks you can test, a journal method and a day-by-day 30-day program.'),
    ('Do I need a paid tool or an exchange account?', 'No. The course uses the free CryptoBolt calculators, paper trading and backtester. You never need to deposit money anywhere to complete it.'),
    ('Will I make money after finishing it?', 'No course can promise that, and most people who trade lose money. The course is designed to help you find out, with evidence and on paper first, whether an idea is worth risking real money on.'),
    ('How do I pay, and is it safe?', 'We reply personally to your order request with the payment methods available for your country. Only use details sent in reply to your own request to info@cryptobolt.io, and never send money to anyone who contacts you first.'),
    ('What if something goes wrong?', 'If you paid and a lesson does not unlock, email info@cryptobolt.io with your account email and we will fix it.'),
]


def rewrite_head(head, *, url, title, desc, ogt, ogd, noindex, ld_blocks, extra_css=''):
    head = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', head, flags=re.S)
    head = re.sub(r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + desc + m.group(2), head, count=1)
    kw = ('trading course, trading course for beginners, crypto trading course, trading plan, position sizing course, '
          'trading journal, risk management course, expectancy trading, how to build a trading plan, online trading course')
    head = re.sub(r'(<meta name="keywords" content=")[^"]*(")', lambda m: m.group(1) + kw + m.group(2), head, count=1)
    head = head.replace('https://cryptobolt.io/md/ebook.md', url.replace('cryptobolt.io/', 'cryptobolt.io/md/') + '.md')
    head = head.replace('https://cryptobolt.io/ebook', url)
    head = head.replace('https://cryptobolt.io/assets/og/ebook.png', 'https://cryptobolt.io/assets/og/trading-course-pro.png')
    for pat in ('og:title', 'twitter:title'):
        head = re.sub(rf'(<meta (?:property|name)="{pat}" content=")[^"]*(")', lambda m: m.group(1) + ogt + m.group(2), head)
    for pat in ('og:description', 'twitter:description'):
        head = re.sub(rf'(<meta (?:property|name)="{pat}" content=")[^"]*(")', lambda m: m.group(1) + ogd + m.group(2), head)
    for pat in ('og:image:alt', 'twitter:image:alt'):
        head = re.sub(rf'(<meta (?:property|name)="{pat}" content=")[^"]*(")', lambda m: m.group(1) + ALT + m.group(2), head)
    if noindex:
        head = re.sub(r'(<meta name="robots" content=")[^"]*(")', lambda m: m.group(1) + 'noindex, follow' + m.group(2), head, count=1)
        head = re.sub(r'\s*<link rel="alternate" type="text/markdown"[^>]*>', '', head)
    head = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', lambda m: m.group(0) if '"@type": "Organization"' in m.group(0) else '', head, flags=re.S)
    ld_html = ''.join(f'\n    <script type="application/ld+json">\n    {json.dumps(b, ensure_ascii=False)}\n    </script>' for b in ld_blocks)
    head = head.replace('<link rel="preload" href="/assets/fonts/inter-latin-wght.woff2"', ld_html + '\n\n    <link rel="preload" href="/assets/fonts/inter-latin-wght.woff2"', 1)
    if extra_css:
        head = head.replace('        .eb-sticky { display: none; }', extra_css + '        .eb-sticky { display: none; }', 1)
    return head


# ====================================================================== sales page
sales_ld = [
    {"@context": "https://schema.org", "@type": "WebPage", "url": SALES, "name": OGT, "isPartOf": {"@type": "WebSite", "name": "CryptoBolt", "url": "https://cryptobolt.io/"}},
    {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "CryptoBolt", "item": "https://cryptobolt.io/"},
        {"@type": "ListItem", "position": 2, "name": "Free course", "item": "https://cryptobolt.io/trading-course"},
        {"@type": "ListItem", "position": 3, "name": "Trading Course Pro", "item": SALES}]},
    {"@context": "https://schema.org", "@type": "Product", "name": "Trading Course Pro", "url": SALES,
     "image": "https://cryptobolt.io/assets/ebook/trading-course-pro-cover.png", "sku": "trading-course-pro-online",
     "description": f"An {N_LESSONS}-lesson online trading course for beginners inside a CryptoBolt account: expectancy and drawdown maths, costs, perpetual futures, funding, liquidation, order books, market structure, a written trading plan, three testable playbooks, trade management, journaling, psychology, security, records, testing before trading, a 30-day program and a certificate of completion. Education only.",
     "brand": {"@type": "Brand", "name": "CryptoBolt"},
     "offers": {"@type": "Offer", "url": SALES, "price": "6.00", "priceCurrency": "USD", "availability": "https://schema.org/InStock",
                "itemCondition": "https://schema.org/NewCondition", "seller": {"@id": "https://cryptobolt.io/#organization"}}},
    {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]},
]

groups = []
for L in LESSONS:
    g = next((x for x in groups if x[0] == L['group']), None)
    if not g:
        g = (L['group'], [])
        groups.append(g)
    g[1].append(L)
part_cards = ''
n = 0
for name, items in groups:
    lis = ''
    for L in items:
        n += 1
        tag = ' <small style="color:var(--mk-green)">(free preview)</small>' if L['preview'] else ''
        lis += f'<li>{L["title"]}{tag}</li>'
    part_cards += f'<article class="eb-part"><span class="eb-pt">{len(items)} lessons</span><h3>{name}</h3><ol start="{n - len(items) + 1}">{lis}</ol></article>'

compare = [
    ('Format', 'Online lessons, free', 'Online lessons in your account, with saved progress'),
    ('Teaches', 'What trading is: charts, order types, fees, leverage, risk', 'How to run it: expectancy, drawdowns, costs, sizing, plan, playbooks, management, journal, testing'),
    ('Length', '12 short lessons', f'{N_LESSONS} lessons, about {HOURS} hours'),
    ('Tools', 'Calculators inside the lessons', 'Trade journal with Edge Report, risk simulator on your own numbers, plan builder with printable plan and checklist'),
    ('Practice', 'Quiz after each lesson, completion certificate', f'{N_QUIZ} quiz questions, annotated win-and-fail charts, saved notes, certificate of completion with a With Distinction level'),
    ('Crypto mechanics', 'Leverage and fees at an introductory level', 'Perpetual futures, funding, open interest, liquidation maths, order books, security and records'),
    ('Plan', 'A first-30-days orientation', 'A day-by-day 30-day testing program with pass/fail criteria'),
    ('Price', 'Free', '$6 one-time'),
]
cmp_rows = ''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a, b, c in compare)
faq_html = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in faq)
A = 'style="color:var(--mk-cyan)"'

sales_body = f'''<main id="main" tabindex="-1">

<header class="mk-fhero">
    <span class="mk-eyebrow">Trading Course Pro</span>
    <h1>Build a trading plan you can actually test.</h1>
    <p>An online course for beginners who are done guessing. {N_LESSONS} lessons that take you from the maths of an edge to a tested, written system: measure an edge, size every trade, understand how crypto markets really work, and use tools that run on <em>your own trades</em>. Finish with a certificate. $6, one time.</p>
    <div class="eb-actions" style="justify-content:flex-start;margin-top:28px;">
        <a href="course-pro" class="mk-btn mk-btn-ghost">Try 2 lessons free</a>
        <a href="contact?topic=course" class="mk-btn mk-btn-primary">Order for $6</a>
    </div>
</header>

<section class="mk-section" id="course-pro" style="padding-top:0;">
    <div class="eb-hero-grid">
        <div class="eb-cover">
            <img src="assets/ebook/trading-course-pro-cover.png" srcset="assets/ebook/trading-course-pro-cover-400.png 400w, assets/ebook/trading-course-pro-cover.png 800w" sizes="(max-width: 860px) 300px, 340px" width="800" height="1200" alt="Trading Course Pro cover">
            <span class="eb-badge">ONLINE COURSE</span>
        </div>
        <article class="eb-card" aria-labelledby="cp-h">
            <span class="mk-eyebrow">CryptoBolt &middot; Edition 1</span>
            <h2 id="cp-h" class="eb-title">Trading Course Pro</h2>
            <p class="eb-sub">The step after the free course: turn what you know about trading into a process you can measure, test and follow.</p>
            <div class="eb-stats">
                <div class="eb-stat"><b>{N_LESSONS}</b><span>lessons</span></div>
                <div class="eb-stat"><b>~{HOURS}h</b><span>of study</span></div>
                <div class="eb-stat"><b>{N_QUIZ}</b><span>quiz questions</span></div>
                <div class="eb-stat"><b>3</b><span>pro tools</span></div>
            </div>
            <h3 class="cp-gets">What you get</h3>
            <ul class="eb-list">
                <li><strong>{N_LESSONS} lessons in {N_MODULES} modules:</strong> edge and risk, how crypto markets work, your system, discipline and proof, staying safe, and a finishing capstone.</li>
                <li><strong>Know your numbers before every trade:</strong> expectancy in R, drawdown and losing-streak odds, the real cost of fees and funding, and your liquidation price.</li>
                <li><strong>Understand the market you trade:</strong> perpetual futures, funding rates, open interest, order books, slippage, market structure and volatility.</li>
                <li><strong>A written, testable plan:</strong> a nine-point trading plan, three playbooks drawn working and failing on annotated charts, and trade-management rules.</li>
                <li><strong>Only in Pro:</strong> a trade journal with an Edge Report that finds <em>your</em> leaks, a risk simulator on your own numbers, and a printable plan builder.</li>
                <li><strong>Protect yourself:</strong> a security and scam checklist, records and tax basics, and a trading budget with rules for when not to trade.</li>
                <li><strong>A Certificate of Completion</strong> you can download as an image or PDF and share, with a With Distinction level.</li>
            </ul>
            <p class="eb-note" style="margin:0 0 14px;"><strong>The result:</strong> a plan you wrote, a setup you tested on paper, a journal full of your own data and a clear yes or no on whether your idea is worth real money. No signals, no profit promises.</p>
            <p style="font-size:30px;font-weight:800;margin:0 0 14px;">$6 <small style="font-size:12px;font-weight:500;color:var(--mk-text-dim);">one-time &middot; lifetime access to this edition</small></p>
            <div class="eb-actions">
                <a href="contact?topic=course" class="mk-btn mk-btn-primary">Order Trading Course Pro</a>
                <a href="course-pro" class="mk-btn mk-btn-ghost">Try 2 lessons free</a>
            </div>
            <p class="eb-note">Already bought it? <a href="course-pro" {A}>Open your course</a>. Education only: no signals, no predictions, no profit promises. Most people who trade lose money.</p>
        </article>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">Benefits</span><h2>After this course you will be able to</h2></div>
    <div class="eb-parts">
        <article class="eb-part"><span class="eb-pt">Measure</span><h3>Tell if an idea has an edge</h3><p style="line-height:1.65;margin:0;">Compute expectancy in R after fees, slippage and funding, and know how many trades you need before a result means anything.</p></article>
        <article class="eb-part"><span class="eb-pt">Survive</span><h3>Size every trade from the stop</h3><p style="line-height:1.65;margin:0;">Set risk per trade, daily and weekly limits and a circuit-breaker, and keep your liquidation price far behind your stop.</p></article>
        <article class="eb-part"><span class="eb-pt">Understand</span><h3>Read the market you trade</h3><p style="line-height:1.65;margin:0;">Use funding, open interest, order-book depth and ATR to decide how much risk to take, instead of guessing.</p></article>
        <article class="eb-part"><span class="eb-pt">Execute</span><h3>Follow a written system</h3><p style="line-height:1.65;margin:0;">Trade three defined playbooks with clear entries, stops, targets and management, and a pre-session routine.</p></article>
        <article class="eb-part"><span class="eb-pt">Improve</span><h3>Learn from your own data</h3><p style="line-height:1.65;margin:0;">Journal in R, run weekly reviews and post-mortems, and let the Edge Report show which habit costs you most.</p></article>
        <article class="eb-part"><span class="eb-pt">Stay safe</span><h3>Avoid the losses that are not trading</h3><p style="line-height:1.65;margin:0;">Lock down accounts, spot scams, keep records and separate trading money from the money you live on.</p></article>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">Certificate</span><h2>Finish the course, get your certificate</h2></div>
    <div class="cp-certsec">
        <img src="assets/ebook/pro-certificate-sample.png" width="1000" height="707" loading="lazy" alt="Sample Certificate of Completion for Trading Course Pro with the name Your Name Here">
        <div>
            <p style="line-height:1.7;margin:0 0 10px;">Complete all {N_LESSONS} lessons and a certificate unlocks in your course page. Add your name, then download it as a PNG image or a PDF, print it, or share it on X or LinkedIn.</p>
            <ul class="eb-list"><li>Your name, completion date and a unique certificate ID.</li><li>The six skill areas you finished.</li><li><strong>With Distinction</strong> when your quiz average is 90% or higher.</li></ul>
            <p class="eb-disc" style="margin:0;">It shows you finished an educational course. It is not a professional qualification, an accreditation or financial advice.</p>
        </div>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">Only in Pro</span><h2>Most beginner courses explain risk. This one measures yours.</h2></div>
    <div class="eb-parts">
        <article class="eb-part"><span class="eb-pt">Journal and Edge Report</span><h3>It finds the leak in <em>your</em> trading</h3><p style="line-height:1.65;margin:0;">Log trades in R. You get your equity curve, drawdown and expectancy, then a plain-English report: which setup loses money, what your mood costs you, what happens when you break a rule, and whether you trade worse after a losing streak. Private to your account.</p></article>
        <article class="eb-part"><span class="eb-pt">Risk simulator</span><h3>800 possible futures, on your numbers</h3><p style="line-height:1.65;margin:0;">Load your real win rate and average win and loss, and see how likely a 30% drawdown is at your risk level before you risk real money. Change one setting and watch the odds move.</p></article>
        <article class="eb-part"><span class="eb-pt">Annotated charts</span><h3>Every playbook, working and failing</h3><p style="line-height:1.65;margin:0;">Trend pullback, range reaction and breakout retest are each drawn twice on candlestick charts: the setup working, and the same setup failing, with entry, stop and targets marked. You see the cost of being wrong before you trade it.</p></article>
        <article class="eb-part"><span class="eb-pt">Plan builder</span><h3>A one-page plan you can print</h3><p style="line-height:1.65;margin:0;">Answer nine decisions and get a printable plan with your risk in dollars, plus a live ten-point pre-trade checklist that says NO TRADE until every box is ticked.</p></article>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">Free course vs Pro</span><h2>What Pro adds</h2></div>
    <div class="eb-faq" style="max-width:860px;">
        <div style="overflow-x:auto;">
            <table class="cp-cmp">
                <thead><tr><th></th><th>Free course</th><th>Trading Course Pro</th></tr></thead>
                <tbody>{cmp_rows}</tbody>
            </table>
        </div>
        <p class="eb-disc" style="margin-top:4px;">Start with the <a href="trading-course" {A}>free 12-lesson course</a>. Take Pro when you want a structured way to test and follow a plan.</p>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">Inside</span><h2>{N_LESSONS} lessons, one process</h2></div>
    <div class="eb-parts">{part_cards}</div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">A taste</span><h2>The kind of maths you get</h2></div>
    <div class="eb-faq" style="max-width:760px;">
        <details open><summary>Why a 65% win rate can still lose money</summary><p>Trader B wins 65% of trades but only makes +0.5R on a win and loses -1R on a loss. Expectancy = 0.65 x 0.5 - 0.35 x 1 = -0.025R per trade, before fees. Trader C wins only 35% but makes +3R on a win: 0.35 x 3 - 0.65 x 1 = +0.40R. Lesson 1 shows how to compute this for your own trades, with a calculator, and how a cost of just 0.10R per trade changes the answer.</p></details>
        <details><summary>Why risk per trade matters more than the setup</summary><p>After ten losing trades in a row, an account risking 1% per trade still has about 90.4% of its money. At 10% risk per trade it has about 34.9%. Lesson 2 gives the full table, the recovery maths (a 50% loss needs a 100% gain) and a simulation of how often a positive-expectancy strategy still suffers a 30% drawdown.</p></details>
        <details><summary>Why 20x leverage with a 3% stop is a trap</summary><p>At 20x leverage an isolated long is liquidated roughly 4.5% below entry (1/20 = 5%, minus a 0.5% maintenance margin). With a 3% stop, liquidation is only 1.5 times as far away as your stop. A fast wick, slippage or a stop-market fill can carry the price through both. The leverage lesson gives a rule (liquidation at least 3 times as far as the stop), a table of maximum leverage for each stop distance, and a calculator.</p></details>
        <p class="eb-disc" style="margin-top:10px;">The first two lessons are free to open right now: <a href="course-pro" {A}>lesson 1</a> and <a href="course-pro?lesson=risk-and-position-sizing" {A}>lesson 2</a>.</p>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">How to order</span><h2>Four simple steps</h2></div>
    <div class="eb-steps">
        <div class="eb-step"><b>1</b><h3>Create a free account</h3><p>Sign up on the <a href="account" {A}>account page</a>. This is where your course will live.</p></div>
        <div class="eb-step"><b>2</b><h3>Send your request</h3><p>Use the <a href="contact?topic=course" {A}>contact form</a> (pre-selected) and include your account email.</p></div>
        <div class="eb-step"><b>3</b><h3>Pay</h3><p>We reply personally with the payment options available for your country.</p></div>
        <div class="eb-step"><b>4</b><h3>Lessons unlock</h3><p>Once payment is confirmed, we switch access on for your account. Open the <a href="course-pro" {A}>course page</a> and everything is there.</p></div>
    </div>
</section>

<section class="mk-section" style="padding-top:0;">
    <div class="mk-section-head"><span class="mk-eyebrow">FAQ</span><h2>Before you order</h2></div>
    <div class="eb-faq">{faq_html}</div>
</section>

<section class="mk-section" style="padding-top:0;">
    <p class="eb-disc">Trading Course Pro is for education only. It is not financial, investment, legal or tax advice, and crypto assets can lose all of their value. Leverage can lose more than you intended. Never trade with money you cannot afford to lose. See our <a href="terms" {A}>terms</a> and <a href="privacy" {A}>privacy policy</a>.</p>
</section>

<div class="eb-sticky"><div><b>$6 one-time</b><small>Online course</small></div><a href="contact?topic=course" class="mk-btn mk-btn-primary">Order now</a></div>

</main>'''

cmp_css = '''        .cp-cmp { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        .cp-cmp th, .cp-cmp td { border: 1px solid var(--mk-line); padding: 10px 12px; text-align: left; vertical-align: top; line-height: 1.5; }
        .cp-cmp thead th { background: var(--mk-surface); font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--mk-text-dim); }
        .cp-cmp tbody th { width: 18%; font-weight: 700; color: var(--mk-text); background: var(--mk-bg); }
        .cp-cmp td { color: var(--mk-text-dim); }
        .cp-cmp td:last-child { color: var(--mk-text); }
        .cp-gets { margin: 6px 0 8px; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--mk-cyan); }
        .cp-certsec { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 28px; align-items: center; max-width: 1000px; margin: 0 auto; }
        .cp-certsec img { width: 100%; height: auto; border-radius: 14px; border: 1px solid var(--mk-line); box-shadow: 0 18px 50px rgba(0,0,0,.45); }
        @media (max-width: 820px) { .cp-certsec { grid-template-columns: 1fr; } }
'''
sales_head = rewrite_head(head0, url=SALES, title='Trading Course Pro: Build a Plan You Can Test | CryptoBolt', desc=DESC, ogt=OGT, ogd=OGD,
                          noindex=False, ld_blocks=sales_ld, extra_css=cmp_css)
sales = sales_head + sales_body + tail0

# ====================================================================== player page
player_ld = [{"@context": "https://schema.org", "@type": "WebPage", "url": PLAYER, "name": "Trading Course Pro: your lessons"}]
player_head = rewrite_head(head0, url=PLAYER, title='Trading Course Pro: Your Lessons | CryptoBolt',
                           desc='Your Trading Course Pro lessons, quizzes and notes. Sign in to continue.', ogt='Trading Course Pro: your lessons',
                           ogd='Your Trading Course Pro lessons, quizzes and notes.', noindex=True, ld_blocks=player_ld)
player_head = player_head.replace('</head>', '    <link rel="stylesheet" href="css/course.css?v=20261115">\n    <link rel="stylesheet" href="css/course-pro.css?v=20261206">\n</head>', 1)
player_body = '''<main id="main" tabindex="-1">
<div class="cc-wrap">
<nav class="cc-crumbs" aria-label="Breadcrumb"><a href="/">CryptoBolt</a> <span aria-hidden="true">/</span> <a href="trading-course-pro">Trading Course Pro</a> <span aria-hidden="true">/</span> <span>Your lessons</span></nav>
<h1 class="cp-sr">Trading Course Pro: your lessons</h1>
<div id="cp-app" aria-live="polite"><div class="cp-box"><p>Loading course...</p></div></div>
<noscript><div class="cp-box"><p>The course needs JavaScript. Please enable it and reload this page.</p></div></noscript>
</div>
</main>'''
scripts = '<script src="js/vendor/supabase-2.118.0.min.js"></script>\n<script src="js/00-config.js?v=20261128"></script>\n<script src="js/course-pro-tools.js?v=20261129"></script>\n<script src="js/certificate-pro.js?v=20261206"></script>\n<script src="js/course-pro.js?v=20261206"></script>\n'
player_tail = tail0.replace('</body>', scripts + '</body>', 1)
player = player_head + player_body + player_tail


def write(name, text):
    with open(ROOT / name, 'w', encoding='utf-8', newline='') as f:
        f.write(text.replace('\n', NL))
    print('wrote', name, len(text) // 1024, 'KB')


write('trading-course-pro.html', sales)
write('course-pro.html', player)