// ---------- Trading Course Pro: toolkit (journal + edge report, risk simulator, plan builder) ----------
// Loaded after course-pro.js. Exposes window.CPTools.render(kind, host, api). Student data lives in Supabase
// (course_trades, course_notes) behind Row Level Security; see supabase/course-pro-journal.sql.
(function () {
    'use strict';

    const SETUPS = ['Trend pullback', 'Range reaction', 'Breakout retest', 'Other'];
    const MOODS = ['Calm', 'Confident', 'Anxious', 'Bored', 'FOMO', 'Angry / revenge'];
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // ---------- shared maths ----------
    const sum = (a) => a.reduce((s, x) => s + x, 0);
    const avg = (a) => (a.length ? sum(a) / a.length : 0);
    const sg = (n, d = 2) => (n >= 0 ? '+' : '-') + Math.abs(n).toFixed(d);
    const cls = (n) => (n > 0 ? 'cp-pos' : n < 0 ? 'cp-neg' : '');

    function stats(trades) {
        const r = trades.map((t) => Number(t.result_r));
        const wins = r.filter((x) => x > 0), losses = r.filter((x) => x < 0);
        let eq = 0, peak = 0, maxDD = 0, cur = 0, longest = 0;
        const curve = [0];
        r.forEach((x) => {
            eq += x; curve.push(eq);
            peak = Math.max(peak, eq); maxDD = Math.max(maxDD, peak - eq);
            cur = x < 0 ? cur + 1 : 0; longest = Math.max(longest, cur);
        });
        const grossW = sum(wins), grossL = Math.abs(sum(losses));
        return {
            n: r.length, total: sum(r), win: r.length ? wins.length / r.length : 0, avgWin: avg(wins), avgLoss: avg(losses.map(Math.abs)),
            exp: avg(r), pf: grossL ? grossW / grossL : (grossW ? Infinity : 0), maxDD, longest, curve,
            adherence: r.length ? trades.filter((t) => t.rules_ok).length / r.length : 0
        };
    }

    // ---------- Edge report: plain-English findings ----------
    function edgeReport(trades) {
        const out = [];
        const n = trades.length;
        if (n < 10) return [{ level: 'info', text: 'Log at least 10 trades to unlock your Edge Report. It compares your setups, moods, weekdays and rule-breaking to find where your results leak. You have ' + n + ' so far.' }];
        const S = stats(trades);
        const R = (x) => sg(x) + 'R';
        const grp = (keyFn, min) => {
            const m = {};
            trades.forEach((t) => { const k = keyFn(t); if (k) (m[k] = m[k] || []).push(t); });
            return Object.entries(m).filter(([, a]) => a.length >= min).map(([k, a]) => ({ k, n: a.length, e: avg(a.map((t) => Number(t.result_r))), a }));
        };
        out.push({ level: S.exp > 0 ? 'good' : 'bad', text: 'Overall expectancy: ' + R(S.exp) + ' per trade over ' + n + ' trades (win rate ' + Math.round(S.win * 100) + '%, average win ' + S.avgWin.toFixed(2) + 'R, average loss ' + S.avgLoss.toFixed(2) + 'R).' + (n < 30 ? ' This is a small sample, so treat everything below as a hint, not a verdict.' : '') });
        // rules
        const kept = trades.filter((t) => t.rules_ok), broke = trades.filter((t) => !t.rules_ok);
        if (broke.length >= 3 && kept.length >= 3) {
            const ek = avg(kept.map((t) => Number(t.result_r))), eb = avg(broke.map((t) => Number(t.result_r)));
            const without = sum(kept.map((t) => Number(t.result_r)));
            out.push({ level: eb < ek ? 'bad' : 'info', text: 'Rule-following is your biggest lever. Trades where you followed every rule averaged ' + R(ek) + ' (' + kept.length + ' trades). Trades where you broke a rule averaged ' + R(eb) + ' (' + broke.length + ' trades). Your total is ' + R(S.total) + '; without the rule-breaking trades it would have been ' + R(without) + '.' });
        } else if (broke.length === 0) {
            out.push({ level: 'good', text: 'You marked every trade as rules followed. If that is honest, excellent. If you are not sure, tighten the definition in your plan.' });
        }
        // setups
        const su = grp((t) => t.setup, 4).sort((a, b) => b.e - a.e);
        if (su.length >= 2) {
            const best = su[0], worst = su[su.length - 1];
            out.push({ level: worst.e < 0 ? 'warn' : 'info', text: 'By setup: "' + best.k + '" is your best (' + R(best.e) + ' over ' + best.n + ' trades) and "' + worst.k + '" is your weakest (' + R(worst.e) + ' over ' + worst.n + ' trades).' + (worst.e < 0 && best.e > 0 ? ' Consider pausing "' + worst.k + '" until you have studied why it leaks.' : '') });
        }
        // mood
        const mo = grp((t) => t.mood, 3).sort((a, b) => a.e - b.e);
        if (mo.length >= 2 && mo[0].e < S.exp - 0.4) {
            out.push({ level: 'warn', text: 'Your mood matters: trades taken when "' + mo[0].k + '" averaged ' + R(mo[0].e) + ' (' + mo[0].n + ' trades) against ' + R(S.exp) + ' overall. Make "' + mo[0].k + '" a Red day in your pre-session routine.' });
        }
        // weekday
        const wd = grp((t) => DAYS[new Date(t.traded_on + 'T12:00:00').getDay()], 4).sort((a, b) => a.e - b.e);
        if (wd.length >= 2 && wd[0].e < S.exp - 0.4) {
            out.push({ level: 'info', text: 'Weekday pattern: ' + wd[0].k + ' is your weakest day (' + R(wd[0].e) + ' over ' + wd[0].n + ' trades). It may be noise with this sample, but it is worth watching.' });
        }
        // oversized losses
        const big = trades.filter((t) => Number(t.result_r) < -1.3);
        if (big.length >= 2) {
            const extra = sum(big.map((t) => -1 - Number(t.result_r)));
            out.push({ level: 'bad', text: big.length + ' of your losses were bigger than -1.3R. If you had honoured your stop at -1R each time, you would have kept about ' + extra.toFixed(1) + 'R more. A stop that moves is not a stop.' });
        }
        // tilt: after 2+ losses in a row
        let streak = 0; const after = [];
        trades.forEach((t) => { if (streak >= 2) after.push(Number(t.result_r)); streak = Number(t.result_r) < 0 ? streak + 1 : 0; });
        if (after.length >= 4) {
            const ea = avg(after);
            if (ea < S.exp - 0.3) out.push({ level: 'warn', text: 'Tilt check: trades right after two or more losses in a row averaged ' + R(ea) + ' (' + after.length + ' trades) against ' + R(S.exp) + ' overall. Your cooldown rule (stop after 3 losses) would help here.' });
            else out.push({ level: 'good', text: 'Tilt check passed: after losing streaks your trades averaged ' + R(ea) + ', no worse than normal. Your composure is working.' });
        }
        out.push({ level: 'info', text: 'Longest losing streak: ' + S.longest + ' trades. Maximum drawdown: ' + S.maxDD.toFixed(1) + 'R. At 1% risk per trade that is about ' + S.maxDD.toFixed(1) + '% of the account.' });
        return out;
    }

    // ---------- sample data (never saved) ----------
    function sampleTrades() {
        let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const out = []; const base = new Date(); base.setDate(base.getDate() - 60);
        for (let i = 0; i < 44; i++) {
            const d = new Date(base); d.setDate(base.getDate() + Math.floor(i * 1.3));
            const setup = ['Trend pullback', 'Trend pullback', 'Range reaction', 'Breakout retest'][i % 4];
            const broke = rnd() < 0.27;
            let r;
            if (broke) r = rnd() < 0.7 ? -(1.4 + rnd() * 1.1) : 0.4;
            else if (setup === 'Trend pullback') r = rnd() < 0.52 ? 1.8 : -1;
            else if (setup === 'Range reaction') r = rnd() < 0.45 ? 1.5 : -1;
            else r = rnd() < 0.25 ? 2 : -1;
            out.push({ id: 's' + i, traded_on: d.toISOString().slice(0, 10), market: 'BTC', direction: 'long', setup, result_r: Math.round(r * 100) / 100, rules_ok: !broke, mood: broke ? (rnd() < 0.5 ? 'Angry / revenge' : 'FOMO') : (rnd() < 0.7 ? 'Calm' : 'Bored'), note: '' });
        }
        return out;
    }

    // ---------- SVG helpers ----------
    function equitySvg(curve) {
        const W = 600, H = 220, pl = 36, pr = 10, pt = 12, pb = 20;
        const lo = Math.min(0, ...curve) - 0.5, hi = Math.max(0, ...curve) + 0.5;
        const X = (i) => pl + (curve.length < 2 ? 0 : i / (curve.length - 1)) * (W - pl - pr);
        const Y = (v) => pt + (hi - v) / (hi - lo) * (H - pt - pb);
        const pts = curve.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
        const last = curve[curve.length - 1];
        return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="cp-svg" role="img" aria-label="Equity curve in R"><rect width="' + W + '" height="' + H + '" rx="12" fill="#0d1317" stroke="#25323a"/>' +
            '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#3a4a52" stroke-dasharray="5 5"/>' +
            '<text x="6" y="' + (Y(0) + 4).toFixed(1) + '" fill="#8da1a6" font-size="12">0R</text><text x="6" y="' + (Y(hi) + 12).toFixed(1) + '" fill="#8da1a6" font-size="12">' + hi.toFixed(0) + 'R</text><text x="6" y="' + (Y(lo) - 2).toFixed(1) + '" fill="#8da1a6" font-size="12">' + lo.toFixed(0) + 'R</text>' +
            '<polyline points="' + pts + '" fill="none" stroke="' + (last >= 0 ? '#14d38a' : '#ff6b6b') + '" stroke-width="2.4" stroke-linejoin="round"/>' +
            '<text x="' + (W - pr - 4) + '" y="' + (pt + 14) + '" fill="#e6f0ee" font-size="14" font-weight="700" text-anchor="end">Total ' + sg(last, 1) + 'R</text></svg>';
    }

    // ================================================================== JOURNAL
    async function journal(host, api) {
        const { client, user, esc } = api;
        let trades = [];
        let sample = false;
        const today = new Date().toISOString().slice(0, 10);

        async function load() {
            const { data, error } = await client.from('course_trades').select('id,traded_on,market,direction,setup,result_r,rules_ok,mood,note,created_at').eq('user_id', user.id).order('traded_on', { ascending: true }).order('created_at', { ascending: true }).limit(2000);
            if (error) throw error;
            trades = (data || []).map((t) => Object.assign({}, t, { result_r: Number(t.result_r) }));
        }

        function view() {
            const list = sample ? sampleTrades() : trades;
            const S = stats(list);
            const rep = edgeReport(list);
            const stat = (label, val, c) => '<div><span>' + label + '</span><b class="' + (c || '') + '">' + val + '</b></div>';
            const rows = list.slice().reverse().slice(0, 40).map((t) => '<tr><td>' + esc(t.traded_on) + '</td><td>' + esc(t.market) + ' ' + esc(t.direction) + '</td><td>' + esc(t.setup) + '</td><td class="' + cls(t.result_r) + '">' + sg(t.result_r) + 'R</td><td>' + (t.rules_ok ? 'Yes' : '<span class="cp-neg">No</span>') + '</td><td>' + esc(t.mood) + '</td>' + (sample ? '<td></td>' : '<td><button type="button" class="cp-link" data-del="' + esc(t.id) + '" aria-label="Delete trade">Delete</button></td>') + '</tr>').join('');
            host.innerHTML =
                '<div class="cp-tool-head"><span class="cp-kicker">Only in Trading Course Pro</span><h2 class="cp-title">Trade journal and Edge Report</h2><p class="cc-goal">Log every trade in R. The report finds <em>your</em> leaks: which setup, mood, weekday or rule-break is costing you, in plain English. Your data is private to your account.</p></div>' +
                (sample ? '<div class="cp-box cp-cert"><strong>Sample data.</strong> This is an invented journal so you can see the report. Nothing here is saved. <button type="button" class="cp-link" id="j-real">Back to my real journal</button></div>' : '') +
                (sample ? '' : '<form class="cp-jform" id="j-form"><div class="cp-grid">' +
                    '<label>Date<input type="date" id="j-date" value="' + today + '" max="' + today + '" required></label>' +
                    '<label>Market<input type="text" id="j-market" maxlength="24" placeholder="BTC" value="BTC"></label>' +
                    '<label>Direction<select id="j-dir"><option value="long">Long</option><option value="short">Short</option></select></label>' +
                    '<label>Setup<select id="j-setup">' + SETUPS.map((s) => '<option>' + s + '</option>').join('') + '</select></label>' +
                    '<label>Entry (optional)<input type="number" step="any" id="j-entry" inputmode="decimal"></label>' +
                    '<label>Stop (optional)<input type="number" step="any" id="j-stop" inputmode="decimal"></label>' +
                    '<label>Exit (optional)<input type="number" step="any" id="j-exit" inputmode="decimal"></label>' +
                    '<label>Result in R <small>(auto if entry, stop, exit are filled)</small><input type="number" step="0.01" id="j-r" inputmode="decimal" required></label>' +
                    '<label>Mood<select id="j-mood">' + MOODS.map((s) => '<option>' + s + '</option>').join('') + '</select></label>' +
                    '<label class="cp-check"><input type="checkbox" id="j-rules" checked> I followed every rule</label></div>' +
                    '<label>Note (optional)<input type="text" id="j-note" maxlength="400" placeholder="What did you learn?"></label>' +
                    '<p><button type="submit" class="mk-btn mk-btn-primary">Add trade</button> <span class="cp-saved" id="j-msg" role="status"></span></p></form>') +
                '<h3 class="cp-h3">Your numbers</h3>' +
                (S.n ? '<div class="cp-res">' + stat('Trades', S.n) + stat('Total', sg(S.total, 1) + 'R', cls(S.total)) + stat('Expectancy', sg(S.exp) + 'R', cls(S.exp)) + stat('Win rate', Math.round(S.win * 100) + '%') + stat('Avg win / loss', S.avgWin.toFixed(2) + 'R / ' + S.avgLoss.toFixed(2) + 'R') + stat('Profit factor', S.pf === Infinity ? 'n/a' : S.pf.toFixed(2)) + stat('Max drawdown', S.maxDD.toFixed(1) + 'R') + stat('Longest loss streak', S.longest) + stat('Rule adherence', Math.round(S.adherence * 100) + '%', S.adherence >= 0.9 ? 'cp-pos' : 'cp-neg') + '</div>' + equitySvg(S.curve)
                    : '<p class="cp-small">No trades yet. Add your first trade above (paper trades count), or <button type="button" class="cp-link" id="j-sample">see an example report with sample data</button>.</p>') +
                '<h3 class="cp-h3">Edge Report</h3><ul class="cp-report">' + rep.map((x) => '<li class="cp-r-' + x.level + '">' + esc(x.text) + '</li>').join('') + '</ul>' +
                (S.n && !sample ? '<p class="cp-small">Treat this as a set of hints, not a verdict: you need 100 or more trades before the numbers are reliable. <button type="button" class="cp-link" id="j-sample">See the sample report</button></p>' : '') +
                (S.n ? '<h3 class="cp-h3">Recent trades</h3><div class="mk-table-wrap"><table class="mk-table"><thead><tr><th>Date</th><th>Market</th><th>Setup</th><th>Result</th><th>Rules</th><th>Mood</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' + (sample ? '' : '<p><button type="button" class="mk-btn mk-btn-ghost" id="j-csv">Download CSV</button></p>') : '');
            bind();
        }

        function bind() {
            const q = (id) => host.querySelector(id);
            const smp = q('#j-sample'); if (smp) smp.addEventListener('click', () => { sample = true; view(); });
            const real = q('#j-real'); if (real) real.addEventListener('click', () => { sample = false; view(); });
            const form = q('#j-form');
            if (form) {
                const auto = () => {
                    const e = parseFloat(q('#j-entry').value), s = parseFloat(q('#j-stop').value), x = parseFloat(q('#j-exit').value);
                    if ([e, s, x].every(Number.isFinite) && e !== s) { const dir = q('#j-dir').value === 'short' ? -1 : 1; q('#j-r').value = (((x - e) * dir) / Math.abs(e - s)).toFixed(2); }
                };
                ['#j-entry', '#j-stop', '#j-exit', '#j-dir'].forEach((id) => q(id).addEventListener('input', auto));
                form.addEventListener('submit', async (ev) => {
                    ev.preventDefault();
                    const msg = q('#j-msg');
                    const r = parseFloat(q('#j-r').value);
                    if (!Number.isFinite(r) || Math.abs(r) > 50) { msg.textContent = 'Enter a result in R between -50 and 50.'; return; }
                    msg.textContent = 'Saving...';
                    const row = { user_id: user.id, course: 'pro', traded_on: q('#j-date').value || today, market: q('#j-market').value.trim().slice(0, 24), direction: q('#j-dir').value, setup: q('#j-setup').value, result_r: r, rules_ok: q('#j-rules').checked, mood: q('#j-mood').value, note: q('#j-note').value.trim().slice(0, 400) };
                    const { data, error } = await client.from('course_trades').insert(row).select('id,traded_on,market,direction,setup,result_r,rules_ok,mood,note,created_at').single();
                    if (error) { msg.textContent = 'Could not save: ' + error.message; return; }
                    trades.push(Object.assign({}, data, { result_r: Number(data.result_r) }));
                    trades.sort((a, b) => (a.traded_on < b.traded_on ? -1 : a.traded_on > b.traded_on ? 1 : 0));
                    view();
                    const m2 = host.querySelector('#j-msg'); if (m2) m2.textContent = 'Saved.';
                });
            }
            host.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
                if (!confirm('Delete this trade?')) return;
                const id = b.getAttribute('data-del');
                const { error } = await client.from('course_trades').delete().eq('id', id).eq('user_id', user.id);
                if (!error) { trades = trades.filter((t) => t.id !== id); view(); }
            }));
            const csv = q('#j-csv');
            if (csv) csv.addEventListener('click', () => {
                const head = 'date,market,direction,setup,result_r,rules_followed,mood,note';
                const body = trades.map((t) => [t.traded_on, t.market, t.direction, t.setup, t.result_r, t.rules_ok, t.mood, '"' + String(t.note || '').replace(/"/g, '""') + '"'].join(',')).join('\n');
                const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([head + '\n' + body], { type: 'text/csv' })); a.download = 'my-trading-journal.csv'; a.click();
            });
        }

        host.innerHTML = '<p class="cc-note">Loading your journal...</p>';
        try { await load(); view(); } catch (e) { host.innerHTML = '<div class="cp-box"><p>Could not load your journal. If you just got access, make sure supabase/course-pro-journal.sql has been run. (' + esc(e.message || e) + ')</p></div>'; }
        api.journalStats = () => stats(trades);
        api.getTrades = () => trades;
    }

    // ================================================================== SIMULATOR
    function simulate(p) {
        const runs = 800, n = p.n;
        const curves = [], finals = [], steps = Array.from({ length: n + 1 }, () => []);
        let dd30 = 0, below = 0;
        for (let k = 0; k < runs; k++) {
            let eq = 1, peak = 1, hit = false;
            const c = [1];
            steps[0].push(1);
            for (let i = 1; i <= n; i++) {
                eq *= 1 + p.risk * (Math.random() < p.win ? p.aw : -p.al);
                if (eq < 0.0001) eq = 0.0001;
                peak = Math.max(peak, eq);
                if (!hit && eq <= peak * 0.7) hit = true;
                c.push(eq); steps[i].push(eq);
            }
            if (hit) dd30++;
            if (eq < 1) below++;
            finals.push(eq);
            if (k < 20) curves.push(c);
        }
        finals.sort((a, b) => a - b);
        const pct = (q) => finals[Math.min(finals.length - 1, Math.floor(q * finals.length))];
        const median = steps.map((s) => { s.sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; });
        return { curves, median, p5: pct(0.05), p50: pct(0.5), p95: pct(0.95), dd30: dd30 / runs, below: below / runs };
    }

    function simSvg(res, n) {
        const W = 600, H = 280, pl = 40, pr = 10, pt = 10, pb = 22;
        const all = res.curves.flat().concat(res.median);
        const hi = Math.min(Math.max(...all) * 1.05, 6), lo = Math.max(Math.min(...all) * 0.95, 0);
        const X = (i) => pl + i / n * (W - pl - pr);
        const Y = (v) => pt + (hi - Math.min(v, hi)) / (hi - lo) * (H - pt - pb);
        const line = (c, stroke, w, op) => '<polyline fill="none" stroke="' + stroke + '" stroke-width="' + w + '" opacity="' + op + '" points="' + c.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ') + '"/>';
        return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="cp-svg" role="img" aria-label="20 simulated equity curves and the median"><rect width="' + W + '" height="' + H + '" rx="12" fill="#0d1317" stroke="#25323a"/>' +
            '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(1).toFixed(1) + '" y2="' + Y(1).toFixed(1) + '" stroke="#3a4a52" stroke-dasharray="5 5"/>' +
            '<text x="4" y="' + (Y(1) + 4).toFixed(1) + '" fill="#8da1a6" font-size="12">100%</text><text x="4" y="' + (Y(hi) + 12).toFixed(1) + '" fill="#8da1a6" font-size="12">' + Math.round(hi * 100) + '%</text><text x="4" y="' + (Y(lo) - 2).toFixed(1) + '" fill="#8da1a6" font-size="12">' + Math.round(lo * 100) + '%</text>' +
            '<text x="' + (W - pr) + '" y="' + (H - 6) + '" fill="#8da1a6" font-size="12" text-anchor="end">' + n + ' trades</text>' +
            res.curves.map((c) => line(c, '#7c9cff', 1.2, 0.45)).join('') + line(res.median, '#14d38a', 3, 1) + '</svg>';
    }

    function simulator(host, api) {
        const { esc } = api;
        const f = (id, label, v, step, min, max) => '<div class="cc-field"><label for="' + id + '">' + label + '</label><span class="cc-input"><input id="' + id + '" type="number" inputmode="decimal" step="' + step + '" min="' + min + '" max="' + max + '" value="' + v + '"></span></div>';
        host.innerHTML = '<div class="cp-tool-head"><span class="cp-kicker">Only in Trading Course Pro</span><h2 class="cp-title">Risk simulator: your numbers, not examples</h2><p class="cc-goal">Set a strategy (or load the numbers from your own journal) and watch 800 possible futures. See how bad the bad luck can get <em>before</em> you risk real money.</p></div>' +
            '<div class="cc-tool"><div class="cc-fields">' + f('s-win', 'Win rate (%)', 45, 1, 1, 99) + f('s-aw', 'Average win (R)', 1.8, 0.1, 0.1, 20) + f('s-al', 'Average loss (R)', 1, 0.1, 0.1, 5) + f('s-risk', 'Risk per trade (%)', 1, 0.25, 0.1, 25) + f('s-n', 'Number of trades', 100, 10, 10, 300) + '</div>' +
            '<p><button type="button" class="mk-btn mk-btn-primary" id="s-run">Run 800 simulations</button> <button type="button" class="mk-btn mk-btn-ghost" id="s-mine">Use my journal numbers</button> <span class="cp-saved" id="s-msg" role="status"></span></p></div>' +
            '<div id="s-out"></div><p class="cp-small">This is a statistical model with fixed-size risk, no fees and independent trades. Real markets have gaps, costs and changing conditions, so real results can be worse. It shows the shape of the risk, not a prediction.</p>';
        const g = (id) => parseFloat(host.querySelector(id).value);
        const run = () => {
            const p = { win: Math.min(0.99, Math.max(0.01, g('#s-win') / 100)), aw: g('#s-aw'), al: g('#s-al') || 1, risk: Math.min(0.25, Math.max(0.001, g('#s-risk') / 100)), n: Math.round(Math.min(300, Math.max(10, g('#s-n')))) };
            if (![p.win, p.aw, p.al, p.risk, p.n].every(Number.isFinite)) return;
            const res = simulate(p);
            const e = p.win * p.aw - (1 - p.win) * p.al;
            host.querySelector('#s-out').innerHTML = '<div class="cp-res"><div><span>Expectancy per trade</span><b class="' + cls(e) + '">' + sg(e, 3) + 'R</b></div><div><span>Median final account</span><b>' + Math.round(res.p50 * 100) + '%</b></div><div><span>Bad luck (5th percentile)</span><b>' + Math.round(res.p5 * 100) + '%</b></div><div><span>Good luck (95th percentile)</span><b>' + Math.round(res.p95 * 100) + '%</b></div><div><span>Ends below start</span><b>' + Math.round(res.below * 100) + '%</b></div><div><span>Suffers a 30% drawdown</span><b class="' + (res.dd30 > 0.3 ? 'cp-neg' : '') + '">' + Math.round(res.dd30 * 100) + '%</b></div></div>' + simSvg(res, p.n) +
                '<p class="cp-small">Green line: the median path. Blue lines: 20 of the 800 simulated futures. Start = 100%. ' + (e <= 0 ? 'Your expectancy is not positive, so time is working against you: more trades just means more cost.' : res.dd30 > 0.3 ? 'Even with a positive edge, more than 30% of futures suffer a 30% drawdown at this risk. Try lowering risk per trade and run again.' : 'At this risk, deep drawdowns are rarer. Compare by raising risk per trade and running again.') + '</p>';
        };
        host.querySelector('#s-run').addEventListener('click', run);
        host.querySelector('#s-mine').addEventListener('click', async () => {
            const msg = host.querySelector('#s-msg');
            msg.textContent = 'Loading...';
            let list = api.getTrades ? api.getTrades() : [];
            if (!list.length) {
                const { data } = await api.client.from('course_trades').select('result_r,rules_ok').eq('user_id', api.user.id).limit(2000);
                list = (data || []).map((t) => ({ result_r: Number(t.result_r), rules_ok: t.rules_ok }));
            }
            if (list.length < 10) { msg.textContent = 'Log at least 10 trades in your journal first (you have ' + list.length + ').'; return; }
            const S = stats(list);
            host.querySelector('#s-win').value = Math.round(S.win * 100);
            host.querySelector('#s-aw').value = (S.avgWin || 0.1).toFixed(2);
            host.querySelector('#s-al').value = (S.avgLoss || 1).toFixed(2);
            msg.textContent = 'Loaded from ' + S.n + ' trades.';
            run();
        });
        run();
    }

    // ================================================================== PLAN BUILDER
    const PLAN = [
        ['plan-markets', '1. Markets I trade (and the ones I do not)'], ['plan-timeframes', '2. Timeframes (bias / entry)'], ['plan-sessions', '3. Sessions and maximum trades per day'],
        ['plan-setups', '4. Setups allowed'], ['plan-entry', '5. Entry trigger'], ['plan-stop', '6. Stop rule'], ['plan-targets', '7. Target rule'], ['plan-risk', '8. Risk per trade and daily loss limit'], ['plan-review', '9. Review schedule'], ['ifthen', 'My if-then rules']
    ];
    const CHECK = ['Is this one of my named playbooks?', 'Did every condition of the playbook pass?', 'Is today a Green or Amber day (not Red)?', 'Is my stop at the level that proves the idea wrong?', 'Is my size calculated from the stop and my risk %?', 'Is the liquidation price far beyond my stop?', 'Am I under my maximum trades for today?', 'Am I under my daily loss limit?', 'Is there no major news in the next two hours?', 'If this loses -1R, am I fine with it?'];

    function planBuilder(host, api) {
        const { esc, notes, saveNote } = api;
        const val = (k) => notes[k] || '';
        host.innerHTML = '<div class="cp-tool-head"><span class="cp-kicker">Only in Trading Course Pro</span><h2 class="cp-title">Plan builder and pre-trade checklist</h2><p class="cc-goal">Turn your answers into a one-page printable trading plan, and use the live checklist before every trade. A plan only works if you can see it when you are tempted.</p></div>' +
            '<div class="cp-grid cp-grid-3"><label>Account size ($)<input type="number" inputmode="decimal" id="pb-acct" min="0" value="' + esc(val('plan-account')) + '" placeholder="1000"></label><label>Risk per trade (%)<input type="number" inputmode="decimal" id="pb-risk" min="0" step="0.05" value="' + esc(val('plan-riskpct')) + '" placeholder="0.5"></label><label>Daily loss limit (R)<input type="number" inputmode="decimal" id="pb-day" min="0" step="0.5" value="' + esc(val('plan-dailyr')) + '" placeholder="2"></label></div>' +
            '<div class="cp-res" id="pb-calc" role="status"></div>' +
            '<h3 class="cp-h3">Your plan <small>(saved automatically; you can also edit it in lesson 3)</small></h3><div id="pb-fields"></div>' +
            '<p><button type="button" class="mk-btn mk-btn-primary" id="pb-print">Open printable plan</button></p>' +
            '<h3 class="cp-h3">Pre-trade checklist</h3><p class="cp-small">Tick every box before you click. Any unticked box means no trade.</p><ul class="cp-checklist" id="pb-list">' + CHECK.map((c, i) => '<li><label><input type="checkbox" data-c="' + i + '"> ' + esc(c) + '</label></li>').join('') + '</ul><p id="pb-verdict" class="cp-verdict" role="status"></p><p><button type="button" class="mk-btn mk-btn-ghost" id="pb-reset">Reset checklist</button></p>';
        const q = (id) => host.querySelector(id);
        const debounce = {};
        const store = (key, value) => { notes[key] = value; clearTimeout(debounce[key]); debounce[key] = setTimeout(() => saveNote(key, value), 700); };
        const calc = () => {
            const a = parseFloat(q('#pb-acct').value), r = parseFloat(q('#pb-risk').value), d = parseFloat(q('#pb-day').value);
            if (!(a > 0 && r > 0)) { q('#pb-calc').innerHTML = '<div><span>Enter your account size and risk % to see your numbers.</span></div>'; return; }
            const risk$ = a * r / 100;
            q('#pb-calc').innerHTML = '<div><span>Most you lose on one trade</span><b>$' + risk$.toFixed(2) + '</b></div>' + (d > 0 ? '<div><span>Daily loss limit</span><b>$' + (risk$ * d).toFixed(2) + '</b></div>' : '') + '<div><span>Left after 10 losses in a row</span><b>' + (Math.pow(1 - r / 100, 10) * 100).toFixed(1) + '%</b></div>' + (r > 2 ? '<div class="cp-warnline">Risking more than 2% per trade is aggressive while you are learning.</div>' : '');
        };
        [['#pb-acct', 'plan-account'], ['#pb-risk', 'plan-riskpct'], ['#pb-day', 'plan-dailyr']].forEach(([id, key]) => q(id).addEventListener('input', () => { store(key, q(id).value); calc(); }));
        calc();
        q('#pb-fields').innerHTML = PLAN.map(([k, label]) => '<div class="cp-note"><label for="pb-' + k + '">' + esc(label) + '</label><textarea id="pb-' + k + '" rows="2">' + esc(val(k)) + '</textarea></div>').join('');
        PLAN.forEach(([k]) => q('#pb-' + k).addEventListener('input', (e) => store(k, e.target.value)));
        const verdict = () => {
            const boxes = host.querySelectorAll('#pb-list input'); const done = [...boxes].filter((b) => b.checked).length;
            const v = q('#pb-verdict');
            v.className = 'cp-verdict ' + (done === boxes.length ? 'cp-v-go' : 'cp-v-stop');
            v.textContent = done === boxes.length ? 'All yes. You may take this trade, at the size you calculated.' : 'NO TRADE yet. ' + (boxes.length - done) + ' item(s) unticked.';
        };
        host.querySelectorAll('#pb-list input').forEach((b) => b.addEventListener('change', verdict));
        q('#pb-reset').addEventListener('click', () => { host.querySelectorAll('#pb-list input').forEach((b) => { b.checked = false; }); verdict(); });
        verdict();
        q('#pb-print').addEventListener('click', () => {
            const meta = (api.user && api.user.user_metadata) || {};
            const name = meta.username || meta.full_name || (api.user.email || '').split('@')[0];
            const dt = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
            const a = parseFloat(notes['plan-account']), r = parseFloat(notes['plan-riskpct']), d = parseFloat(notes['plan-dailyr']);
            const nums = a > 0 && r > 0 ? 'Account $' + a + ' | Risk per trade ' + r + '% = $' + (a * r / 100).toFixed(2) + (d > 0 ? ' | Daily loss limit ' + d + 'R = $' + (a * r / 100 * d).toFixed(2) : '') : '';
            const sect = PLAN.map(([k, label]) => '<h3>' + esc(label) + '</h3><p>' + (esc(val(k)).replace(/\n/g, '<br>') || '<span class="b">&nbsp;</span>') + '</p>').join('');
            const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>My trading plan</title><style>body{font-family:Inter,Arial,sans-serif;color:#111;margin:0}.p{max-width:820px;margin:20px auto;padding:0 24px}h1{margin:0 0 4px}h3{margin:14px 0 2px;font-size:14px}p{margin:0;font-size:14px;line-height:1.5;border-bottom:1px solid #ccc;min-height:20px;padding-bottom:3px}.b{display:inline-block;height:18px}ul{list-style:none;padding:0;columns:2;font-size:13px}li{margin:5px 0;break-inside:avoid}.s{margin-top:22px;font-size:13px}.np{color:#b00;font-size:13px}@media print{.np{display:none}}small{color:#555}</style></head><body><div class="p"><h1>My Trading Plan</h1><small>' + esc(name) + ' | ' + esc(dt) + ' | CryptoBolt Trading Course Pro</small>' + (nums ? '<p><strong>' + esc(nums) + '</strong></p>' : '') + sect +
                '<h3>Pre-trade checklist (all must be yes)</h3><ul>' + CHECK.map((c) => '<li>&#9744; ' + esc(c) + '</li>').join('') + '</ul><p class="s" style="border:0">Signed: ______________________ &nbsp; Date: ______________</p><p class="np" style="border:0">Press Ctrl+P (or Cmd+P) and choose "Save as PDF" or print it. Educational use only, not financial advice.</p></div></body></html>';
            window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank', 'noopener');
        });
    }

    window.CPTools = {
        render(kind, host, api) {
            if (kind === 'tool-journal') return journal(host, api);
            if (kind === 'tool-simulator') return simulator(host, api);
            if (kind === 'tool-plan') return planBuilder(host, api);
        },
        stats, edgeReport, sampleTrades, simulate
    };
})();