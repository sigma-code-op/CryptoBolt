// ---------------------------------------------------------------------------
// Sends one notification to every device that turned "product updates" on
// (push_subscriptions.updates). Used by the send box on the account page
// (routes/push.js) and by the automatic release/article watcher.
// ---------------------------------------------------------------------------

import { getSupabaseAdmin } from './supabase-admin.js';
import { sendPush } from './push.js';

const PAGE = 1000;

/** Returns { sent, failed }. Throws if the list of devices can't be read. */
export async function sendToSubscribers({ title, body, url }) {
  const supabase = getSupabaseAdmin();
  const payload = { title, body, url, tag: `cryptobolt-update-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('updates', true)
      .order('id')
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < PAGE) break;
  }

  let sent = 0;
  const expired = [];
  for (let i = 0; i < rows.length; i += 50) {
    await Promise.all(
      rows.slice(i, i + 50).map(async (row) => {
        const result = await sendPush(row, payload);
        if (result.ok) sent += 1;
        else if (result.expired) expired.push(row.id);
      })
    );
  }
  for (let i = 0; i < expired.length; i += 100) {
    await supabase.from('push_subscriptions').delete().in('id', expired.slice(i, i + 100));
  }
  return { sent, failed: rows.length - sent };
}