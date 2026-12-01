import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(ROOT, 'js/altcoin-profit.js'), 'utf8');
const PAGES = [
  ['fet-profit-calculator', 'fet', 'FET'],
  ['near-profit-calculator', 'near', 'NEAR'],
  ['ankr-profit-calculator', 'ankr', 'ANKR'],
  ['dogecoin-profit-calculator', 'doge', 'DOGE'],
];

// Runs the real calculator script against the page's own default inputs.
function runCalculator(values) {
  const els = {};
  const get = (id) => {
    if (!(id in els)) {
      const cls = new Set();
      els[id] = {
        id, value: values[id] ?? '', textContent: '', listeners: {},
        classList: { toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
        addEventListener(t, f) { this.listeners[t] = f; },
      };
    }
    return els[id];
  };
  const present = new Set(Object.keys(values));
  const document = {
    readyState: 'complete', addEventListener() {},
    getElementById: (id) => (present.has(id) || /-(out|warning)/.test(id) ? get(id) : null),
  };
  vm.runInNewContext(src, { document, Number, Math, String, parseFloat });
  return els;
}

for (const [slug, opt, sym] of PAGES) {
  const html = readFileSync(path.join(ROOT, `${slug}.html`), 'utf8');
  const inputValue = (id) => html.match(new RegExp(`id="${id}"[^>]*value="([^"]*)"`))[1];
  const staticText = (id) => html.match(new RegExp(`id="${id}">([^<]*)<`))[1];

  test(`${slug}: canonical, selected coin and single h1`, () => {
    assert.ok(html.includes(`<link rel="canonical" href="https://cryptobolt.io/${slug}">`));
    assert.ok(html.includes(`<option value="${opt}" data-sym="${sym}" selected>`));
    assert.equal((html.match(/ selected>/g) || []).length, 1);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.ok(readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').includes(`https://cryptobolt.io/${slug}</loc>`));
  });

  test(`${slug}: static results match what the calculator computes`, () => {
    const ids = ['ap-amount', 'ap-buy', 'ap-sell', 'ap-fee', 'ap-target'];
    const values = Object.fromEntries(ids.map((id) => [id, inputValue(id)]));
    const els = runCalculator(values);
    for (const id of ['ap-out-profit', 'ap-out-units', 'ap-out-fees', 'ap-out-proceeds', 'ap-out-roi', 'ap-out-be', 'ap-out-target', 'ap-out-move']) {
      assert.equal(staticText(id), els[id].textContent, id);
    }
  });
}