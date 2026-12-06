/* Trading Course Pro certificate: unlock rules, canvas drawing, PNG/PDF/print export and the panel shown in the course player.
   Progress comes from the player (Supabase course_progress). The name and theme are kept in this browser only (cb-cert-pro-v1). */
(function () {
  'use strict';
  var STORE = 'cb-cert-pro-v1', DISTINCTION_PCT = 90, SHARE_URL = 'https://cryptobolt.io/trading-course-pro';
  var SKILLS = ['Expectancy, R and drawdown maths', 'Position sizing and liquidation limits', 'Funding, open interest and order books', 'A written plan and three playbooks', 'Trade management, journaling and review', 'Security, records and a trading budget'];
  var MODULES = 6;

  /* ---------- pure helpers (exported for tests) ---------- */
  function cleanName(s) { return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function pad(s, n) { s = String(s); while (s.length < n) s = '0' + s; return s; }
  function certId(userId, course) {
    var h = 5381, src = String(userId) + '|' + (course || 'pro'), i;
    for (i = 0; i < src.length; i++) h = ((h << 5) + h + src.charCodeAt(i)) >>> 0;
    return 'CB-PRO-' + pad(h.toString(16).toUpperCase(), 8);
  }
  function summary(lessons, progress) {
    lessons = lessons || []; progress = progress || {};
    var done = 0, taken = 0, got = 0, tot = 0, next = null, last = '', i, p;
    for (i = 0; i < lessons.length; i++) {
      p = progress[lessons[i].id];
      if (p && p.completed) { done++; if (p.updated_at && String(p.updated_at) > last) last = String(p.updated_at); } else if (!next) next = lessons[i].id;
      if (p && p.quiz_total > 0) { taken++; got += Math.min(p.quiz_score || 0, p.quiz_total); tot += p.quiz_total; }
    }
    var complete = lessons.length > 0 && done === lessons.length, pct = tot ? Math.round(got / tot * 100) : null;
    return { done: done, total: lessons.length, next: next, taken: taken, pct: pct, complete: complete, finished: complete && last ? last.slice(0, 10) : '', distinction: complete && taken === lessons.length && pct >= DISTINCTION_PCT };
  }
  function longDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return '';
    var n = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return parseInt(m[3], 10) + ' ' + n[parseInt(m[2], 10) - 1] + ' ' + m[1];
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); }
  function jpegToPdf(jpeg, w, h) {
    var pw = 842, ph = Math.round(842 * h / w), chunks = [], offs = [], len = 0;
    function str(s) { var u = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; }
    function push(u) { chunks.push(u); len += u.length; }
    function obj(n, body) { offs[n] = len; push(str(n + ' 0 obj\n' + body + '\nendobj\n')); }
    push(str('%PDF-1.4\n'));
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
    offs[4] = len;
    push(str('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpeg.length + ' >>\nstream\n'));
    push(jpeg); push(str('\nendstream\nendobj\n'));
    var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
    obj(5, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
    var xref = len, x = 'xref\n0 6\n0000000000 65535 f \n', i;
    for (i = 1; i <= 5; i++) x += pad(offs[i], 10) + ' 00000 n \n';
    push(str(x + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF'));
    var out = new Uint8Array(len), p = 0; chunks.forEach(function (c) { out.set(c, p); p += c.length; }); return out;
  }

  /* ---------- drawing ---------- */
  var SANS = '"Space Grotesk","Inter",system-ui,-apple-system,"Segoe UI",sans-serif', MONO = '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace', SERIF = 'Georgia,"Times New Roman",serif';
  var DARK = { bg1: '#07070f', bg2: '#13112a', ink: '#f1f0f7', dim: '#a29fb8', line: 'rgba(255,255,255,.16)', grid: 'rgba(255,255,255,.025)', chip: 'rgba(255,255,255,.06)', a: '#14d38a', b: '#4fd8e8', c: '#a78bfa', gold: '#e8c36a', logoInk: '#06130d', glow: true };
  var LIGHT = { bg1: '#fffdf8', bg2: '#f1eee4', ink: '#0e1826', dim: '#566472', line: 'rgba(14,24,38,.22)', grid: 'rgba(14,24,38,.03)', chip: 'rgba(14,24,38,.05)', a: '#0a9a68', b: '#1393a8', c: '#7c5cd6', gold: '#9a6f0f', logoInk: '#ffffff', glow: false };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function spaced(c, text, cx, y, sp) {
    var ws = [], w = 0, i; for (i = 0; i < text.length; i++) { ws[i] = c.measureText(text.charAt(i)).width; w += ws[i] + (i < text.length - 1 ? sp : 0); }
    var x = cx - w / 2, al = c.textAlign; c.textAlign = 'left'; for (i = 0; i < text.length; i++) { c.fillText(text.charAt(i), x, y); x += ws[i] + sp; } c.textAlign = al;
  }
  function bolt(c, x, y, s) { var p = [[.60, .04], [.18, .56], [.46, .56], [.38, .96], [.82, .38], [.54, .38]]; c.beginPath(); p.forEach(function (q, i) { if (i) c.lineTo(x + q[0] * s, y + q[1] * s); else c.moveTo(x + q[0] * s, y + q[1] * s); }); c.closePath(); c.fill(); }

  function draw(canvas, o) {
    var W = 1600, H = 1131; canvas.width = W; canvas.height = H;
    var c = canvas.getContext('2d'), P = o.theme === 'light' ? LIGHT : DARK, g, i;
    g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, P.bg1); g.addColorStop(1, P.bg2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (P.glow) {
      g = c.createRadialGradient(W / 2, 100, 10, W / 2, 100, 700); g.addColorStop(0, 'rgba(167,139,250,.22)'); g.addColorStop(1, 'rgba(167,139,250,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      g = c.createRadialGradient(W - 100, H - 40, 10, W - 100, H - 40, 600); g.addColorStop(0, 'rgba(20,211,138,.16)'); g.addColorStop(1, 'rgba(20,211,138,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    c.strokeStyle = P.grid; c.lineWidth = 1; c.beginPath(); for (i = 0; i < W; i += 40) { c.moveTo(i, 0); c.lineTo(i, H); } for (i = 0; i < H; i += 40) { c.moveTo(0, i); c.lineTo(W, i); } c.stroke();
    g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, P.gold); g.addColorStop(.5, P.c); g.addColorStop(1, P.b);
    c.lineWidth = 5; c.strokeStyle = g; rr(c, 34, 34, W - 68, H - 68, 24); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = P.line; rr(c, 62, 62, W - 124, H - 124, 14); c.stroke();
    c.strokeStyle = P.gold; c.lineWidth = 5; c.lineCap = 'round';
    [[84, 84, 1, 1], [W - 84, 84, -1, 1], [84, H - 84, 1, -1], [W - 84, H - 84, -1, -1]].forEach(function (k) { c.beginPath(); c.moveTo(k[0] + k[2] * 72, k[1]); c.lineTo(k[0], k[1]); c.lineTo(k[0], k[1] + k[3] * 72); c.stroke(); });
    c.lineCap = 'butt'; c.textBaseline = 'alphabetic';
    /* logo + PRO chip */
    c.font = '700 36px ' + SANS; var tw = c.measureText('CryptoBolt').width, chip = 78, x0 = (W - (64 + 16 + tw + 18 + chip)) / 2;
    g = c.createLinearGradient(x0, 104, x0 + 64, 168); g.addColorStop(0, P.a); g.addColorStop(1, P.b); c.fillStyle = g; rr(c, x0, 104, 64, 64, 16); c.fill();
    c.fillStyle = P.logoInk; bolt(c, x0 + 13, 116, 38);
    c.fillStyle = P.ink; c.textAlign = 'left'; c.fillText('CryptoBolt', x0 + 80, 149);
    c.fillStyle = P.gold; c.globalAlpha = .18; rr(c, x0 + 98 + tw, 118, chip, 36, 18); c.fill(); c.globalAlpha = 1; c.strokeStyle = P.gold; c.lineWidth = 1.5; rr(c, x0 + 98 + tw, 118, chip, 36, 18); c.stroke();
    c.fillStyle = P.gold; c.font = '700 20px ' + SANS; c.fillText('PRO', x0 + 98 + tw + 20, 143); c.textAlign = 'center';
    /* title */
    c.fillStyle = P.ink; c.font = '700 46px ' + SANS; spaced(c, 'CERTIFICATE OF COMPLETION', W / 2, 252, 9);
    c.strokeStyle = P.line; c.lineWidth = 1.5; c.beginPath(); c.moveTo(W / 2 - 330, 282); c.lineTo(W / 2 - 22, 282); c.moveTo(W / 2 + 22, 282); c.lineTo(W / 2 + 330, 282); c.stroke();
    c.fillStyle = P.gold; c.beginPath(); c.moveTo(W / 2, 272); c.lineTo(W / 2 + 10, 282); c.lineTo(W / 2, 292); c.lineTo(W / 2 - 10, 282); c.closePath(); c.fill();
    if (o.distinction) {
      c.fillStyle = P.gold; c.globalAlpha = .16; rr(c, W / 2 - 190, 306, 380, 44, 22); c.fill(); c.globalAlpha = 1; c.strokeStyle = P.gold; c.lineWidth = 1.5; rr(c, W / 2 - 190, 306, 380, 44, 22); c.stroke();
      c.fillStyle = P.gold; c.font = '700 20px ' + SANS; spaced(c, 'WITH DISTINCTION', W / 2, 335, 6);
    }
    c.fillStyle = P.dim; c.font = '400 26px ' + SANS; c.fillText('This certificate is proudly presented to', W / 2, 408);
    var name = o.name || 'Your Name Here', size = 108; do { c.font = 'italic 700 ' + size + 'px ' + SERIF; size -= 4; } while (c.measureText(name).width > 1180 && size > 40);
    var nw = c.measureText(name).width; c.fillStyle = P.ink; c.fillText(name, W / 2, 520);
    var uw = Math.min(Math.max(nw + 140, 720), 1260); g = c.createLinearGradient(W / 2 - uw / 2, 0, W / 2 + uw / 2, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.2, P.gold); g.addColorStop(.8, P.c); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(W / 2 - uw / 2, 544, uw, 3);
    c.fillStyle = P.dim; c.font = '400 26px ' + SANS; c.fillText('for successfully completing all ' + o.total + ' lessons of the paid course', W / 2, 602);
    c.font = '700 62px ' + SANS; var cw = c.measureText('Trading Course Pro').width;
    g = c.createLinearGradient(W / 2 - cw / 2, 0, W / 2 + cw / 2, 0); g.addColorStop(0, P.gold); g.addColorStop(.5, P.c); g.addColorStop(1, P.b); c.fillStyle = g; c.fillText('Trading Course Pro', W / 2, 674);
    c.fillStyle = P.dim; c.font = '400 24px ' + SANS; c.fillText('A complete, testable process for trading crypto with defined risk', W / 2, 714);
    /* skills */
    c.fillStyle = P.ink; c.font = '600 21px ' + SANS; c.textAlign = 'left';
    SKILLS.forEach(function (s, k) {
      var cx = 130 + (k % 3) * 480, cy = 764 + Math.floor(k / 3) * 44;
      c.fillStyle = P.chip; c.beginPath(); c.arc(cx, cy - 7, 13, 0, Math.PI * 2); c.fill(); c.strokeStyle = P.a; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 6, cy - 7); c.lineTo(cx - 1.5, cy - 2); c.lineTo(cx + 6.5, cy - 12); c.stroke(); c.lineCap = 'butt';
      c.fillStyle = P.ink; c.fillText(s, cx + 24, cy);
    });
    c.textAlign = 'center'; c.fillStyle = P.dim; c.font = '400 22px ' + SANS;
    c.fillText(o.total + ' lessons  \u00b7  ' + MODULES + ' modules  \u00b7  ' + (o.questions || 0) + ' quiz questions  \u00b7  trade journal, risk simulator and plan builder' + (o.pct != null ? '  \u00b7  Quiz average ' + o.pct + '%' : ''), W / 2, 852);
    /* bottom row */
    function block(x, label, value, font) { c.fillStyle = P.ink; c.font = font; c.fillText(value, x, 954); c.strokeStyle = P.line; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 190, 972); c.lineTo(x + 190, 972); c.stroke(); c.fillStyle = P.dim; c.font = '600 16px ' + SANS; spaced(c, label, x, 1000, 4); }
    block(300, 'DATE OF COMPLETION', longDate(o.date), '600 30px ' + SANS); block(1300, 'CERTIFICATE ID', o.id, '600 28px ' + MONO);
    var sx = W / 2, sy = 948, R = 64; c.beginPath();
    for (i = 0; i <= 360; i += 2) { var th = i * Math.PI / 180, r = R + 5 * Math.sin(th * 28); if (i) c.lineTo(sx + r * Math.cos(th), sy + r * Math.sin(th)); else c.moveTo(sx + r, sy); }
    c.closePath(); g = c.createLinearGradient(sx - R, sy - R, sx + R, sy + R);
    if (o.distinction) { g.addColorStop(0, '#f6dd94'); g.addColorStop(1, '#c99a2e'); } else { g.addColorStop(0, P.c); g.addColorStop(1, P.b); }
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; c.beginPath(); c.arc(sx, sy, R - 14, 0, Math.PI * 2); c.stroke();
    c.fillStyle = o.distinction ? '#4a3408' : '#0b0620'; bolt(c, sx - 20, sy - 30, 40); c.font = '700 10px ' + SANS; spaced(c, o.distinction ? 'DISTINCTION' : 'PRO GRADUATE', sx, sy + 38, 2);
    c.fillStyle = P.dim; c.font = '400 15px ' + SANS;
    c.fillText('Issued by CryptoBolt for finishing an educational course. It is not a professional qualification, an accreditation or financial advice.', W / 2, 1036);
    c.fillText('cryptobolt.io/trading-course-pro', W / 2, 1054);
  }

  /* ---------- storage and UI ---------- */
  function readStore() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  function writeStore(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {} }
  function download(href, file) { var a = document.createElement('a'); a.href = href; a.download = file; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.parentNode.removeChild(a); }
  function slugName(n) { return n.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'Student'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ctx: { lessons, progress, user, questions } */
  function mount(host, ctx) {
    var st = summary(ctx.lessons, ctx.progress), store = readStore(), uid = ctx.user ? ctx.user.id : 'guest';
    var meta = (ctx.user && ctx.user.user_metadata) || {}, defName = cleanName(meta.full_name || meta.username || '');
    var saved = store[uid] || {}, name = cleanName(saved.name != null ? saved.name : defName), theme = saved.theme === 'light' ? 'light' : 'dark';
    var dots = ctx.lessons.map(function (l, i) { var on = ctx.progress[l.id] && ctx.progress[l.id].completed; return '<li><a class="cert-dot' + (on ? ' is-on' : '') + '" href="#' + esc(l.id) + '" title="' + esc(l.title) + (on ? ' (complete)' : '') + '" aria-label="Lesson ' + (i + 1) + (on ? ', complete' : ', not complete') + '">' + (i + 1) + '</a></li>'; }).join('');
    var left = st.total - st.done, t;
    if (st.complete) t = 'All ' + st.total + ' lessons complete. Add your name and your certificate is ready.' + (st.distinction ? ' You qualify for the With Distinction version.' : ' Score ' + DISTINCTION_PCT + '% or more across all quizzes for With Distinction.');
    else t = st.done + ' of ' + st.total + ' lessons complete. ' + left + (left === 1 ? ' lesson' : ' lessons') + ' to go. Score ' + DISTINCTION_PCT + '% or more across all quizzes for the With Distinction version.';
    host.innerHTML = '<div class="cp-tool-head"><span class="cp-kicker">Trading Course Pro</span><h2 class="cp-title">Your certificate of completion</h2></div>' +
      '<p class="cp-small cpc-status" role="status">' + esc(t) + (st.pct != null ? ' Quiz average so far: ' + st.pct + '%.' : '') + '</p>' +
      '<ol class="cpc-dots" aria-label="Lesson progress">' + dots + '</ol>' +
      '<div class="cpc-wrap' + (st.complete ? '' : ' is-locked') + '"><canvas class="cpc-canvas" aria-label="Certificate preview"></canvas>' + (st.complete ? '' : '<div class="cpc-lock"><b>Locked</b><span>Finish all ' + st.total + ' lessons to unlock it.' + (st.next ? ' <a href="#' + esc(st.next) + '">Next: continue the course</a>' : '') + '</span></div>') + '</div>' +
      '<form class="cpc-form' + (st.complete ? '' : ' is-off') + '" novalidate><label for="cpc-name">Name on the certificate</label><input id="cpc-name" type="text" maxlength="40" autocomplete="name" placeholder="Your full name" value="' + esc(name) + '"' + (st.complete ? '' : ' disabled') + '>' +
      '<label for="cpc-theme">Style</label><select id="cpc-theme"' + (st.complete ? '' : ' disabled') + '><option value="dark">Dark</option><option value="light">Light (best for printing)</option></select></form>' +
      '<div class="cpc-actions"><button type="button" class="mk-btn mk-btn-primary" data-act="png">Download image (PNG)</button><button type="button" class="mk-btn mk-btn-ghost" data-act="pdf">Download PDF</button><button type="button" class="mk-btn mk-btn-ghost" data-act="print">Print</button><button type="button" class="mk-btn mk-btn-ghost" data-act="x">Share on X</button><button type="button" class="mk-btn mk-btn-ghost" data-act="li">Share on LinkedIn</button></div>' +
      '<p class="cp-small cpc-msg" role="status" aria-live="polite"></p>' +
      '<div class="cp-box cpc-what"><h3>What this certificate shows</h3><ul>' + SKILLS.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul><p class="cp-small">It confirms that you finished an educational course. It is not a professional qualification, an accreditation or financial advice.</p></div>';
    var canvas = host.querySelector('.cpc-canvas'), nameIn = host.querySelector('#cpc-name'), themeSel = host.querySelector('#cpc-theme'), msg = host.querySelector('.cpc-msg'), acts = [].slice.call(host.querySelectorAll('[data-act]'));
    themeSel.value = theme;
    var timer = null;
    function opts() { var n = cleanName(nameIn.value), can = st.complete && n.length >= 2; return { can: can, name: n, o: { theme: themeSel.value, name: can ? n : '', date: st.finished || today(), distinction: st.distinction, pct: st.taken === st.total ? st.pct : null, total: st.total, questions: ctx.questions || 0, id: certId(uid, 'pro') } }; }
    function render() { var r = opts(); draw(canvas, r.o); acts.forEach(function (b) { b.disabled = !r.can; }); if (st.complete && !r.can) msg.textContent = 'Type your name (at least 2 letters) to generate the certificate.'; else if (msg.textContent.indexOf('Type your name') === 0) msg.textContent = ''; return r; }
    function later() { clearTimeout(timer); timer = setTimeout(render, 120); }
    nameIn.addEventListener('input', function () { var s = readStore(); s[uid] = s[uid] || {}; s[uid].name = cleanName(nameIn.value); writeStore(s); later(); });
    themeSel.addEventListener('change', function () { var s = readStore(); s[uid] = s[uid] || {}; s[uid].theme = themeSel.value; writeStore(s); render(); });
    acts.forEach(function (b) {
      b.addEventListener('click', function () {
        var r = render(); if (!r.can) return; var act = b.getAttribute('data-act'), file = 'CryptoBolt-Pro-Certificate-' + slugName(r.name);
        if (act === 'png') { canvas.toBlob(function (bl) { if (!bl) return; var u = URL.createObjectURL(bl); download(u, file + '.png'); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); msg.textContent = 'Downloaded the PNG image.'; }, 'image/png'); }
        else if (act === 'pdf') {
          try { var d = canvas.toDataURL('image/jpeg', 0.95).split(',')[1], bin = atob(d), u8 = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); var url = URL.createObjectURL(new Blob([jpegToPdf(u8, canvas.width, canvas.height)], { type: 'application/pdf' })); download(url, file + '.pdf'); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); msg.textContent = 'Downloaded the PDF.'; }
          catch (e) { msg.textContent = 'Could not create the PDF here. Use the PNG download instead.'; }
        } else if (act === 'print') {
          var img = document.createElement('img'); img.className = 'cert-print-img'; img.alt = 'Certificate of completion'; img.src = canvas.toDataURL('image/png');
          var clean = function () { document.documentElement.classList.remove('cert-printing'); if (img.parentNode) img.parentNode.removeChild(img); window.removeEventListener('afterprint', clean); };
          document.body.appendChild(img); document.documentElement.classList.add('cert-printing'); window.addEventListener('afterprint', clean);
          img.onload = function () { window.print(); }; if (img.complete) window.print(); setTimeout(clean, 60000);
        } else {
          var text = 'I just completed Trading Course Pro on CryptoBolt: ' + st.total + ' lessons on expectancy, risk, a written plan, playbooks and testing.';
          var href = act === 'x' ? 'https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(SHARE_URL) : 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(SHARE_URL);
          window.open(href, '_blank', 'noopener'); msg.textContent = 'Opened the share window. Download your certificate to attach it to the post.';
        }
      });
    });
    if (document.fonts && document.fonts.load) { Promise.all([document.fonts.load('700 40px "Space Grotesk"'), document.fonts.load('600 20px "JetBrains Mono"')]).then(render, render); }
    render();
  }

  var api = { cleanName: cleanName, certId: certId, summary: summary, jpegToPdf: jpegToPdf, longDate: longDate, mount: mount, draw: draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.CPCert = api;
})();