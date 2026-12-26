// ---------------------------------------------------------------------------
// CryptoBolt service worker — closed-tab price alerts only.
//
// This does NOT do offline caching / "add to home screen" style asset
// precaching on purpose: CryptoBolt is a live-data dashboard (prices,
// charts, AI insight), so serving a stale cached copy while offline would
// be actively misleading. Its only job is to receive a Web Push event from
// the server (server/src/lib/alert-checker.js, via server/src/lib/push.js)
// and show a system notification, which works even when every CryptoBolt
// tab is closed.
//
// Registered from js/23-push-alerts.js with `navigator.serviceWorker.register('/sw.js')`.
// Must live at the site root (not under /js/) so its default scope covers the whole origin.
// ---------------------------------------------------------------------------

self.addEventListener('install', () => {
  // Activate immediately rather than waiting for all existing tabs to close — there's no
  // cached-asset versioning here to worry about invalidating.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = { title: 'CryptoBolt Alert', body: 'A price alert triggered.', url: '/' };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    // Non-JSON payload (shouldn't happen — push.js always sends JSON) — fall back to defaults.
  }

  const show = () =>
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/assets/apple-touch-icon.png',
      badge: '/assets/favicon-48.png',
      data: { url: data.url || '/' },
      // Product updates send their own tag so they don't replace a price alert.
      tag: data.tag || 'cryptobolt-price-alert',
    });

  event.waitUntil(
    (async () => {
      // A price alert (no tag) goes to the page as a popup when the site is on screen.
      // Only Chrome-family browsers: Safari expects a system notification for every push.
      if (!data.tag && /Chrome|Chromium/.test(self.navigator.userAgent) && (await showInPage(data.body))) return;
      await show();
    })()
  );
});

// Resolves true only if a visible CryptoBolt page confirms it showed the popup.
async function showInPage(body) {
  const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const answers = pages
    .filter((page) => page.visibilityState === 'visible')
    .map(
      (page) =>
        new Promise((resolve) => {
          const channel = new MessageChannel();
          const finish = (shownInPage) => {
            clearTimeout(timer);
            channel.port1.close();
            resolve(shownInPage);
          };
          const timer = setTimeout(() => finish(false), 1500);
          channel.port1.onmessage = () => finish(true);
          page.postMessage({ type: 'cw-price-alert', body }, [channel.port2]);
        })
    );
  return (await Promise.all(answers)).includes(true);
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const existing = allClients.find((c) => c.url.includes(self.location.origin));
      if (existing) {
        existing.focus();
        existing.navigate(targetUrl);
      } else {
        self.clients.openWindow(targetUrl);
      }
    })()
  );
});