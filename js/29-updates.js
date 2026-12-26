// ---------- Product update notifications (js/29-updates.js, account.html) ----------
// A separate opt-in on top of web push (js/23-push-alerts.js), plus the send box
// that only the site owner gets. The server decides who the owner is (ADMIN_EMAIL).
(function () {
    const card = document.getElementById('updates-card');
    const toggle = document.getElementById('updates-toggle');
    const adminCard = document.getElementById('announce-card');
    if (!card || !toggle || !window.cwAuth || !window.cwPushAlerts || !window.cwPushAlerts.isSupported()) return;

    const base = (typeof CW_CONFIG !== 'undefined' && CW_CONFIG.apiBaseUrl ? CW_CONFIG.apiBaseUrl : '').replace(/\/$/, '');

    function say(id, text, isError) {
        const el = document.getElementById(id);
        el.textContent = text;
        el.className = `text-[11px] px-6 pb-3 ${isError ? 'text-[#ff4d6a]' : 'text-[#14d38a]'}`;
    }

    async function api(path, body) {
        const { data } = await window.cwAuth.getClient().auth.getSession();
        const token = data?.session?.access_token;
        if (!token) throw new Error('Please sign in again.');
        const res = await fetch(base + path, {
            method: body ? 'POST' : 'GET',
            headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
            body: body ? JSON.stringify(body) : undefined,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || 'The server could not do that. Please try again.');
        return json;
    }

    async function currentEndpoint() {
        const registration = await navigator.serviceWorker.getRegistration('/');
        const subscription = await registration?.pushManager.getSubscription();
        return subscription?.endpoint || null;
    }

    async function showDeviceCount() {
        const info = await api('/api/push/admin');
        adminCard.classList.toggle('hidden', !info.admin);
        if (info.admin) document.getElementById('announce-count').textContent = `Devices that will get it: ${info.devices}`;
    }

    async function load() {
        try {
            const endpoint = await currentEndpoint();
            // Also proves the server has this feature; the card stays hidden if not.
            const state = await api('/api/push/updates', { endpoint: endpoint || 'none' });
            toggle.checked = state.enabled;
            card.classList.remove('hidden');
            await showDeviceCount();
        } catch (err) {
            console.info('[CryptoBolt] Update notifications unavailable:', err.message);
        }
    }

    toggle.addEventListener('change', async () => {
        const wanted = toggle.checked;
        toggle.disabled = true;
        try {
            if (wanted && !(await window.cwPushAlerts.enable({ silent: true }))) {
                throw new Error('Could not turn on. Allow notifications for this site in your browser settings, then try again.');
            }
            const endpoint = await currentEndpoint();
            if (endpoint) await api('/api/push/updates', { endpoint, enabled: wanted });
            say('updates-msg', wanted ? 'Done. You will get updates on this device.' : 'Updates are off on this device.');
            await showDeviceCount();
        } catch (err) {
            toggle.checked = !wanted;
            say('updates-msg', err.message, true);
        } finally {
            toggle.disabled = false;
        }
    });

    const sendButton = document.getElementById('announce-send');
    sendButton?.addEventListener('click', async () => {
        const title = document.getElementById('announce-title').value.trim();
        const body = document.getElementById('announce-body').value.trim();
        const url = document.getElementById('announce-url').value.trim() || '/';
        if (!title || !body) return say('announce-msg', 'Write a title and a message first.', true);
        if (!window.confirm(`Send this notification now?\n\n${title}\n${body}\nOpens: ${url}`)) return;
        sendButton.disabled = true;
        try {
            const result = await api('/api/push/announce', { title, body, url });
            say('announce-msg', `Sent to ${result.sent} device(s). Failed: ${result.failed}.`);
        } catch (err) {
            say('announce-msg', err.message, true);
        } finally {
            sendButton.disabled = false;
        }
    });

    let loadedFor = null;
    window.cwAuth.onChange((user) => {
        if (!user) {
            loadedFor = null;
            card.classList.add('hidden');
            adminCard.classList.add('hidden');
        } else if (loadedFor !== user.id) {
            loadedFor = user.id;
            load();
        }
    });
})();