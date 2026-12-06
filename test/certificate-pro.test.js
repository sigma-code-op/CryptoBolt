import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// js/certificate-pro.js is a browser script (package.json is type: module): load it in a sandbox with a
// CommonJS-style `module` and no `window`, so it only exports its pure helpers.
const sandbox = { module: { exports: {} }, Uint8Array, Math, JSON, String, Object };
vm.runInNewContext(fs.readFileSync(new URL('../js/certificate-pro.js', import.meta.url), 'utf8'), sandbox);
const C = sandbox.module.exports;

const lessons = Array.from({ length: 5 }, (_, i) => ({ id: 'l' + (i + 1) }));
const prog = (n, score) => { const p = {}; for (let i = 0; i < n; i++) p['l' + (i + 1)] = { completed: true, quiz_score: score, quiz_total: 4, updated_at: '2027-01-0' + (i + 1) + 'T10:00:00Z' }; return p; };

test('summary: incomplete course has no certificate', () => {
  const s = C.summary(lessons, prog(3, 4));
  assert.equal(s.complete, false); assert.equal(s.done, 3); assert.equal(s.next, 'l4'); assert.equal(s.distinction, false);
});
test('summary: complete course, date is the latest completion and distinction needs 90%', () => {
  const s = C.summary(lessons, prog(5, 4));
  assert.equal(s.complete, true); assert.equal(s.finished, '2027-01-05'); assert.equal(s.pct, 100); assert.equal(s.distinction, true);
  const t = C.summary(lessons, prog(5, 3));
  assert.equal(t.complete, true); assert.equal(t.pct, 75); assert.equal(t.distinction, false);
});
test('summary: all lessons done but a quiz never taken is not a distinction', () => {
  const p = prog(5, 4); delete p.l2.quiz_total; delete p.l2.quiz_score;
  assert.equal(C.summary(lessons, p).distinction, false);
});
test('summary: empty lesson list is never complete', () => assert.equal(C.summary([], {}).complete, false));
test('certId is stable, formatted and differs per user', () => {
  assert.equal(C.certId('u-1', 'pro'), C.certId('u-1', 'pro'));
  assert.match(C.certId('u-1', 'pro'), /^CB-PRO-[0-9A-F]{8}$/);
  assert.notEqual(C.certId('u-1', 'pro'), C.certId('u-2', 'pro'));
});
test('cleanName strips markup and control characters and limits length', () => {
  assert.equal(C.cleanName('  <b>Sara</b>\n  Khan '), 'bSara/b Khan');
  assert.equal(C.cleanName('x'.repeat(80)).length, 40);
  assert.equal(C.cleanName(null), '');
});
test('longDate formats ISO dates', () => { assert.equal(C.longDate('2027-01-05'), '5 January 2027'); assert.equal(C.longDate('bad'), ''); });
test('jpegToPdf wraps a jpeg in a one-page PDF', () => {
  const pdf = C.jpegToPdf(new Uint8Array([255, 216, 255, 217]), 1600, 1131);
  const txt = Buffer.from(pdf).toString('latin1');
  assert.ok(txt.startsWith('%PDF-1.4')); assert.ok(txt.includes('/Count 1')); assert.ok(txt.trim().endsWith('%%EOF'));
});

test('Pro course content: 25 lessons, valid quizzes, correct order and no unresolved placeholders', () => {
  const sql = fs.readFileSync(new URL('../supabase/course-pro-seed.sql', import.meta.url), 'utf8');
  const rows = [...sql.matchAll(/insert into public\.course_lessons \(id[^)]*\) values \(\$cb\$([^$]+)\$cb\$, 'pro', (\d+), \$cb\$([^$]*)\$cb\$/g)];
  assert.equal(rows.length, 25);
  assert.deepEqual(rows.map((r) => +r[2]), Array.from({ length: 25 }, (_, i) => i + 1));
  assert.equal(rows[0][1], 'edge-and-expectancy'); assert.equal(rows[1][1], 'risk-and-position-sizing'); assert.equal(rows[24][1], 'thirty-day-program');
  const previews = [...sql.matchAll(/, (true|false)\) on conflict \(id\) do update set position/g)].map((m) => m[1]);
  assert.deepEqual(previews.slice(0, 3), ['true', 'true', 'false']); assert.equal(previews.filter((x) => x === 'true').length, 2);
  for (const m of sql.matchAll(/\$cb\$(\[\{"q".*?\}\])\$cb\$::jsonb/gs)) {
    const quiz = JSON.parse(m[1]);
    assert.ok(quiz.length >= 3);
    for (const q of quiz) { assert.ok(q.answer >= 0 && q.answer < q.options.length); assert.equal(new Set(q.options).size, q.options.length); }
  }
  assert.ok(!/\{[a-z_]+\}|nan%|undefined/i.test(sql.replace(/\$cb\$\[\{"q".*?\]\$cb\$/gs, '')), 'unresolved placeholder in lesson text');
});