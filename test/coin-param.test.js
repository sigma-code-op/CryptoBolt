import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(ROOT, 'js/altcoin-profit.js'), 'utf8');

function run(search) {
  const els = {};
  const opts = ['BTC', 'FET', 'NEAR', 'DOGE'].map((s) => ({ getAttribute: (k) => (k === 'data-sym' ? s : s.toLowerCase()), value: s.toLowerCase() }));
  const get = (id) => (els[id] ||= { id, value: id === 'ap-coin' ? 'fet' : '1', textContent: '', options: id === 'ap-coin' ? opts : undefined, selectedIndex: 1, addEventListener() {}, classList: { toggle() {} } });
  const document = { readyState: 'complete', addEventListener() {}, getElementById: (id) => get(id) };
  vm.runInNewContext(src, { document, Number, Math, String, parseFloat, URLSearchParams, location: { search }, encodeURIComponent });
  return els;
}

test('?coin=NEAR preselects NEAR', () => {
  const els = run('?coin=NEAR');
  assert.equal(els['ap-coin'].selectedIndex, 2);
  assert.equal(els['ap-out-coin'].textContent, 'NEAR');
});
test('unknown or malformed coin is ignored', () => {
  assert.equal(run('?coin=ZZZZ')['ap-coin'].selectedIndex, 1);
  assert.equal(run('?coin=<script>')['ap-coin'].selectedIndex, 1);
});