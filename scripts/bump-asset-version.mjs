#!/usr/bin/env node
// Bumps the ?v= cache-buster on shared assets that change often (css/mega-nav.css, css/theme.css,
// css/dist/bundle-*.css, js/mega-nav.js, js/lucide-slim.js, js/dist/bundle-index.js, js/cookie-consent.js,
// js/pro-tools.js, js/liquidation-calculator.js)
// in every HTML page and template. Run it after editing any of them.
// Usage: node scripts/bump-asset-version.mjs [version]   (default 20261205b)
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
const V = process.argv[2] || '20261205b';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const dirs = [root, path.join(root, 'templates')];
const re = /(mega-nav\.css|theme\.css|bundle-(?:index|marketing|home|ai)\.css|mega-nav\.js|lucide-slim\.js|bundle-index\.js|cookie-consent\.js|pro-tools\.js|liquidation-calculator\.js)\?v=[0-9a-z]+/g;
let changed = 0;
for (const d of dirs) {
  if (!existsSync(d)) continue;
  for (const f of readdirSync(d)) {
    if (!/\.(html|tmpl|htm)$/.test(f)) continue;
    const p = path.join(d, f);
    const t = readFileSync(p, 'utf8');
    const n = t.replace(re, `$1?v=${V}`);
    if (n !== t) { writeFileSync(p, n); changed++; }
  }
}
console.log(`Updated ${changed} files to ?v=${V}`);