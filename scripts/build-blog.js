#!/usr/bin/env node
// ---------------------------------------------------------------------------
// CryptoBolt: blog build step.
//
// Write a post as plain text + light Markdown in posts/<slug>.md. This
// script turns every posts/*.md file into a full <slug>.html page (using
// templates/post-template.html for all the header/nav/footer/meta boilerplate
// every post shares), and regenerates the two auto-derived parts of
// blog.html: the card grid and the "Blog" JSON-LD schema block, marked with
// <!-- BUILD:...:START/END --> comments. Everything else in blog.html (nav,
// hero, footer) is left untouched.
//
// This is a FULL rebuild every run, same pattern as build-js.js/build-csp.js:
// every post's "Keep reading" related-posts section and blog.html's grid are
// regenerated from every posts/*.md file each time, so adding one new post
// automatically ripples into the older posts' related links and into
// blog.html — you never hand-edit those.
//
// Usage:
//   node scripts/build-blog.js
//   (or: npm run build:blog)
//
// This also re-runs scripts/build-csp.js at the end, since new/changed HTML
// pages need fresh CSP hashes. You don't need to run that separately.
//
// posts/*.md format:
//   title: Post title as it appears as the <h1>
//   meta_title: Shown in the browser tab, before " | CryptoBolt" (optional,
//               falls back to title)
//   og_title: Headline used for social previews + JSON-LD (optional, falls
//             back to title)
//   date: 2026-09-10                  (YYYY-MM-DD)
//   updated: 2026-09-15               (optional, YYYY-MM-DD — set this when
//            you edit a published post; falls back to `date` if omitted.
//            Feeds dateModified in the BlogPosting schema, a freshness
//            signal search engines use.)
//   section: Sentiment                (shown as the small eyebrow label)
//   readtime: 4 min read
//   emoji: 📊                          (blog-card icon)
//   color: rgba(255,176,32,.08)       (optional, blog-card background tint)
//   summary: One or two sentences — used as the meta description, OG/Twitter
//            description, and JSON-LD description.
//   card_summary: Optional shorter blurb for the blog listing card. Falls
//                 back to `summary` if omitted.
//   keywords: comma, separated, seo, keywords   (optional)
//   related: slug-one, slug-two       (optional — posts to show first under
//            "Keep reading"; the newest posts fill any remaining slots)
//   ---
//   Article body in Markdown below the `---` line. Supported: ## / ###
//   headings (each gets an anchor id), blank-line-separated paragraphs,
//   **bold**, [text](url) links, "- " bullet lists, and three extras:
//     > **Example:** ...            callout box (Example, Definition, Key idea, Note, Try it)
//     ![alt text](assets/diagrams/x.svg "Caption")   figure with caption
//     | Col | Col |  pipe tables (first column becomes row headers)
//   Link a term to the glossary with [funding rate](glossary.html#funding-rate).
//   Per-post social image: put a 1200x630 PNG at assets/og/<slug>.png
//   (see scripts/generate-og-images.py); otherwise the shared image is used.
//
// The output filename is the .md filename: posts/btc-dominance.md becomes
// btc-dominance.html at the project root, linked as /btc-dominance.html.
// ---------------------------------------------------------------------------

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'posts');
const TEMPLATE_PATH = path.join(ROOT, 'templates', 'post-template.html');
const BLOG_HTML_PATH = path.join(ROOT, 'blog.html');

const DEFAULT_COLORS = [
  'rgba(255,176,32,.08)',
  'rgba(79,216,232,.08)',
  'rgba(167, 139, 250,.08)',
  'rgba(74,222,128,.08)',
  'rgba(248,113,113,.08)',
];

// ---- tiny frontmatter + Markdown parsing -----------------------------------

function parsePost(raw, slug) {
  const sep = raw.indexOf('\n---');
  if (sep === -1) {
    throw new Error(
      `${slug}.md is missing the "---" line separating frontmatter from the body`
    );
  }

  const frontRaw = raw.slice(0, sep);
  const body = raw.slice(sep + 4).replace(/^\r?\n/, '');

  const fields = {};

  for (const line of frontRaw.split(/\r?\n/)) {
    if (!line.trim()) continue;

    const idx = line.indexOf(':');
    if (idx === -1) continue;

    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();

    fields[key] = value;
  }

  const required = ['title', 'date', 'section', 'readtime', 'summary'];

  for (const key of required) {
    if (!fields[key]) {
      throw new Error(`${slug}.md is missing required field "${key}:"`);
    }
  }

  return {
    slug,
    title: fields.title,
    metaTitle: fields.meta_title || fields.title,
    ogTitle: fields.og_title || fields.title,
    date: fields.date,
    updated: fields.updated || fields.date,
    section: fields.section,
    readtime: fields.readtime,
    emoji: fields.emoji || '📄',
    icon: EMOJI_TO_ICON[fields.emoji] || 'file-text',
    color:
      fields.color ||
      DEFAULT_COLORS[hashSlug(slug) % DEFAULT_COLORS.length],
    summary: fields.summary,
    cardSummary: fields.card_summary || fields.summary,
    keywords: fields.keywords || '',
    related: (fields.related || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
    body,
  };
}

// Maps each post's `emoji:` front-matter value to the Lucide icon rendered on
// its blog card instead. Add an entry here whenever a new post introduces a
// new emoji.
const EMOJI_TO_ICON = {
  '🪝': 'triangle-alert',
  '🤖': 'bot',
  '🧠': 'brain',
  '🎲': 'dice-5',
  '😨': 'gauge',
  '💸': 'banknote',
  '🎯': 'target',
  '⚖️': 'scale',
  '📄': 'file-text',
};

function hashSlug(slug) {
  let h = 0;

  for (const ch of slug) {
    h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  }

  return h;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(text) {
  return escapeHtml(text).replace(/"/g, '&quot;');
}

function inlineMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, text, href) =>
      /^https?:\/\//.test(href)
        ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`
        : `<a href="${href}">${text}</a>`);
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&amp;/g, 'and')
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Reads width/height from an SVG's viewBox so <img> tags can reserve space
// (avoids layout shift) without hand-typing dimensions in every post.
function svgDimensions(src) {
  const file = path.join(ROOT, src);
  if (!existsSync(file) || !src.endsWith('.svg')) return '';
  const m = readFileSync(file, 'utf8').match(/viewBox="[\d.\-]+\s+[\d.\-]+\s+([\d.]+)\s+([\d.]+)"/);
  return m ? ` width="${Math.round(m[1])}" height="${Math.round(m[2])}"` : '';
}

const CALLOUT_LABELS = ['example', 'definition', 'key idea', 'note', 'try it'];

// Converts the Markdown body into the same HTML shape the hand-written posts
// use: <p> paragraphs and <h2>/<h3> headings (with anchor ids), "- " bullet
// lists, plus three small extensions used by the explainer posts:
//   > **Example:** text      -> callout box (also Definition, Key idea, Note, Try it)
//   ![alt](path.svg "Caption") -> <figure> with an accessible <figcaption>
//   | a | b |  pipe tables   -> responsive <table> with scoped headers
// Inline explainer videos: a paragraph that is only {{video:slug}} becomes a player.
const POST_VIDEOS = {
  'leverage-liquidation-explained': { title: 'Leverage and liquidation explained', secs: 50, desc: 'Animated guide to leverage, liquidation distance and why the same dip can liquidate a 10x position but not a 2x one.' },
  'order-book-explained': { title: 'How to read an order book', secs: 48, desc: 'Animated guide to bids, asks, the spread and slippage.' },
  'position-sizing-1-percent-rule': { title: 'Position sizing and the 1% rule', secs: 46, desc: 'Animated guide to sizing a trade from a fixed percentage risk and the stop distance.' },
};
function renderVideo(slug) {
  const v = POST_VIDEOS[slug];
  if (!v) throw new Error('Unknown video: ' + slug);
  // Only the dedicated /<slug>-video watch page carries a real <video> element. Google indexes a
  // video only on a watch page, so posts show a click-to-play poster card that links there
  // (js/video-card.js swaps in a player on click). Keep in sync with the card markup in
  // calculator pages (liquidation-price-calculator, position-size-calculator, ...).
  return [
    `    <figure class="cb-video-frame cb-video-inline cb-vcard" data-video-src="/assets/video/${slug}.mp4" data-video-poster="/assets/video/${slug}.jpg" data-video-label="${escapeAttr(v.title)}, ${v.secs} second animated guide">`,
    `        <a class="cb-vcard-link" href="${slug}-video" aria-label="Watch video: ${escapeAttr(v.title)} (${v.secs} seconds)">`,
    `            <img src="/assets/video/${slug}.jpg" width="1280" height="720" loading="lazy" decoding="async" alt="Video thumbnail: ${escapeAttr(v.title)}">`,
    '            <span class="cb-vcard-play" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8 5v14l11-7z"/></svg></span>',
    `            <span class="cb-vcard-badge" aria-hidden="true">0:${String(v.secs).padStart(2, '0')}</span>`,
    '        </a>',
    `        <figcaption>Watch: ${escapeHtml(v.title)} (${v.secs} seconds, no sound needed). <a href="${slug}-video">Open the full video page</a></figcaption>`,
    '    </figure>',
    '    <script src="js/video-card.js?v=20261218" defer></script>',
  ].join('\n');
}

function markdownToHtml(markdown) {
  const escaped = escapeHtml(markdown);

  const blocks = escaped.trim().split(/\r?\n\s*\r?\n/);

  const html = blocks.map((block) => {
    const trimmed = block.trim();

    if (trimmed.startsWith('### ')) {
      const t = trimmed.slice(4);
      return `    <h3 id="${slugify(t)}">${inlineMarkdown(t)}</h3>`;
    }

    if (trimmed.startsWith('## ')) {
      const t = trimmed.slice(3);
      return `    <h2 id="${slugify(t)}">${inlineMarkdown(t)}</h2>`;
    }

    const vid = trimmed.match(/^\{\{video:([a-z0-9-]+)\}\}$/);
    if (vid) return renderVideo(vid[1]);

    const fig = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (fig) {
      const [, alt, src, caption] = fig;
      return [
        '    <figure class="mk-figure">',
        `        <img src="${src}" alt="${alt.replace(/"/g, '&quot;')}"${svgDimensions(src)} loading="lazy" decoding="async">`,
        caption ? `        <figcaption>${inlineMarkdown(caption)}</figcaption>` : '',
        '    </figure>',
      ]
        .filter(Boolean)
        .join('\n');
    }

    const lines = trimmed.split(/\r?\n/);

    if (lines.every((line) => /^&gt;\s?/.test(line.trim()))) {
      const text = lines.map((line) => line.trim().replace(/^&gt;\s?/, '')).join(' ');
      const label = (text.match(/^\*\*([^*:]+):\*\*/) || [])[1];
      const kind = label && CALLOUT_LABELS.includes(label.toLowerCase())
        ? label.toLowerCase().replace(/\s+/g, '-')
        : 'note';
      return `    <div class="mk-callout mk-callout-${kind}" role="note">${inlineMarkdown(text)}</div>`;
    }

    if (lines.length >= 2 && lines.every((line) => line.trim().startsWith('|'))) {
      const rows = lines.map((line) =>
        line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
      );
      const header = rows[0];
      const body = rows.slice(/^[\s:|-]+$/.test(lines[1]) ? 2 : 1);
      return [
        '    <div class="mk-table-wrap">',
        '        <table class="mk-table">',
        `            <thead><tr>${header.map((c) => `<th scope="col">${inlineMarkdown(c)}</th>`).join('')}</tr></thead>`,
        '            <tbody>',
        ...body.map(
          (r) =>
            `                <tr>${r
              .map((c, i) => (i === 0 ? `<th scope="row">${inlineMarkdown(c)}</th>` : `<td>${inlineMarkdown(c)}</td>`))
              .join('')}</tr>`
        ),
        '            </tbody>',
        '        </table>',
        '    </div>',
      ].join('\n');
    }

    const isList = lines.every((line) =>
      line.trim().startsWith('- ')
    );

    if (isList) {
      const items = lines
        .map(
          (line) =>
            `        <li>${inlineMarkdown(
              line.trim().slice(2)
            )}</li>`
        )
        .join('\n');

      return `    <ul>\n${items}\n    </ul>`;
    }

    const joined = lines.join(' ');

    return `    <p>${inlineMarkdown(joined)}</p>`;
  });

  return html.join('\n');
}

// The rest of the site's .html files use CRLF line endings; match that so
// generated/updated files don't show up as an all-lines-changed diff.
function toCrlf(text) {
  return text.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
}

function wordCount(markdown) {
  return markdown
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .length;
}

// ---- rendering --------------------------------------------------------------

function renderBlogCard(post, headingTag) {
  return [
    `        <a href="${post.slug}" class="mk-blog-card">`,
    existsSync(path.join(ROOT, 'assets', 'blog-covers', `${post.section.toLowerCase().replace(/[^a-z]/g, '-')}.webp`))
      ? `            <div class="mk-blog-cover mk-blog-cover-img" style="background:${post.color};"><img src="assets/blog-covers/${post.section.toLowerCase().replace(/[^a-z]/g, '-')}.webp" alt="" width="720" height="378" loading="lazy" decoding="async"></div>`
      : `            <div class="mk-blog-cover" style="background:${post.color};"><i data-lucide="${post.icon}" width="26" height="26" stroke-width="1.8"></i></div>`,
    `            <div class="mk-blog-body">`,
    `                <span class="mk-blog-meta">${escapeHtml(
      post.section
    )} · ${escapeHtml(post.readtime)}</span>`,
    `                <${headingTag}>${escapeHtml(
      post.title
    )}</${headingTag}>`,
    `                <p>${escapeHtml(post.cardSummary)}</p>`,
    `                <span class="mk-blog-read">Read the post <i data-lucide="arrow-right" class="mk-btn-icon" width="13" height="13" stroke-width="2.4"></i></span>`,
    `            </div>`,
    `        </a>`,
  ].join('\n');
}


// ---------------------------------------------------------------------------
// Per-article enrichment (data/post-extras.json): an "At a glance" summary,
// an interactive "Try the numbers" widget (js/article-extras.js), a
// myth-vs-reality card and a one-question self-check quiz.
// ---------------------------------------------------------------------------
const EXTRAS_PATH = path.join(ROOT, 'data', 'post-extras.json');
const POST_EXTRAS = existsSync(EXTRAS_PATH) ? JSON.parse(readFileSync(EXTRAS_PATH, 'utf8')) : {};
const WIDGET_TITLES = {
  recovery: 'Loss and recovery', halving: 'Bitcoin supply timeline', expectancy: 'Win rate and expectancy',
  dca: 'DCA versus a lump sum', funding: 'What funding costs you', breakeven: 'Break-even after fees',
  slippage: 'Market order slippage', il: 'Impermanent loss', size: 'Position size from risk',
  liq: 'Leverage and liquidation distance', apy: 'APR to APY',
};

function renderExtrasTop(slug, bodyHtml) {
  const x = POST_EXTRAS[slug];
  if (!x) return '';
  const out = [];
  const heads = [...bodyHtml.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)];
  out.push('    <aside class="cb-glance" aria-labelledby="glance-h">');
  out.push('        <h2 id="glance-h" class="cb-glance-title">At a glance</h2>');
  out.push('        <ul>' + x.takeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('') + '</ul>');
  if (x.facts && x.facts.length) {
    out.push('        <dl class="cb-facts">' + x.facts.map(([v, l]) =>
      `<div><dt>${escapeHtml(v)}</dt><dd>${escapeHtml(l)}</dd></div>`).join('') + '</dl>');
  }
  if (heads.length > 2) {
    out.push('        <nav class="cb-toc" aria-label="In this article"><span>Jump to</span>' +
      heads.map((m) => `<a href="#${m[1]}">${m[2].replace(/<[^>]+>/g, '')}</a>`).join('') + '</nav>');
  }
  out.push('    </aside>');
  if (x.widget) {
    out.push(`    <section class="cb-widget" data-widget="${x.widget}" aria-label="${escapeAttr(WIDGET_TITLES[x.widget] || 'Interactive calculator')}">`);
    out.push(`        <h2 class="cb-widget-title">Try the numbers: ${escapeHtml(WIDGET_TITLES[x.widget] || '')}</h2>`);
    out.push('        <div class="cb-widget-body"></div>');
    out.push('        <noscript><p>This interactive example needs JavaScript.</p></noscript>');
    out.push('    </section>');
  }
  return out.join('\n');
}

function renderExtrasBottom(slug) {
  const x = POST_EXTRAS[slug];
  if (!x) return '';
  const out = [];
  if (x.myth) {
    out.push('    <section class="cb-myth" aria-label="Myth versus reality">');
    out.push(`        <div class="cb-myth-a"><h3>Myth</h3><p>${escapeHtml(x.myth)}</p></div>`);
    out.push(`        <div class="cb-myth-b"><h3>Reality</h3><p>${escapeHtml(x.reality)}</p></div>`);
    out.push('    </section>');
  }
  if (x.quiz) {
    const q = x.quiz;
    out.push(`    <section class="cb-quiz" data-answer="${q.a}" aria-labelledby="quiz-h">`);
    out.push('        <h2 id="quiz-h">Quick check</h2>');
    out.push(`        <p class="cb-quiz-q">${escapeHtml(q.q)}</p>`);
    out.push('        <div class="cb-quiz-opts" role="group" aria-label="Answer choices">' +
      q.o.map((o, i) => `<button type="button" data-i="${i}">${escapeHtml(o)}</button>`).join('') + '</div>');
    out.push(`        <p class="cb-quiz-fb" role="status" aria-live="polite" hidden data-explain="${escapeAttr(q.e)}"></p>`);
    out.push('    </section>');
  }
  return out.join('\n');
}

function renderFaqSchema(body) {
  const m = body.match(/^## Frequently asked questions\s*\r?\n([\s\S]*?)(?=^## |\s*$(?![\s\S]))/m);
  if (!m) return '';
  const items = [];
  const re = /^### (.+?)\r?\n+([\s\S]*?)(?=^### |(?![\s\S]))/gm;
  let q;
  while ((q = re.exec(m[1]))) {
    const answer = q[2].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`>]/g, '').replace(/\s+/g, ' ').trim();
    if (answer) items.push({ '@type': 'Question', name: q[1].replace(/[*_`]/g, '').trim(), acceptedAnswer: { '@type': 'Answer', text: answer } });
  }
  if (items.length < 2) return '';
  const json = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items }, null, 2).replace(/</g, '\\u003c');
  return '    <script type="application/ld+json">\n' + json + '\n    </script>';
}

function renderPostPage(template, post, related) {
  const relatedHtml = related
    .map((p) => renderBlogCard(p, 'h3'))
    .join('\n');

  // Values that land inside JSON-LD must be JSON-escaped, not HTML-escaped:
  // a title containing straight quotes used to produce invalid structured data.
  const json = (v) => JSON.stringify(v).slice(1, -1);
  const ogImagePath = existsSync(path.join(ROOT, 'assets', 'og', `${post.slug}.png`))
    ? `assets/og/${post.slug}.png`
    : 'assets/og-image.png';

  return template
    .split('{{JSON_OG_TITLE}}')
    .join(json(post.ogTitle))
    .split('{{JSON_SUMMARY}}')
    .join(json(post.summary))
    .split('{{JSON_TITLE}}')
    .join(json(post.title))
    .split('{{JSON_SECTION}}')
    .join(json(post.section))
    .split('{{OG_IMAGE}}')
    .join(`https://cryptobolt.io/${ogImagePath}`)
    .split('{{META_TITLE}}')
    .join(escapeHtml(post.metaTitle))
    .split('{{SUMMARY}}')
    .join(escapeAttr(post.summary))
    .split('{{KEYWORDS}}')
    .join(escapeAttr(post.keywords))
    .split('{{SLUG}}')
    .join(post.slug)
    .split('{{OG_TITLE}}')
    .join(escapeAttr(post.ogTitle))
    .split('{{TITLE}}')
    .join(escapeHtml(post.title))
    .split('{{SECTION}}')
    .join(escapeAttr(post.section))
    .split('{{SECTION_UPPER}}')
    .join(escapeHtml(post.section).toUpperCase())
    .split('{{READTIME_UPPER}}')
    .join(escapeHtml(post.readtime).toUpperCase())
    .split('{{DATE}}')
    .join(post.date)
    .split('{{UPDATED_DATE}}')
    .join(post.updated)
    .split('{{WORD_COUNT}}')
    .join(String(wordCount(post.body)))
    .split('{{FAQ_SCHEMA}}')
    .join(renderFaqSchema(post.body))
    .split('{{EXTRAS_TOP}}')
    .join(renderExtrasTop(post.slug, markdownToHtml(post.body)))
    .split('{{EXTRAS_BOTTOM}}')
    .join(renderExtrasBottom(post.slug))
    .split('{{BODY_HTML}}')
    .join(markdownToHtml(post.body))
    .split('{{RELATED_HTML}}')
    .join(relatedHtml);
}

function renderBlogGrid(posts) {
  const cards = posts
    .map((p) => renderBlogCard(p, 'h2'))
    .join('\n');

  return `<div class="mk-blog-grid">\n${cards}\n</div>`;
}

function renderBlogSchema(posts) {
  const entries = posts
    .map((p) =>
      [
        '        {',
        '          "@type": "BlogPosting",',
        `          "headline": ${JSON.stringify(p.ogTitle)},`,
        `          "url": ${JSON.stringify(
          `https://cryptobolt.io/${p.slug}`
        )},`,
        `          "datePublished": ${JSON.stringify(p.date)},`,
        '          "author": { "@type": "Person", "name": "Harman", "url": "https://cryptobolt.io/about" }',
        '        }',
      ].join('\n')
    )
    .join(',\n');

  return [
    '<script type="application/ld+json">',
    '{',
    '  "@context": "https://schema.org",',
    '  "@type": "Blog",',
    '  "name": "CryptoBolt Blog",',
    '  "url": "https://cryptobolt.io/blog.html",',
    '  "publisher": { "@type": "Organization", "name": "CryptoBolt", "url": "https://cryptobolt.io/" },',
    '  "description": "Short, practical notes from CryptoBolt on reading the Fear & Greed index, spot vs futures mechanics, and how the AI research pass stays grounded in real data.",',
    '  "blogPost": [',
    entries,
    '  ]',
    '}',
    '</script>',
  ].join('\n');
}

function replaceBetweenMarkers(html, marker, replacement) {
  const re = new RegExp(
    `(<!-- BUILD:${marker}:START[^>]*-->\\r?\\n)[\\s\\S]*?(\\r?\\n[ \\t]*<!-- BUILD:${marker}:END -->)`
  );

  if (!re.test(html)) {
    throw new Error(
      `Could not find BUILD:${marker} markers in blog.html — did someone remove them?`
    );
  }

  return html.replace(
    re,
    (_, start, end) => `${start}${replacement}${end}`
  );
}

// Keeps <lastmod> in sitemap.xml at least as new as each post's `updated:` date, so a
// content edit in posts/*.md is reflected to crawlers without a manual step. A later
// lastmod that was set on purpose (layout or markup change without an `updated:` bump)
// is kept: the build never moves a date backwards, so it stays reproducible in CI.
function syncSitemapLastmod(posts) {
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  if (!existsSync(sitemapPath)) return;
  let xml = readFileSync(sitemapPath, 'utf8');
  for (const p of posts) {
    const re = new RegExp(
      `(<loc>https://cryptobolt\\.io/${p.slug}</loc>\\s*<lastmod>)([^<]*)(</lastmod>)`
    );
    xml = xml.replace(re, (m, start, current, end) =>
      `${start}${current > p.updated ? current : p.updated}${end}`);
  }
  writeFileSync(sitemapPath, xml);
}

// ---- main -------------------------------------------------------------------

function main() {
  if (!existsSync(POSTS_DIR)) {
    console.log(
      '[build-blog] No posts/ directory found — nothing to do.'
    );
    return;
  }

  const template = readFileSync(TEMPLATE_PATH, 'utf8');

  const files = readdirSync(POSTS_DIR).filter((f) =>
    f.endsWith('.md')
  );

  if (files.length === 0) {
    console.log(
      '[build-blog] No .md files in posts/ — nothing to do.'
    );
    return;
  }

  const posts = files.map((file) => {
    const slug = file.replace(/\.md$/, '');

    const raw = readFileSync(
      path.join(POSTS_DIR, file),
      'utf8'
    );

    return parsePost(raw, slug);
  });

  // Newest first, everywhere (grid, schema, related lists).
  posts.sort((a, b) =>
    a.date < b.date ? 1 : a.date > b.date ? -1 : 0
  );

  for (const post of posts) {
    const others = posts.filter((p) => p.slug !== post.slug);
    const explicit = post.related
      .map((slug) => {
        const hit = others.find((p) => p.slug === slug);
        if (!hit) console.warn(`[build-blog] ${post.slug}.md: related slug "${slug}" has no matching post`);
        return hit;
      })
      .filter(Boolean);
    const related = [...explicit, ...others.filter((p) => !explicit.includes(p))].slice(0, 3);

    const html = toCrlf(
      renderPostPage(template, post, related)
    );

    const outPath = path.join(
      ROOT,
      `${post.slug}.html`
    );

    writeFileSync(outPath, html);

    console.log(
      `[build-blog] wrote ${post.slug}.html`
    );
  }

  let blogHtml = readFileSync(
    BLOG_HTML_PATH,
    'utf8'
  );

  blogHtml = replaceBetweenMarkers(
    blogHtml,
    'BLOG_GRID',
    toCrlf(renderBlogGrid(posts))
  );

  blogHtml = replaceBetweenMarkers(
    blogHtml,
    'BLOG_SCHEMA',
    toCrlf(renderBlogSchema(posts))
  );

  writeFileSync(
    BLOG_HTML_PATH,
    blogHtml
  );

  syncSitemapLastmod(posts);

  console.log(
    `[build-blog] updated blog.html (${posts.length} post${
      posts.length === 1 ? '' : 's'
    })`
  );

  console.log(
    '[build-blog] refreshing CSP hashes for the pages we just wrote...'
  );

  execFileSync(
    process.execPath,
    [path.join(__dirname, 'build-csp.js')],
    {
      stdio: 'inherit',
    }
  );

  console.log(
    '[build-blog] Done. Review the diff, then deploy as usual.'
  );
}

main();