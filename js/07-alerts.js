// ---------- Price alert list rendering and threshold checking (with sound + browser notification). ----------
    function requestNotificationPermission() {
        if (notificationPermissionRequested || !('Notification' in window)) return;
        notificationPermissionRequested = true;
        if (Notification.permission === 'default') Notification.requestPermission();
        // Also try to enable closed-tab push delivery (js/23-push-alerts.js) for this alert —
        // a no-op if the visitor isn't signed in or this deployment hasn't set up push; either
        // way, the in-tab notification above still works regardless.
        if (window.cwPushAlerts) window.cwPushAlerts.enable();
    }

    function describeAlert(a) {
        if (a.direction === 'above') return `▲ Above $${a.target}`;
        if (a.direction === 'below') return `▼ Below $${a.target}`;
        if (a.direction === 'pct_up') return `▲ Rises ${a.target}% (from $${a.basePrice})`;
        if (a.direction === 'pct_down') return `▼ Falls ${a.target}% (from $${a.basePrice})`;
        return '';
    }

    function renderAlertsList() {
        const list = document.getElementById('alerts-list');
        if (!selectedAsset) { list.innerHTML = '<p class="text-gray-600 text-[10px]">Select an asset first.</p>'; return; }
        const alerts = priceAlerts[selectedAsset.id] || [];
        if (alerts.length === 0) { list.innerHTML = '<p class="text-gray-600 text-[10px]">No alerts set for this asset.</p>'; return; }

        list.innerHTML = alerts.map(a => `
            <div class="flex items-center justify-between bg-gray-900/60 border border-gray-800 rounded px-2 py-1">
                <span class="${a.direction === 'above' || a.direction === 'pct_up' ? 'text-[#14d38a]' : 'text-[#ff4d6a]'}">${describeAlert(a)}</span>
                <button aria-label="Remove alert" class="text-gray-500 hover:text-[#ff4d6a] cursor-pointer alert-remove" data-id="${a.id}"><i data-lucide="x" width="12" height="12" stroke-width="2.4"></i></button>
            </div>
        `).join('');

        list.querySelectorAll('.alert-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                priceAlerts[selectedAsset.id] = (priceAlerts[selectedAsset.id] || []).filter(a => a.id !== id);
                localStorage.setItem('cw_alerts', JSON.stringify(priceAlerts));
                renderAlertsList(); if (typeof updateChartOverlayLines === "function") updateChartOverlayLines();
            });
        });
    }

    // ---------- Feature: Alert History ----------
    // Active alerts disappear once they trigger (by design). This keeps a rolling log of the
    // last 20 triggers across all assets so a person can look back at what fired and when.
    const ALERT_HISTORY_MAX = 20;
    function logAlertHistory(asset, alertDesc) {
        const history = safeJSONParse(localStorage.getItem('cw_alert_history'), []);
        // id lets requestAlertExplanation() (below) find this exact entry again once its
        // async AI note comes back, without disturbing anything else in the log.
        const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        history.unshift({ id, time: Date.now(), asset: asset.baseAsset, desc: alertDesc, price: asset.price, aiNote: null });
        localStorage.setItem('cw_alert_history', JSON.stringify(history.slice(0, ALERT_HISTORY_MAX)));
        if (!document.getElementById('alert-history-list').classList.contains('hidden')) renderAlertHistory();
        return id;
    }
    // Patches a single history entry's aiNote once the async /api/alert-explain call
    // (requestAlertExplanation, below) resolves. Best-effort: if the entry has since rolled
    // off the end of the ALERT_HISTORY_MAX-item log, this is just a silent no-op.
    function updateAlertHistoryNote(id, note) {
        const history = safeJSONParse(localStorage.getItem('cw_alert_history'), []);
        const entry = history.find(h => h.id === id);
        if (!entry) return;
        entry.aiNote = note;
        localStorage.setItem('cw_alert_history', JSON.stringify(history));
        if (!document.getElementById('alert-history-list').classList.contains('hidden')) renderAlertHistory();
    }
    function renderAlertHistory() {
        const container = document.getElementById('alert-history-list');
        const history = safeJSONParse(localStorage.getItem('cw_alert_history'), []);
        if (history.length === 0) { container.innerHTML = '<p class="text-gray-600 text-[9.5px]">No alerts have triggered yet.</p>'; return; }
        container.innerHTML = history.map(h => {
            const time = new Date(h.time).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            const noteLine = h.aiNote
                ? `<div class="text-[9px] text-[#a855f7] mt-0.5 leading-snug"><i data-lucide="bot" width="11" height="11" stroke-width="2.2" style="vertical-align:-1px;"></i> ${escapeHtml(h.aiNote)}</div>`
                : '';
            return `<div class="text-[9.5px] px-1.5 py-1 rounded bg-gray-900/50">
                <div class="flex items-center justify-between">
                    <span class="text-gray-400"><strong class="text-gray-300">${h.asset}</strong> ${h.desc}</span>
                    <span class="text-gray-600">${time}</span>
                </div>
                ${noteLine}
            </div>`;
        }).join('');
    }

    // ---------- Feature: AI explanation for a triggered alert ----------
    // Fires automatically right after an alert triggers (see checkPriceAlerts below) —
    // never something the visitor has to click for. Entirely best-effort and non-blocking:
    // the toast/beep/browser-notification/history-log flow already completed synchronously
    // before this is even called, so if this fails or is skipped, nothing about the core
    // alert experience changes — the history entry just never grows its AI note line.
    // Reuses the exact key-mode plumbing from js/10-ai-insight.js (getAIKeyMode,
    // getStoredApiKey, resolveApiUrl — all plain globals, loaded earlier in the same bundle)
    // rather than duplicating it, so "own key" vs "CryptoBolt's shared key" stays one choice
    // for the whole app, not a separate toggle per feature.
    async function requestAlertExplanation(asset, alert, historyId) {
        if (!CW_CONFIG.aiInsightUrl) return; // no AI backend configured on this deployment
        const useHouseKey = typeof getAIKeyMode === 'function' && getAIKeyMode() === 'house';
        const apiKey = typeof getStoredApiKey === 'function' ? getStoredApiKey() : '';
        if (!useHouseKey && !apiKey) return; // no key available — stay silent, same as AI Insight's local fallback

        try {
            const headers = { 'content-type': 'application/json' };
            if (useHouseKey) {
                headers['x-use-house-key'] = '1';
                // Attaches the visitor's Supabase session (if signed in and 10-ai-insight.js has
                // loaded) so the backend can rate-limit the shared house key per account instead
                // of per IP — see that file's copy of this helper for the full rationale. Guarded
                // the same way getAIKeyMode/getStoredApiKey are above: silently skipped (falls
                // back to IP-based limiting server-side) if that module hasn't loaded yet.
                if (typeof getHouseKeyAuthHeader === 'function') {
                    Object.assign(headers, await getHouseKeyAuthHeader());
                }
            } else headers['x-groq-key'] = apiKey;

            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 15000);
            let res;
            try {
                res = await fetch(resolveApiUrl('/api/alert-explain'), {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        asset: asset.baseAsset,
                        direction: alert.direction,
                        target: alert.target,
                        price: asset.price,
                        market: asset.isFutures ? 'perpetual futures' : 'spot',
                        changePercent24h: typeof asset.changePct === 'number' ? asset.changePct : null,
                    }),
                    signal: controller.signal
                });
            } finally {
                clearTimeout(timer);
            }
            if (!res.ok) return; // rate-limited, invalid key, etc. — the alert itself already fired fine
            const data = await res.json().catch(() => null);
            if (data?.explanation) updateAlertHistoryNote(historyId, data.explanation);
        } catch (e) {
            // Network error, timeout, aborted — never surface this as a user-facing error;
            // the alert already did its job without the AI note.
        }
    }
    document.getElementById('alert-history-toggle').addEventListener('click', () => {
        const list = document.getElementById('alert-history-list');
        const btn = document.getElementById('alert-history-toggle');
        const willShow = list.classList.contains('hidden');
        list.classList.toggle('hidden');
        btn.innerHTML = willShow
            ? '<i data-lucide="history" width="11" height="11" stroke-width="2.2" style="vertical-align:-1px;"></i> Hide triggered history'
            : '<i data-lucide="history" width="11" height="11" stroke-width="2.2" style="vertical-align:-1px;"></i> Show triggered history';
        if (willShow) renderAlertHistory();
    });

    // In-page popup for a triggered alert. It stays until closed. The open tab and the
    // server's push can both report the same alert, so repeats are ignored for a while.
    const recentAlertPopups = new Map();
    function showAlertPopup(msg, isPositive) {
        const key = String(msg).split(' (now')[0];
        if (Date.now() - (recentAlertPopups.get(key) || 0) < 120000) return;
        recentAlertPopups.set(key, Date.now());

        const el = document.createElement('div');
        el.className = 'toast-enter cw-toast rounded-lg pr-4 py-2.5 text-xs shadow-2xl max-w-xs border border-gray-800';
        el.setAttribute('role', 'alert');
        el.style.setProperty('--cw-tone', isPositive ? 'var(--cw-green)' : 'var(--cw-red)');
        const text = document.createElement('span');
        text.className = 'font-mono leading-snug pt-px';
        text.style.color = isPositive ? 'var(--cw-green)' : 'var(--cw-red)';
        text.textContent = `Price alert: ${msg}`;
        const close = document.createElement('button');
        close.type = 'button';
        close.setAttribute('aria-label', 'Close alert');
        close.className = 'cursor-pointer text-gray-400';
        close.style.cssText = 'margin-left:12px;font-size:18px;line-height:1';
        close.textContent = '\u00d7';
        close.addEventListener('click', () => el.remove());
        el.append(text, close);
        document.getElementById('toast-container').appendChild(el);
        playAlertBeep();
    }

    // sw.js hands a price-alert push to the visible page instead of showing a system one.
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data?.type !== 'cw-price-alert' || !document.getElementById('toast-container')) return;
            showAlertPopup(event.data.body, !/fell/.test(event.data.body));
            event.ports[0]?.postMessage('shown');
        });
    }

    function checkPriceAlerts(asset) {
        const alerts = priceAlerts[asset.id];
        if (!alerts || alerts.length === 0) return;
        let changed = false;
        alerts.forEach(a => {
            if (a.triggered) return;
            let hit = false;
            let msg = '';
            if (a.direction === 'above') {
                hit = asset.price >= a.target;
                msg = `${asset.baseAsset} rose above $${a.target}`;
            } else if (a.direction === 'below') {
                hit = asset.price <= a.target;
                msg = `${asset.baseAsset} fell below $${a.target}`;
            } else if (a.direction === 'pct_up') {
                const threshold = a.basePrice * (1 + a.target / 100);
                hit = asset.price >= threshold;
                msg = `${asset.baseAsset} rose ${a.target}% (now $${asset.price})`;
            } else if (a.direction === 'pct_down') {
                const threshold = a.basePrice * (1 - a.target / 100);
                hit = asset.price <= threshold;
                msg = `${asset.baseAsset} fell ${a.target}% (now $${asset.price})`;
            }
            if (hit) {
                a.triggered = true;
                changed = true;
                const isPositive = a.direction === 'above' || a.direction === 'pct_up';
                showAlertPopup(msg, isPositive);
                const historyId = logAlertHistory(asset, describeAlert(a));
                // System notification only when the visitor isn't looking at the site;
                // otherwise the popup above is enough.
                if (document.visibilityState !== 'visible' && 'Notification' in window && Notification.permission === 'granted') {
                    try { new Notification('CryptoBolt Alert', { body: msg }); } catch (e) { /* Android needs the service worker's push instead */ }
                }
                // Fire-and-forget — the alert has already done its job above regardless of
                // whether this resolves, fails, or is skipped entirely (see the function).
                requestAlertExplanation(asset, a, historyId);
            }
        });
        if (changed) {
            priceAlerts[asset.id] = alerts.filter(a => !a.triggered);
            localStorage.setItem('cw_alerts', JSON.stringify(priceAlerts));
            if (selectedAsset && selectedAsset.id === asset.id) renderAlertsList();
        }
    }

    document.getElementById('alert-direction').addEventListener('change', (e) => {
        const isPct = e.target.value === 'pct_up' || e.target.value === 'pct_down';
        document.getElementById('alert-price-input').placeholder = isPct ? 'Percent move (e.g. 5)' : 'Target price';
    });

    document.getElementById('alert-add-btn').addEventListener('click', () => {
        if (!selectedAsset) { showToast('Select an asset first.', 'error'); return; }
        const val = parseFloat(document.getElementById('alert-price-input').value);
        if (isNaN(val) || val <= 0) { showToast('Enter a valid value.', 'error'); return; }
        const direction = document.getElementById('alert-direction').value;
        const isPct = direction === 'pct_up' || direction === 'pct_down';
        if (isPct && val >= 100) { showToast('Percent move should be under 100.', 'error'); return; }
        requestNotificationPermission();
        if (!priceAlerts[selectedAsset.id]) priceAlerts[selectedAsset.id] = [];
        const alert = { id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, direction, target: val, triggered: false };
        if (isPct) alert.basePrice = selectedAsset.price;
        priceAlerts[selectedAsset.id].push(alert);
        localStorage.setItem('cw_alerts', JSON.stringify(priceAlerts));
        document.getElementById('alert-price-input').value = '';
        renderAlertsList(); if (typeof updateChartOverlayLines === "function") updateChartOverlayLines();
        showToast(`Alert set: ${selectedAsset.baseAsset} — ${describeAlert(alert)}`, 'success');
    });

    document.getElementById('alert-bell').addEventListener('click', () => {
        document.getElementById('alert-price-input').focus();
        requestNotificationPermission();
    });

    // ---------- Portfolio tracker ----------
    function findSpotAssetByBase(base) {
        const upper = base.toUpperCase().trim();
        return marketMap[`${upper}USDT_S`] || marketMap[`${upper}USDT_F`] || null;
    }

    // ---------- Combined account summary (spot + futures) ----------