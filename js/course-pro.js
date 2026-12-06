// ---------- Trading Course Pro: account-gated course player ----------
// Lessons live in Supabase (course_lesson_content). Row Level Security returns a lesson only if it is a
// free preview or the signed-in user has a row in course_access (see supabase/course-pro.sql), so locked
// lessons are never shipped in the static site. Requires js/vendor/supabase-*.min.js and js/00-config.js.
(function () {
    'use strict';
    const COURSE = 'pro';
    const TOOLS = [
        { id: 'tool-journal', title: 'Trade journal and Edge Report', short: 'Finds your leaks' },
        { id: 'tool-simulator', title: 'Risk simulator', short: 'Your numbers, 800 futures' },
        { id: 'tool-plan', title: 'Plan builder and checklist', short: 'Printable one-page plan' }
    ];
    const QUIZ_QUESTIONS = 93;
    const app = document.getElementById('cp-app');
    if (!app) return;

    const state = { client: null, user: null, access: false, lessons: [], progress: {}, notes: {}, current: null, ready: false };

    // ---------- tiny helpers ----------
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
    const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
    const fmt = (n, d = 2) => (Number.isFinite(n) ? n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) : '-');
    const sgn = (n, d = 3) => (n >= 0 ? '+' : '-') + Math.abs(n).toFixed(d);

    function showMessage(html) { app.innerHTML = '<div class="cp-box">' + html + '</div>'; }

    if (typeof CW_CONFIG === 'undefined' || !CW_CONFIG.supabaseUrl || typeof supabase === 'undefined') {
        showMessage('<h2>Course unavailable</h2><p>The course could not connect to the account service. Please try again later.</p>');
        return;
    }
    state.client = supabase.createClient(CW_CONFIG.supabaseUrl, CW_CONFIG.supabaseAnonKey);

    // ---------- data ----------
    async function loadOutline() {
        const { data, error } = await state.client.from('course_lessons').select('id,position,group_name,title,goal,minutes,is_preview').eq('course', COURSE).order('position');
        if (error) throw error;
        state.lessons = data || [];
    }

    async function loadUserData() {
        state.access = false; state.progress = {}; state.notes = {};
        if (!state.user) return;
        const acc = await state.client.rpc('has_course_access', { p_course: COURSE });
        state.access = acc.data === true;
        const pr = await state.client.from('course_progress').select('lesson_id,completed,quiz_score,quiz_total').eq('user_id', state.user.id);
        (pr.data || []).forEach((r) => { state.progress[r.lesson_id] = r; });
        if (state.access) {
            const nt = await state.client.from('course_notes').select('note_key,content').eq('user_id', state.user.id).eq('course', COURSE);
            (nt.data || []).forEach((r) => { state.notes[r.note_key] = r.content; });
        }
    }

    async function saveProgress(lessonId, patch) {
        if (!state.user) return;
        const row = Object.assign({}, state.progress[lessonId] || {}, patch, { user_id: state.user.id, lesson_id: lessonId, updated_at: new Date().toISOString() });
        state.progress[lessonId] = row;
        await state.client.from('course_progress').upsert(row, { onConflict: 'user_id,lesson_id' });
    }

    // ---------- layout ----------
    const doneCount = () => state.lessons.filter((l) => state.progress[l.id] && state.progress[l.id].completed).length;

    function statusLine() {
        if (!state.user) return '<span class="cp-chip">Not signed in</span> Free preview lessons are open to everyone.';
        if (state.access) return '<span class="cp-chip cp-chip-ok">Full access</span> Signed in as ' + esc(state.user.email) + '.';
        return '<span class="cp-chip cp-chip-warn">No access yet</span> Signed in as ' + esc(state.user.email) + '. <a href="trading-course-pro">Order the course</a> to unlock every lesson.';
    }

    function renderShell() {
        const groups = [];
        state.lessons.forEach((l) => {
            let g = groups.find((x) => x.name === l.group_name);
            if (!g) { g = { name: l.group_name, items: [] }; groups.push(g); }
            g.items.push(l);
        });
        const total = state.lessons.length;
        const done = doneCount();
        const toolSide = '<p class="cc-side-mod">Your toolkit <span class="cp-badge cp-badge-new">Only in Pro</span></p><ol class="cc-side-list">' + TOOLS.map((t) => '<li><a href="#' + t.id + '" data-lesson-link="' + t.id + '"><span class="cc-side-n">T</span><span class="cc-side-t">' + esc(t.title) + (state.access ? '' : '<span class="cp-badge">Pro</span>') + '</span></a></li>').join('') + '</ol>';
        const certDone = state.lessons.length && doneCount() === state.lessons.length;
        const certSide = '<p class="cc-side-mod">Your certificate</p><ol class="cc-side-list"><li><a href="#certificate" data-lesson-link="certificate"><span class="cc-side-n">&#9733;</span><span class="cc-side-t">Certificate of completion' + (certDone ? ' <span class="cp-badge cp-badge-free">Ready</span>' : '') + '</span></a></li></ol>';
        const side = groups.map((g) => '<p class="cc-side-mod">' + esc(g.name) + '</p><ol class="cc-side-list">' + g.items.map((l) => {
            const p = state.progress[l.id];
            const locked = !l.is_preview && !state.access;
            const badge = l.is_preview ? '<span class="cp-badge cp-badge-free">Free</span>' : (locked ? '<span class="cp-badge">Pro</span>' : '');
            return '<li><a href="#' + esc(l.id) + '" data-lesson-link="' + esc(l.id) + '"' + (p && p.completed ? ' class="is-done"' : '') + '><span class="cc-side-n">' + l.position + '</span><span class="cc-side-t">' + esc(l.title) + badge + '</span><span class="cc-tick" aria-hidden="true"></span></a></li>';
        }).join('') + '</ol>').join('');
        app.innerHTML =
            '<div class="cp-top"><p class="cp-status">' + statusLine() + '</p>' + (state.user ? '<button type="button" class="cp-link" id="cp-signout">Sign out</button>' : '') + '</div>' +
            '<div id="cp-cert"></div>' +
            '<div class="cc-layout"><aside class="cc-side" aria-label="Course map"><details class="cc-side-box" open><summary>Course map</summary>' +
            '<div class="cc-bar" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '"><i style="width:' + (total ? Math.round(100 * done / total) : 0) + '%"></i></div>' +
            '<p class="cc-bar-t">' + done + ' of ' + total + ' lessons complete</p>' + side + toolSide + certSide + '</details></aside>' +
            '<article class="cc-lesson" id="cp-lesson" tabindex="-1"></article></div>';
        const so = document.getElementById('cp-signout');
        if (so) so.addEventListener('click', async () => { await state.client.auth.signOut(); });
        renderCertificateBanner();
        markActive();
    }

    function markActive() {
        app.querySelectorAll('[data-lesson-link]').forEach((a) => {
            const on = a.getAttribute('data-lesson-link') === state.current;
            a.classList.toggle('is-current', on);
            if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
    }

    // ---------- lesson view ----------
    function currentSlug() {
        let h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
        if (!h) h = new URLSearchParams(location.search).get('lesson') || '';
        if (h === 'certificate' || TOOLS.some((t) => t.id === h) || state.lessons.some((l) => l.id === h)) return h;
        const open = state.lessons.find((l) => (l.is_preview || state.access) && !(state.progress[l.id] && state.progress[l.id].completed));
        return (open || state.lessons[0] || {}).id;
    }

    async function showLesson() {
        const slug = currentSlug();
        if (slug === 'certificate') return showCertificate();
        if (TOOLS.some((t) => t.id === slug)) return showTool(slug);
        const meta = state.lessons.find((l) => l.id === slug);
        const host = document.getElementById('cp-lesson');
        if (!meta || !host) return;
        state.current = slug;
        markActive();
        const idx = state.lessons.indexOf(meta);
        const head = '<div class="cc-head"><p class="cc-kicker">Lesson ' + meta.position + ' of ' + state.lessons.length + '. About ' + meta.minutes + ' minutes.' + (meta.is_preview ? ' Free preview.' : '') + '</p><h2 class="cp-title">' + esc(meta.title) + '</h2><p class="cc-goal"><strong>By the end of this lesson:</strong> ' + esc(meta.goal) + '</p></div>';
        host.innerHTML = head + '<p class="cc-note">Loading lesson...</p>';
        const { data, error } = await state.client.from('course_lesson_content').select('body_html,quiz').eq('id', slug).maybeSingle();
        if (state.current !== slug) return; // user navigated away while loading
        if (error || !data) { host.innerHTML = head + lockedPanel(); bindAuthForm(host); return; }
        host.innerHTML = head + '<div class="mk-article cc-article" id="cp-body"></div><div id="cp-quiz"></div><div id="cp-complete"></div>' + pager(idx) +
            '<p class="cc-disc">Educational content only, not financial advice. Trading carries a high risk of loss and most people lose money. Examples use made-up numbers.</p>';
        document.getElementById('cp-body').innerHTML = data.body_html; // trusted: only the site owner can write this table
        initWidgets(document.getElementById('cp-body'));
        initNotes(document.getElementById('cp-body'));
        renderQuiz(meta, data.quiz || []);
        renderComplete(meta);
        document.title = meta.title + ' | Trading Course Pro | CryptoBolt';
        if (window.scrollY > 200) host.scrollIntoView({ block: 'start' });
    }

    async function saveNote(key, value) {
        if (!state.user || !state.access) return;
        await state.client.from('course_notes').upsert({ user_id: state.user.id, course: COURSE, note_key: key, content: value, updated_at: new Date().toISOString() }, { onConflict: 'user_id,course,note_key' });
    }

    function showCertificate() {
        const host = document.getElementById('cp-lesson');
        if (!host) return;
        state.current = 'certificate';
        markActive();
        document.title = 'Certificate of completion | Trading Course Pro | CryptoBolt';
        if (!state.user || !state.access || !window.CPCert) {
            host.innerHTML = '<div class="cp-tool-head"><span class="cp-kicker">Trading Course Pro</span><h2 class="cp-title">Your certificate of completion</h2></div>' + (window.CPCert ? lockedPanel() : '<div class="cp-box"><p>The certificate could not load. Please refresh the page.</p></div>');
            bindAuthForm(host);
            return;
        }
        window.CPCert.mount(host, { lessons: state.lessons, progress: state.progress, user: state.user, questions: QUIZ_QUESTIONS });
        if (window.scrollY > 200) host.scrollIntoView({ block: 'start' });
    }

    async function showTool(slug) {
        const host = document.getElementById('cp-lesson');
        if (!host) return;
        state.current = slug;
        markActive();
        const t = TOOLS.find((x) => x.id === slug);
        document.title = t.title + ' | Trading Course Pro | CryptoBolt';
        if (!state.user || !state.access || !window.CPTools) {
            host.innerHTML = '<div class="cp-tool-head"><span class="cp-kicker">Only in Trading Course Pro</span><h2 class="cp-title">' + esc(t.title) + '</h2></div>' + (window.CPTools ? lockedPanel() : '<div class="cp-box"><p>Tools could not load. Please refresh.</p></div>');
            bindAuthForm(host);
            return;
        }
        host.innerHTML = '<div id="cp-tool"></div>';
        window.CPTools.render(slug, document.getElementById('cp-tool'), { client: state.client, user: state.user, notes: state.notes, esc, saveNote });
        if (window.scrollY > 200) host.scrollIntoView({ block: 'start' });
    }

    function pager(idx) {
        const p = state.lessons[idx - 1], n = state.lessons[idx + 1];
        return '<nav class="cc-pager" aria-label="Lesson navigation">' + (p ? '<a class="cc-nav-prev" href="#' + esc(p.id) + '"><span>Previous</span>' + esc(p.title) + '</a>' : '<span></span>') +
            (n ? '<a class="cc-nav-next" href="#' + esc(n.id) + '"><span>Next lesson</span>' + esc(n.title) + '</a>' : '') + '</nav>';
    }

    function lockedPanel() {
        if (!state.user) {
            return '<div class="cp-box cp-lockbox"><h2>This lesson is part of Trading Course Pro</h2><p>Sign in to your CryptoBolt account. If you have already bought the course, your lessons unlock automatically.</p>' +
                '<form class="cp-form" id="cp-login" novalidate><label for="cp-email">Email</label><input id="cp-email" type="email" autocomplete="email" required>' +
                '<label for="cp-pass">Password</label><input id="cp-pass" type="password" autocomplete="current-password" required>' +
                '<button type="submit" class="mk-btn mk-btn-primary">Sign in</button><p class="cp-msg" id="cp-msg" role="status"></p></form>' +
                '<p class="cp-small">No account yet? <a href="account">Create a free account</a>, then come back here. Forgot your password? Use the reset link on the <a href="account">account page</a>.</p>' +
                '<p class="cp-small">Want the course? <a href="trading-course-pro">See what is inside and how to order ($6)</a>.</p></div>';
        }
        const link = 'contact?topic=course&acct=' + encodeURIComponent(state.user.email || '');
        return '<div class="cp-box cp-lockbox"><h2>Unlock the full course for $6</h2><p>Your account (<strong>' + esc(state.user.email) + '</strong>) does not have access to this lesson yet. Trading Course Pro is a one-time $6 purchase: all 11 lessons, quizzes, calculators and your saved plan notes.</p>' +
            '<p><a class="mk-btn mk-btn-primary" href="' + link + '">Order Trading Course Pro</a> <a class="mk-btn mk-btn-ghost" href="trading-course-pro">See what is inside</a></p>' +
            '<p class="cp-small">After you pay, access is switched on for this account and this page unlocks. If you paid already, tell us at <a href="mailto:info@cryptobolt.io">info@cryptobolt.io</a> with your account email and we will check.</p></div>';
    }

    function bindAuthForm(host) {
        const f = host.querySelector('#cp-login');
        if (!f) return;
        f.addEventListener('submit', async (e) => {
            e.preventDefault();
            const msg = host.querySelector('#cp-msg');
            const email = f.querySelector('#cp-email').value.trim();
            const password = f.querySelector('#cp-pass').value;
            if (!email || !password) { msg.textContent = 'Enter your email and password.'; return; }
            msg.textContent = 'Signing in...';
            const { error } = await state.client.auth.signInWithPassword({ email, password });
            if (error) msg.textContent = 'Could not sign in: ' + error.message;
        });
    }

    // ---------- quiz ----------
    function renderQuiz(meta, quiz) {
        const host = document.getElementById('cp-quiz');
        if (!host || !quiz.length) return;
        const prev = state.progress[meta.id];
        host.innerHTML = '<div class="cc-quiz" role="region" aria-labelledby="cp-quiz-h"><h2 id="cp-quiz-h">Check your understanding</h2><p>Wrong answers are fine: the explanation is where you learn.</p>' +
            quiz.map((q, i) => '<fieldset class="cc-q" data-i="' + i + '"><legend>' + (i + 1) + '. ' + esc(q.q) + '</legend>' + q.options.map((o, j) =>
                '<label class="cc-opt" for="cq' + i + '-' + j + '"><input type="radio" id="cq' + i + '-' + j + '" name="cq' + i + '" value="' + j + '"><span>' + esc(o) + '</span></label>').join('') +
                '<p class="cc-explain" hidden>' + esc(q.explain) + '</p></fieldset>').join('') +
            '<p><button type="button" class="mk-btn mk-btn-primary" id="cp-check">Check answers</button></p><p class="cc-score" id="cp-score" role="status">' +
            (prev && prev.quiz_total ? 'Last score: ' + prev.quiz_score + ' of ' + prev.quiz_total + '.' : '') + '</p></div>';
        host.querySelector('#cp-check').addEventListener('click', async () => {
            let score = 0, answered = 0;
            host.querySelectorAll('.cc-q').forEach((fs) => {
                const q = quiz[+fs.dataset.i];
                const picked = fs.querySelector('input:checked');
                fs.querySelectorAll('.cc-opt').forEach((o) => o.classList.remove('is-right', 'is-wrong'));
                fs.querySelector('.cc-explain').hidden = false;
                if (!picked) return;
                answered++;
                const labels = fs.querySelectorAll('.cc-opt');
                labels[q.answer].classList.add('is-right');
                if (+picked.value === q.answer) score++; else labels[+picked.value].classList.add('is-wrong');
            });
            const s = host.querySelector('#cp-score');
            s.textContent = 'You scored ' + score + ' of ' + quiz.length + (answered < quiz.length ? ' (' + (quiz.length - answered) + ' unanswered).' : '.');
            await saveProgress(meta.id, { quiz_score: score, quiz_total: quiz.length });
        });
    }

    function renderComplete(meta) {
        const host = document.getElementById('cp-complete');
        if (!host) return;
        if (!state.user) { host.innerHTML = '<p class="cp-small"><a href="account">Sign in</a> to save your progress and quiz scores.</p>'; return; }
        const done = !!(state.progress[meta.id] && state.progress[meta.id].completed);
        host.innerHTML = '<p><button type="button" class="mk-btn ' + (done ? 'mk-btn-ghost' : 'mk-btn-primary') + '" id="cp-done">' + (done ? 'Completed. Click to undo' : 'Mark lesson complete') + '</button></p>';
        host.querySelector('#cp-done').addEventListener('click', async () => {
            await saveProgress(meta.id, { completed: !done });
            renderShell();
            const slug = state.current;
            state.current = null;
            location.hash = '#' + slug;
            showLesson();
        });
    }

    // ---------- certificate ----------
    function renderCertificateBanner() {
        const host = document.getElementById('cp-cert');
        if (!host) return;
        const all = state.lessons.length && doneCount() === state.lessons.length;
        if (!(state.user && state.access && all)) { host.innerHTML = ''; return; }
        host.innerHTML = '<div class="cp-box cp-cert"><h2>You finished Trading Course Pro</h2><p>All lessons are complete. Your certificate is ready: add your name and download it as an image or a PDF, or share it.</p><p><a class="mk-btn mk-btn-primary" href="#certificate">Get my certificate</a></p></div>';
    }

    // ---------- widgets ----------
    function initWidgets(root) {
        root.querySelectorAll('[data-widget]').forEach((w) => {
            const kind = w.getAttribute('data-widget');
            if (kind === 'expectancy') expectancyWidget(w);
            if (kind === 'sizing') sizingWidget(w);
            if (kind === 'liq') liqWidget(w);
            if (kind === 'costs') costsWidget(w);
            if (kind === 'streak') streakWidget(w);
        });
    }

    function field(id, label, value, step) {
        return '<div class="cc-field"><label for="' + id + '">' + label + '</label><span class="cc-input"><input id="' + id + '" type="number" inputmode="decimal" step="' + (step || 'any') + '" min="0" value="' + value + '"></span></div>';
    }

    function expectancyWidget(w) {
        w.className = 'cc-tool';
        w.innerHTML = '<div class="cc-fields">' + field('ex-w', 'Win rate (%)', 45) + field('ex-aw', 'Average win (R)', 1.8) + field('ex-al', 'Average loss (R)', 1) + field('ex-c', 'Cost per trade (R)', 0.1) + '</div><div class="cp-res" id="ex-out" role="status"></div>';
        const out = w.querySelector('#ex-out');
        const run = () => {
            const win = Math.min(100, num(w.querySelector('#ex-w').value)) / 100, aw = num(w.querySelector('#ex-aw').value), al = num(w.querySelector('#ex-al').value) || 1, c = num(w.querySelector('#ex-c').value);
            const e0 = win * aw - (1 - win) * al, e1 = e0 - c;
            const be = aw + al > 0 ? 100 * al / (aw + al) : 0;
            out.innerHTML = '<div><span>Expectancy before costs</span><b class="' + (e0 >= 0 ? 'cp-pos' : 'cp-neg') + '">' + sgn(e0) + 'R</b></div><div><span>Expectancy after costs</span><b class="' + (e1 >= 0 ? 'cp-pos' : 'cp-neg') + '">' + sgn(e1) + 'R</b></div><div><span>Break-even win rate</span><b>' + be.toFixed(1) + '%</b></div><div><span>Per 100 trades (after costs)</span><b>' + sgn(e1 * 100, 1) + 'R</b></div>';
        };
        w.addEventListener('input', run); run();
    }

    function sizingWidget(w) {
        w.className = 'cc-tool';
        w.innerHTML = '<div class="cc-fields">' + field('sz-a', 'Account size ($)', 1000) + field('sz-r', 'Risk per trade (%)', 1) + field('sz-e', 'Entry price', 100) + field('sz-s', 'Stop price', 97) + '</div><div class="cp-res" id="sz-out" role="status"></div>';
        const out = w.querySelector('#sz-out');
        const run = () => {
            const a = num(w.querySelector('#sz-a').value), r = num(w.querySelector('#sz-r').value) / 100, e = num(w.querySelector('#sz-e').value), s = num(w.querySelector('#sz-s').value);
            const dist = Math.abs(e - s);
            if (!(a > 0 && r > 0 && e > 0 && dist > 0)) { out.innerHTML = '<div><span>Enter valid numbers, with the stop different from the entry.</span></div>'; return; }
            const risk = a * r, size = risk / dist, value = size * e, lev = value / a;
            out.innerHTML = '<div><span>Risk if stopped out</span><b>$' + fmt(risk) + '</b></div><div><span>Stop distance</span><b>' + fmt(100 * dist / e) + '%</b></div><div><span>Position size</span><b>' + fmt(size, 4) + ' units</b></div><div><span>Position value</span><b>$' + fmt(value) + '</b></div><div><span>Leverage this implies</span><b>' + fmt(lev, 1) + 'x</b></div>' +
                (r > 0.02 ? '<div class="cp-warnline">Risking more than 2% per trade is aggressive while you are learning.</div>' : '');
        };
        w.addEventListener('input', run); run();
    }

    function liqWidget(w) {
        w.className = 'cc-tool';
        w.innerHTML = '<div class="cc-fields"><div class="cc-field"><label for="lq-side">Direction</label><span class="cc-input"><select id="lq-side"><option value="long">Long</option><option value="short">Short</option></select></span></div>' +
            field('lq-e', 'Entry price', 100) + field('lq-s', 'Stop price', 97) + field('lq-l', 'Leverage (x)', 10) + field('lq-m', 'Maintenance margin (%)', 0.5) + '</div><div class="cp-res" id="lq-out" role="status"></div>';
        const out = w.querySelector('#lq-out');
        const run = () => {
            const long = w.querySelector('#lq-side').value === 'long';
            const e = num(w.querySelector('#lq-e').value), s = num(w.querySelector('#lq-s').value), l = num(w.querySelector('#lq-l').value), m = num(w.querySelector('#lq-m').value) / 100;
            const dist = 1 / l - m;
            if (!(e > 0 && l >= 1 && dist > 0)) { out.innerHTML = '<div><span>Enter an entry price, leverage of 1x or more and a maintenance margin below 1/leverage.</span></div>'; return; }
            const liq = long ? e * (1 - dist) : e * (1 + dist);
            const stopOk = long ? s < e : s > e;
            const stopPct = stopOk ? Math.abs(e - s) / e : NaN;
            const ratio = stopPct > 0 ? dist / stopPct : NaN;
            let line = '';
            if (!stopOk) line = '<div class="cp-warnline">The stop must be on the losing side of the entry.</div>';
            else if (ratio < 1) line = '<div class="cp-warnline">Liquidation comes BEFORE your stop. The exchange, not you, will close this trade.</div>';
            else if (ratio < 3) line = '<div class="cp-warnline">Liquidation is only ' + fmt(ratio, 1) + 'x as far as your stop. The working rule in this lesson is at least 3x.</div>';
            out.innerHTML = '<div><span>Approx. liquidation price</span><b>' + fmt(liq, 4) + '</b></div><div><span>Move that liquidates you</span><b>' + fmt(dist * 100) + '%</b></div><div><span>Stop distance</span><b>' + (stopOk ? fmt(stopPct * 100) + '%' : '-') + '</b></div><div><span>Liquidation / stop distance</span><b class="' + (ratio >= 3 ? 'cp-pos' : 'cp-neg') + '">' + (Number.isFinite(ratio) ? fmt(ratio, 1) + 'x' : '-') + '</b></div>' + line +
                '<div class="cp-small" style="grid-column:1/-1;border:0;padding:0">An approximation for an isolated position. Your exchange shows the exact number and it also depends on fees, funding and position tiers.</div>';
        };
        w.addEventListener('input', run); w.addEventListener('change', run); run();
    }

    function costsWidget(w) {
        w.className = 'cc-tool';
        w.innerHTML = '<div class="cc-fields">' + field('cs-st', 'Stop distance (%)', 1) + field('cs-fee', 'Round-trip fees (%)', 0.1) + field('cs-sl', 'Slippage, both sides (%)', 0.03) + field('cs-fr', 'Funding per 8h (%)', 0.01) + field('cs-h', 'Hours held', 24) + field('cs-ex', 'Gross expectancy (R)', 0.25) + '</div><div class="cp-res" id="cs-out" role="status"></div>';
        const out = w.querySelector('#cs-out');
        const run = () => {
            const st = num(w.querySelector('#cs-st').value), fee = num(w.querySelector('#cs-fee').value), sl = num(w.querySelector('#cs-sl').value), fr = num(w.querySelector('#cs-fr').value), h = num(w.querySelector('#cs-h').value), ex = num(w.querySelector('#cs-ex').value);
            if (!(st > 0)) { out.innerHTML = '<div><span>Enter a stop distance above zero.</span></div>'; return; }
            const f = fee / st, s2 = sl / st, fu = (fr * Math.floor(h / 8)) / st, tot = f + s2 + fu, net = ex - tot;
            out.innerHTML = '<div><span>Fees</span><b>' + fmt(f, 3) + 'R</b></div><div><span>Slippage</span><b>' + fmt(s2, 3) + 'R</b></div><div><span>Funding (payments in the hold)</span><b>' + fmt(fu, 3) + 'R</b></div><div><span>Total cost per trade</span><b class="cp-neg">' + fmt(tot, 3) + 'R</b></div><div><span>Net expectancy</span><b class="' + (net >= 0 ? 'cp-pos' : 'cp-neg') + '">' + sgn(net) + 'R</b></div>' + (tot > 0.15 ? '<div class="cp-warnline">Costs above 0.15R per trade eat most realistic edges. Widen the stop, hold less, or use a more liquid coin.</div>' : '');
        };
        w.addEventListener('input', run); run();
    }

    function streakWidget(w) {
        w.className = 'cc-tool';
        w.innerHTML = '<div class="cc-fields">' + field('st-w', 'Win rate (%)', 45) + field('st-n', 'Number of trades', 100, 1) + '</div><div class="cp-res" id="st-out" role="status"></div>';
        const out = w.querySelector('#st-out');
        const pRun = (n, pl, k) => {
            let state = new Array(k).fill(0); state[0] = 1; let hit = 0;
            for (let t = 0; t < n; t++) {
                const nx = new Array(k).fill(0);
                for (let i = 0; i < k; i++) { const pr = state[i]; if (!pr) continue; nx[0] += pr * (1 - pl); if (i + 1 === k) hit += pr * pl; else nx[i + 1] += pr * pl; }
                state = nx;
            }
            return hit;
        };
        const run = () => {
            const wr = Math.min(100, Math.max(0, num(w.querySelector('#st-w').value))) / 100, n = Math.min(2000, Math.max(1, Math.round(num(w.querySelector('#st-n').value))));
            out.innerHTML = [3, 5, 7, 10].map((k) => '<div><span>At least one run of ' + k + ' losses</span><b>' + Math.round(100 * pRun(n, 1 - wr, k)) + '%</b></div>').join('') + '<div class="cp-small" style="grid-column:1/-1;border:0;padding:0">Assumes independent trades with a fixed win rate. Real results cluster a little more.</div>';
        };
        w.addEventListener('input', run); run();
    }

    // ---------- autosaved notes ----------
    function initNotes(root) {
        root.querySelectorAll('[data-notes]').forEach((n) => {
            const key = n.getAttribute('data-notes');
            const rows = n.getAttribute('data-rows') || '2';
            n.classList.add('cp-note');
            n.innerHTML = '<label for="note-' + esc(key) + '">' + esc(n.getAttribute('data-label')) + '</label><textarea id="note-' + esc(key) + '" rows="' + esc(rows) + '"></textarea><span class="cp-saved" aria-live="polite"></span>';
            const ta = n.querySelector('textarea');
            const saved = n.querySelector('.cp-saved');
            ta.value = state.notes[key] || '';
            if (!state.user || !state.access) { ta.disabled = true; saved.textContent = 'Sign in with an account that has access to save notes.'; return; }
            let t = null;
            ta.addEventListener('input', () => {
                saved.textContent = 'Saving...';
                clearTimeout(t);
                t = setTimeout(async () => {
                    const { error } = await state.client.from('course_notes').upsert({ user_id: state.user.id, course: COURSE, note_key: key, content: ta.value, updated_at: new Date().toISOString() }, { onConflict: 'user_id,course,note_key' });
                    if (!error) state.notes[key] = ta.value;
                    saved.textContent = error ? 'Could not save. Check your connection.' : 'Saved';
                }, 800);
            });
        });
    }

    // ---------- boot ----------
    async function refresh() {
        const { data } = await state.client.auth.getSession();
        state.user = data && data.session ? data.session.user : null;
        await loadUserData();
        renderShell();
        await showLesson();
    }

    (async function boot() {
        showMessage('<p>Loading course...</p>');
        try {
            await loadOutline();
            if (!state.lessons.length) { showMessage('<h2>Course is being set up</h2><p>The lessons are not available yet. Please check back soon.</p>'); return; }
            await refresh();
            state.ready = true;
            let lastId = state.user ? state.user.id : null;
            state.client.auth.onAuthStateChange((event, session) => {
                const id = session && session.user ? session.user.id : null;
                if (event === 'TOKEN_REFRESHED' || id === lastId) return;
                lastId = id;
                setTimeout(() => { refresh(); }, 0);
            });
            window.addEventListener('hashchange', () => { if (state.ready) showLesson(); });
        } catch (err) {
            console.error('[CryptoBolt] Course failed to load:', err && err.message);
            showMessage('<h2>Could not load the course</h2><p>Please refresh the page. If this keeps happening, email <a href="mailto:info@cryptobolt.io">info@cryptobolt.io</a>.</p>');
        }
    })();
})();