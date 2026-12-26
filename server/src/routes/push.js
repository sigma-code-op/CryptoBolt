// ---------------------------------------------------------------------------
// Push subscription endpoints for closed-tab price alerts (js/23-push-alerts.js,
// lib/alert-checker.js, supabase/schema.sql's push_subscriptions table).
//
// These go through the server rather than letting the browser write to
// push_subscriptions directly with the anon key, because writing a row
// requires knowing WHICH visitor it belongs to — that means verifying the
// visitor's Supabase access token server-side first. (The alternative —
// trusting a user_id the browser sends in the request body — would let
// anyone register a push endpoint against someone else's account.)
// ---------------------------------------------------------------------------

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getSupabaseAdmin, SUPABASE_ADMIN_CONFIGURED } from '../lib/supabase-admin.js';
import { getVapidPublicKey, PUSH_CONFIGURED } from '../lib/push.js';
import { sendToSubscribers } from '../lib/announce.js';

const router = Router();

const pushLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many push subscription requests. Please wait and try again.' },
});

// The owner's update box has its own count, so loading the account page (which calls the
// routes above) can't use up the requests needed to send an update.
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a few minutes and try again.' },
});

async function requireUser(req, res) {
  if (!SUPABASE_ADMIN_CONFIGURED) {
    res.status(503).json({ error: "Push alerts aren't set up on this deployment yet." });
    return null;
  }
  const authHeader = req.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Missing Authorization header.' });
    return null;
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    res.status(401).json({ error: 'Invalid or expired session — please sign in again.' });
    return null;
  }
  return data.user;
}

function isValidSubscription(sub) {
  return (
    sub &&
    typeof sub.endpoint === 'string' &&
    sub.endpoint.length > 0 &&
    sub.endpoint.length < 2000 &&
    sub.keys &&
    typeof sub.keys.p256dh === 'string' &&
    typeof sub.keys.auth === 'string'
  );
}

// =========================================================
// GET /api/push/vapid-public-key
// =========================================================
router.get('/api/push/vapid-public-key', (_req, res) => {
  if (!PUSH_CONFIGURED) {
    return res.status(503).json({ error: "Push alerts aren't set up on this deployment yet." });
  }
  res.json({ publicKey: getVapidPublicKey() });
});

// =========================================================
// POST /api/push/subscribe
// body: { subscription: PushSubscriptionJSON }
// =========================================================
router.post('/api/push/subscribe', pushLimiter, async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;

  const { subscription } = req.body || {};
  if (!isValidSubscription(subscription)) {
    return res.status(400).json({ error: 'Invalid push subscription payload.' });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: user.id,
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
    { onConflict: 'endpoint' }
  );

  if (error) {
    console.error('[cryptobolt-server] push subscribe failed:', error.message);
    return res.status(500).json({ error: 'Could not save push subscription.' });
  }
  return res.json({ ok: true });
});

// =========================================================
// POST /api/push/unsubscribe
// body: { endpoint: string }
// =========================================================
router.post('/api/push/unsubscribe', pushLimiter, async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;

  const { endpoint } = req.body || {};
  if (typeof endpoint !== 'string' || !endpoint) {
    return res.status(400).json({ error: 'Missing endpoint.' });
  }

  const supabase = getSupabaseAdmin();
  // Scoped to this user's own id as well as the endpoint, so one visitor can't unsubscribe
  // another visitor's device even if they somehow guessed its endpoint URL.
  const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', user.id);

  if (error) {
    console.error('[cryptobolt-server] push unsubscribe failed:', error.message);
    return res.status(500).json({ error: 'Could not remove push subscription.' });
  }
  return res.json({ ok: true });
});

// =========================================================
// Product update notifications (js/29-updates.js on account.html).
// Separate switch from price alerts: push_subscriptions.updates, on for new subscriptions.
// Only the account whose email matches ADMIN_EMAIL can send one.
// =========================================================
function isAdmin(user) {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  return Boolean(
    adminEmail && user?.email_confirmed_at && String(user.email || '').toLowerCase() === adminEmail
  );
}

// POST /api/push/updates  body: { endpoint, enabled? }  -> { enabled }
router.post('/api/push/updates', pushLimiter, async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;

  const { endpoint, enabled } = req.body || {};
  if (typeof endpoint !== 'string' || !endpoint || endpoint.length >= 2000) {
    return res.status(400).json({ error: 'Missing endpoint.' });
  }

  const supabase = getSupabaseAdmin();
  const table = supabase.from('push_subscriptions');
  const query =
    typeof enabled === 'boolean' ? table.update({ updates: enabled }).select('updates') : table.select('updates');
  const { data, error } = await query.eq('endpoint', endpoint).eq('user_id', user.id);

  if (error) {
    console.error('[cryptobolt-server] push updates setting failed:', error.message);
    return res.status(500).json({ error: 'Could not save your choice.' });
  }
  if (enabled === true && !data?.length) {
    return res.status(404).json({ error: 'This browser is not subscribed yet. Please try again.' });
  }
  return res.json({ enabled: Boolean(data?.[0]?.updates) });
});

// GET /api/push/admin  -> { admin, devices }
router.get('/api/push/admin', adminLimiter, async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!isAdmin(user)) return res.json({ admin: false });

  const { count, error } = await getSupabaseAdmin()
    .from('push_subscriptions')
    .select('id', { count: 'exact', head: true })
    .eq('updates', true);
  if (error) {
    console.error('[cryptobolt-server] push device count failed:', error.message);
    return res.status(500).json({ error: 'Could not count devices.' });
  }
  return res.json({ admin: true, devices: count || 0 });
});

// POST /api/push/announce  body: { title, body, url }  -> { sent, failed }
router.post('/api/push/announce', adminLimiter, async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!isAdmin(user)) return res.status(403).json({ error: 'Only the site owner can send updates.' });
  if (!PUSH_CONFIGURED) return res.status(503).json({ error: "Push isn't set up on this deployment." });

  const title = String(req.body?.title || '').trim();
  const body = String(req.body?.body || '').trim();
  const url = String(req.body?.url || '/').trim();
  if (!title || title.length > 60 || !body || body.length > 160) {
    return res.status(400).json({ error: 'Title (up to 60 characters) and message (up to 160) are required.' });
  }
  // A path on this site only, such as /chrome-extension.
  if (!/^\/(?![/\\])[^\s\\]{0,200}$/.test(url)) {
    return res.status(400).json({ error: 'The link must be a page on your site, starting with /.' });
  }

  try {
    return res.json(await sendToSubscribers({ title, body, url }));
  } catch (err) {
    console.error('[cryptobolt-server] push announce failed:', err.message);
    return res.status(500).json({ error: 'Could not read the list of devices.' });
  }
});

export default router;