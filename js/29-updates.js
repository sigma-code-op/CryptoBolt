// ---------- Product update notifications (js/29-updates.js, account.html) ----------
// A separate switch on top of web push (js/23-push-alerts.js), ticked by default, plus the send box
// that only the site owner gets. The server decides who the owner is (ADMIN_EMAIL).
(function () {
    const card = document.getElementById('updates-card');
    const toggle = document.getElementById('updates-toggle');
    const adminCard = document.getElementById('announce-card');
    const allowRow = document.getElementById('updates-allow-row');
    const allowButton = document.getElementById('updates-allow');
    if (!card || !toggle || !allowRow || !allowButton || !window.cwAuth || !window.cwPushAlerts || !window.cwPushAlerts.isSupported()) return;

    // account.html?notify=1 is the link in our email. Kept for this tab, because signing in
    // with Google comes back without the "?notify=1".
    function cameToTurnOn() {
        try {
            if (new URLSearchParams(location.search).get('notify') === '1') sessionStorage.setItem('cw_notify_link', '1');
            return sessionStorage.getItem('cw_notify_link') === '1';
        } catch { return false; }
    }
    function forgetLink() {
        try { sessionStorage.removeItem('cw_notify_link'); } catch { /* storage unavailable */ }
    }
    if (cameToTurnOn()) {
        const hint = document.getElementById('notify-signin-hint');
        hint?.classList.remove('hidden');
    }

    // One big button for people who came from the email. The browser only asks for permission
    // after a click, so the link cannot turn notifications on by itself.
    function offerTurnOn(enabled) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (enabled) {
            forgetLink();
            return say('updates-msg', 'Notifications are already on for this device.');
        }
        if (Notification.permission === 'denied') {
            return say('updates-msg', 'Notifications are blocked for this site. Allow them in your browser settings, then reload this page.', true);
        }
        document.getElementById('updates-allow-text').textContent = 'Get a notification when CryptoBolt gets better.';
        allowButton.textContent = 'Turn on notifications';
        allowButton.className = 'mt-2 block w-full text-sm font-bold uppercase py-3 rounded bg-[#14d38a] text-[#0b0e11] hover:opacity-90 cursor-pointer';
        allowRow.classList.remove('hidden');
    }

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
            // Not asked yet: show the box ticked, with a button to get the browser's permission.
            const notAsked = Notification.permission === 'default' && !updatesOff();
            toggle.checked = state.enabled || notAsked;
            allowRow.classList.toggle('hidden', !notAsked);
            card.classList.remove('hidden');
            if (cameToTurnOn()) offerTurnOn(state.enabled);
            await showDeviceCount();
        } catch (err) {
            console.info('[CryptoBolt] Update notifications unavailable:', err.message);
        }
    }

    function updatesOff() {
        try { return localStorage.getItem('cw_updates_off') === '1'; } catch { return false; }
    }

    function rememberChoice(wanted) {
        try {
            if (wanted) localStorage.removeItem('cw_updates_off');
            else localStorage.setItem('cw_updates_off', '1');
        } catch { /* storage unavailable */ }
    }

    allowButton.addEventListener('click', () => {
        toggle.checked = true;
        toggle.dispatchEvent(new Event('change'));
    });

    toggle.addEventListener('change', async () => {
        const wanted = toggle.checked;
        rememberChoice(wanted);
        toggle.disabled = true;
        try {
            if (wanted && !(await window.cwPushAlerts.enable({ silent: true }))) {
                throw new Error('Could not turn on. Allow notifications for this site in your browser settings, then try again.');
            }
            const endpoint = await currentEndpoint();
            if (endpoint) await api('/api/push/updates', { endpoint, enabled: wanted });
            allowRow.classList.add('hidden');
            forgetLink();
            say('updates-msg', wanted ? 'Done. You will get updates on this device.' : 'Updates are off on this device.');
            await showDeviceCount();
        } catch (err) {
            toggle.checked = !wanted;
            rememberChoice(!wanted);
            if (Notification.permission !== 'default') allowRow.classList.add('hidden');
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