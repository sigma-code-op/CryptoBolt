#!/usr/bin/env node
// ---------------------------------------------------------------------------
// CryptoBolt v4 "Bolt Noir": build the one stylesheet every public page loads.
//
//   css/site-core.css      tokens, backdrop, type, forms, buttons, nav, page heads,
//                          article typography, tables, cards, footer
//   css/site-home.css      home page (hp-*)
//   + component modules    (video, course, certificate, offer)
//   + css/site-finish.css  calculators, article add-ons, ebook / contact /
//                          release / extension pages, module refinements
//   = css/dist/site.css    (comments stripped, whitespace collapsed)
//
// css/site-alive.css (the v3.1 glow patch) is retired: v4 builds depth in
// from the start instead of layering it on top.
//
// Edit the sources, then run `npm run build:site-css`. Pages point at the
// output through scripts/apply-site-css.py (also run by `npm run build:nav`).
// Terminal pages (app, trade, ai, account, invest, course-pro) do not use it.
// ---------------------------------------------------------------------------
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSS = path.join(ROOT, 'css');
const ORDER = [
  'site-core.css',
  'site-home.css',
  'video.css',
  'course.css',
  'certificate.css',
  'offer.css',
  'site-finish.css',
];

function minify(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/:\s+/g, ':')
    .trim();
}

let out = '/* CryptoBolt site.css - built by scripts/build-site-css.js from css/site-core.css, modules and css/site-finish.css. Do not edit. */\n';
for (const f of ORDER) {
  const src = readFileSync(path.join(CSS, f), 'utf8');
  out += minify(src) + '\n';
}
mkdirSync(path.join(CSS, 'dist'), { recursive: true });
writeFileSync(path.join(CSS, 'dist', 'site.css'), out);
console.log(`css/dist/site.css  ${(Buffer.byteLength(out) / 1024).toFixed(1)} KB from ${ORDER.length} sources`);