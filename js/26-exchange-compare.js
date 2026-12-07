// ---------- Multi-exchange price comparison (Binance vs Coinbase, Kraken, Bybit, OKX, Hyperliquid) ----------
// Sits in the HUD strip next to Binance's own index price (#hud-price). For the selected asset it asks
// five other venues' public, unauthenticated price endpoints (see js/exchange-feeds.js) and shows the
// spread across every venue that lists the coin, so traders see where price is leading or lagging
// instead of trusting one exchange. Click the value to see each venue's price.
//
// Loose coupling, same as before: this file defines `updateExchangeCompare(item)` as a plain top-level
// function and js/04-ticker-sockets.js calls it defensively if it exists. If exchange-feeds.js is not
// loaded, or fewer than two venues answer, the widget just stays hidden.
//
// Honest limits: Hyperliquid is a perpetual-futures mid price, the others are spot, so a small
// persistent gap there is basis, not an arbitrage. Venues that do not list the coin, are down or are
// blocked in the visitor's region are left out silently.

let exchangeCompareRequestToken = 0;
let exchangeCompareRefreshTimer = null;

function renderExchangeCompare(summary) {
    const wrap = document.getElementById('hud-exchange-compare-wrap');
    const valueEl = document.getElementById('hud-exchange-compare');
    const labelEl = document.getElementById('hud-exchange-compare-label');
    const listEl = document.getElementById('hud-venue-list');
    if (!wrap || !valueEl) return;
    if (!summary || !summary.ok) { wrap.classList.add('hidden'); return; }

    const sp = summary.spreadPct;
    if (labelEl) labelEl.textContent = `${summary.count} venues`;
    valueEl.textContent = `${sp.toFixed(2)}% spread`;
    valueEl.className = `text-sm font-mono font-bold ${sp < 0.05 ? 'text-gray-300' : (sp < 0.3 ? 'text-[#f0b90b]' : 'text-[#ff4d6a]')}`;

    if (listEl) {
        const dec = summary.median < 1 ? 5 : 2;
        listEl.innerHTML = summary.rows
            .slice().sort((a, b) => b.price - a.price)
            .map((r) => {
                const sign = r.deltaPct >= 0 ? '+' : '';
                const cls = Math.abs(r.deltaPct) < 0.05 ? 'cx-flat' : (r.deltaPct > 0 ? 'cx-up' : 'cx-down');
                const nm = String(r.name).replace(/[<>&]/g, '');
                return `<div class="cx-row"><span>${nm}</span><span>$${r.price.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: 6 })}</span><span class="${cls}">${sign}${r.deltaPct.toFixed(2)}%</span></div>`;
            }).join('') + '<div class="cx-foot">Difference vs the median of these venues. Hyperliquid is a perp price.</div>';
    }
    wrap.title = 'Price spread across exchanges for this asset. Click for each venue.';
    wrap.classList.remove('hidden');
}

async function updateExchangeCompare(item) {
    const wrap = document.getElementById('hud-exchange-compare-wrap');
    if (!wrap || !item) return;

    wrap.classList.add('hidden'); // hide on every asset switch, reveal only when enough venues answer
    clearTimeout(exchangeCompareRefreshTimer);

    const myToken = ++exchangeCompareRequestToken;
    const base = (item.baseAsset || '').toUpperCase();
    if (!base || typeof CBFeeds === 'undefined') return;

    const run = async () => {
        try {
            const others = await CBFeeds.fetchVenuePrices(base, ['binance']);
            if (myToken !== exchangeCompareRequestToken) return; // asset changed while in flight
            const rows = others.slice();
            // item.price is Binance's own live price, already tracked on the HUD, so no extra Binance call.
            if (Number.isFinite(item.price) && item.price > 0) rows.unshift({ id: 'binance', name: 'Binance', price: item.price });
            renderExchangeCompare(CBFeeds.summarize(rows));
            // Refresh every 20s while this asset stays selected.
            exchangeCompareRefreshTimer = setTimeout(() => { if (myToken === exchangeCompareRequestToken) run(); }, 20000);
        } catch {
            /* network hiccup / CSP block / venue outage: the widget just stays hidden */
        }
    };
    run();
}

document.addEventListener('click', (e) => {
    const wrap = document.getElementById('hud-exchange-compare-wrap');
    if (!wrap) return;
    if (wrap.contains(e.target)) wrap.classList.toggle('cx-open');
    else wrap.classList.remove('cx-open');
});

document.addEventListener('keydown', (e) => {
    const wrap = document.getElementById('hud-exchange-compare-wrap');
    if (!wrap || document.activeElement !== wrap) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wrap.classList.toggle('cx-open'); }
    else if (e.key === 'Escape') wrap.classList.remove('cx-open');
});