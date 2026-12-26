// ---------------------------------------------------------------------------
// Automatic notifications for new releases and new articles.
//
// Every few minutes this reads the live releases.html and blog.html. Anything
// it has not seen before is sent to the "product updates" subscribers, so
// publishing stays just an upload. What has been seen is kept in the
// announced_posts table (supabase/product-updates.sql), so a restart never
// repeats a notification. The first time, everything already online is only
// recorded, not sent.
// ---------------------------------------------------------------------------

import { getSupabaseAdmin, SUPABASE_ADMIN_CONFIGURED } from './supabase-admin.js';
import { PUSH_CONFIGURED } from './push.js';
import { sendToSubscribers } from './announce.js';

const SITE_URL = (process.env.SITE_URL || 'https://cryptobolt.io').replace(/\/$/, '');
const MINUTES = Number(process.env.RELEASE_CHECK_INTERVAL_MINUTES) || 10;

function plainText(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function shorten(text) {
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}

/** Newest first, as on the page. */
export function parseReleases(html) {
  const pattern = /<article class="mkx-rel-entry" id="(rel-[\w-]+)">[\s\S]*?<h2>([\s\S]*?)<\/h2>/g;
  return [...html.matchAll(pattern)].map(([, id, heading]) => ({
    key: `release:${id}`,
    title: 'New on CryptoBolt',
    body: shorten(plainText(heading)),
    url: `/releases#${id}`,
  }));
}

/** Reads the "Blog" JSON-LD block that scripts/build-blog.js writes, newest first. */
export function parseArticles(html) {
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(json);
    } catch {
      continue;
    }
    if (data?.['@type'] !== 'Blog' || !Array.isArray(data.blogPost)) continue;
    return data.blogPost.flatMap((post) => {
      const path = String(post.url || '').match(/^https:\/\/cryptobolt\.io(\/[a-z0-9-]+)(?:\.html)?$/)?.[1];
      if (!path || !post.headline) return [];
      return [{ key: `article:${path}`, title: 'New article on CryptoBolt', body: shorten(String(post.headline)), url: path }];
    });
  }
  return [];
}

const SOURCES = [
  { kind: 'release', path: '/releases', parse: parseReleases },
  { kind: 'article', path: '/blog', parse: parseArticles },
];

async function checkSource(supabase, { kind, path, parse }) {
  const res = await fetch(`${SITE_URL}${path}?t=${Date.now()}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) return;
  const items = parse(await res.text());
  if (items.length === 0) return;

  const { data, error } = await supabase.from('announced_posts').select('key').like('key', `${kind}:%`).limit(1000);
  if (error) throw new Error(error.message);
  const seen = new Set(data.map((row) => row.key));
  const fresh = items.filter((item) => !seen.has(item.key));
  if (fresh.length === 0) return;

  // Recorded before sending: a failed send is better than the same one twice.
  const saved = await supabase.from('announced_posts').insert(fresh.map((item) => ({ key: item.key })));
  if (saved.error) throw new Error(saved.error.message);
  if (seen.size === 0) return; // first run: just remember what is already online

  // Several at once (a bulk upload) still makes only one notification.
  const [newest, ...others] = fresh;
  const body = others.length ? shorten(`${newest.body} (and ${others.length} more)`) : newest.body;
  const result = await sendToSubscribers({ title: newest.title, body, url: newest.url });
  console.log(`[cryptobolt-server] announced ${newest.key}: ${result.sent} sent, ${result.failed} failed`);
}

export async function runReleaseCheck() {
  const supabase = getSupabaseAdmin();
  for (const source of SOURCES) {
    try {
      await checkSource(supabase, source);
    } catch (err) {
      console.error(`[cryptobolt-server] ${source.kind} check failed:`, err?.message || err);
    }
  }
}

export function startReleaseWatcher() {
  if (!SUPABASE_ADMIN_CONFIGURED || !PUSH_CONFIGURED) return;
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    await runReleaseCheck().finally(() => { running = false; });
  };
  setTimeout(tick, 10000).unref();
  setInterval(tick, MINUTES * 60 * 1000).unref();
  console.log(`[cryptobolt-server] Release and article notifications ON, checking every ${MINUTES} min.`);
}