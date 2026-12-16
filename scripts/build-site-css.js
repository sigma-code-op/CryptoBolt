#!/usr/bin/env node
// ---------------------------------------------------------------------------
// CryptoBolt v3: build the one stylesheet every public page loads.
//
//   css/site-core.css      tokens, base type, nav, footer, shared parts
//   + component modules    (course, certificate, offer, video),
//                           unchanged sources
//   + css/site-finish.css  brings the modules in line with v3
//   + css/site-alive.css   depth, glow and hover layer (v3.1), always last
//   = css/dist/site.css    (comments stripped, whitespace collapsed)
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
  'site-alive.css',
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