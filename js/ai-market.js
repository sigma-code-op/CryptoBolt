/* =========================================================
   CryptoBolt AI: market facts
   ---------------------------------------------------------
   Works out WHICH coins a question is about and MEASURES them, so the AI explains numbers
   instead of guessing them. For each coin: price and 24h figures, then on 15m, 1h, 4h and 1d
   the trend (price against EMA20 and EMA50), RSI, MACD direction, volatility and volume, plus
   support and resistance zones with how many times each was touched.

   Everything here is arithmetic on public Binance candles. No AI, no account data, no DOM, so
   test/ai-market.test.js loads this exact file. Attaches window.cwAiMarket.
   ========================================================= */
(function (root) {
    "use strict";

    const TIMEFRAMES = ["15m", "1h", "4h", "1d"];
    const MAX_COINS = 5;
    const BRIEF_COINS = ["BTC", "ETH", "SOL", "BNB", "XRP"];
    const CACHE_MS = 45000;

    /* ---------- which coins is this about? ---------- */

    const NAMES = {
        bitcoin: "BTC", btc: "BTC", ethereum: "ETH", ether: "ETH", eth: "ETH", solana: "SOL", sol: "SOL", bnb: "BNB",
        xrp: "XRP", ripple: "XRP", doge: "DOGE", dogecoin: "DOGE", ada: "ADA", cardano: "ADA", avax: "AVAX", avalanche: "AVAX",
        chainlink: "LINK", toncoin: "TON", polkadot: "DOT", ltc: "LTC", litecoin: "LTC", sui: "SUI", pepe: "PEPE", fet: "FET",
        ankr: "ANKR", arb: "ARB", arbitrum: "ARB", trx: "TRX", tron: "TRX", shib: "SHIB", shiba: "SHIB", aptos: "APT",
        inj: "INJ", injective: "INJ", bch: "BCH", hbar: "HBAR", hedera: "HBAR", xlm: "XLM", uni: "UNI", uniswap: "UNI",
        aave: "AAVE", celr: "CELR", tao: "TAO", bittensor: "TAO",
    };
    // Tickers that are also everyday words: "near support" is not about NEAR. These count only
    // when written in capitals or with a $ in front.
    const CAPS_ONLY = ["NEAR", "LINK", "TON", "DOT", "OP", "APT", "ATOM", "WIF", "JUP", "TIA", "SEI", "ENA", "FIL", "ETC", "ICP", "BONK", "WLD", "RENDER", "ONDO", "POL"];

    /** Coins named in a question, in the order they appear. */
    function detectCoins(question) {
        const out = [];
        const re = /(\$?)([A-Za-z]{2,10})\b/g;
        let m;
        while ((m = re.exec(String(question || ""))) !== null) {
            const [, dollar, word] = m;
            const upper = word.toUpperCase();
            // A lookup must not find inherited names such as "constructor".
            const named = Object.prototype.hasOwnProperty.call(NAMES, word.toLowerCase()) ? NAMES[word.toLowerCase()] : null;
            const coin = named || (dollar || word === upper ? (CAPS_ONLY.includes(upper) || dollar ? upper : null) : null);
            if (coin && !out.includes(coin)) out.push(coin);
            if (out.length >= MAX_COINS) break;
        }
        return out;
    }

    const isBrief = (q) =>
        /\b(market brief|brief me|daily brief|market (overview|summary|recap|update)|how(?:'s| is) the (crypto )?market|whole market|strongest (coin|and)|which coins?)\b/i.test(String(q || ""));

    /** The coins to measure for a question; `selected` is the coin chosen on the page. */
    function coinsFor(question, selected) {
        const named = detectCoins(question);
        const pick = String(selected || "BTC").toUpperCase();
        if (isBrief(question)) return [...new Set([...named, ...BRIEF_COINS])].slice(0, MAX_COINS);
        if (!named.length) return [pick];
        // "compare it with SOL" needs the selected coin too.
        if (named.length === 1 && named[0] !== pick && /\b(compare|versus|vs\.?|against|than|with)\b/i.test(question)) return [pick, named[0]];
        return named;
    }

    /* ---------- indicators ---------- */

    const round = (v, d) => (Number.isFinite(v) ? Number(v.toFixed(d)) : null);
    const sig = (v) => (Number.isFinite(v) ? Number(v.toPrecision(6)) : null);

    function emaSeries(values, length) {
        if (values.length < length) return [];
        const k = 2 / (length + 1);
        let prev = values.slice(0, length).reduce((a, b) => a + b, 0) / length;
        const out = [prev];
        for (let i = length; i < values.length; i++) { prev = values[i] * k + prev * (1 - k); out.push(prev); }
        return out;
    }
    const last = (a) => (a.length ? a[a.length - 1] : null);

    // Wilder's smoothing, the version charting sites show.
    function rsi(values, length = 14) {
        if (values.length <= length) return null;
        let gain = 0, loss = 0;
        for (let i = 1; i <= length; i++) {
            const d = values[i] - values[i - 1];
            if (d >= 0) gain += d; else loss -= d;
        }
        gain /= length; loss /= length;
        for (let i = length + 1; i < values.length; i++) {
            const d = values[i] - values[i - 1];
            gain = (gain * (length - 1) + Math.max(d, 0)) / length;
            loss = (loss * (length - 1) + Math.max(-d, 0)) / length;
        }
        if (gain === 0 && loss === 0) return 50;
        return loss === 0 ? 100 : 100 - 100 / (1 + gain / loss);
    }

    function macdDirection(values) {
        const fast = emaSeries(values, 12), slow = emaSeries(values, 26);
        if (slow.length < 11) return null;
        const line = slow.map((s, i) => fast[i + fast.length - slow.length] - s);
        const signal = emaSeries(line, 9);
        if (signal.length < 2) return null;
        const h = (n) => line[line.length - n] - signal[signal.length - n];
        return h(1) >= h(2) ? "rising" : "falling";
    }

    function atr(c, length = 14) {
        if (c.length <= length) return null;
        let sum = 0;
        for (let i = c.length - length; i < c.length; i++) {
            sum += Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
        }
        return sum / length;
    }

    function parse(klines) {
        return (Array.isArray(klines) ? klines : [])
            .map((k) => ({ h: +k[2], l: +k[3], c: +k[4], v: +k[5] }))
            .filter((k) => [k.h, k.l, k.c].every((n) => Number.isFinite(n) && n > 0));
    }

    /** Facts for one timeframe, or null when there isn't enough history to be fair. */
    function timeframeFacts(tf, klines) {
        const c = parse(klines);
        if (c.length < 30) return null;
        const closes = c.map((x) => x.c);
        const price = last(closes);
        const e20 = last(emaSeries(closes, 20)), e50 = last(emaSeries(closes, 50));
        const ref = e50 === null ? e20 : e50;
        const trend = price > e20 && e20 >= ref ? "up" : price < e20 && e20 <= ref ? "down" : "sideways";
        // The newest candle is still forming, so its volume is left out of the comparison.
        const vols = c.slice(-22, -1).map((x) => x.v).filter(Number.isFinite);
        const avg = vols.slice(0, -1).reduce((a, b) => a + b, 0) / Math.max(1, vols.length - 1);
        const a = atr(c);
        return {
            tf, trend,
            changePct: round((price / closes[closes.length - 21] - 1) * 100, 2),
            rsi14: round(rsi(closes), 1),
            ema20: sig(e20), ema50: sig(e50),
            macd: macdDirection(closes),
            atrPct: a === null ? null : round((a / price) * 100, 2),
            volumeVsAvg: avg > 0 ? round(last(vols) / avg, 2) : null,
        };
    }

    /** Swing highs and lows grouped into zones; more touches means more traders reacted there. */
    function keyLevels(klines, price) {
        const c = parse(klines);
        const empty = { support: [], resistance: [] };
        const range = atr(c);
        if (range === null || c.length < 30 || !(price > 0)) return empty;
        const points = [];
        for (let i = 3; i < c.length - 3; i++) {
            const around = c.slice(i - 3, i + 4);
            if (around.every((x) => x.h <= c[i].h)) points.push(c[i].h);
            if (around.every((x) => x.l >= c[i].l)) points.push(c[i].l);
        }
        points.sort((a, b) => a - b);
        const zones = [];
        for (const p of points) {
            const z = zones[zones.length - 1];
            if (z && p - z.sum / z.n <= range * 0.6) { z.sum += p; z.n += 1; }
            else zones.push({ sum: p, n: 1 });
        }
        const levels = zones.map((z) => ({ price: sig(z.sum / z.n), touches: z.n }));
        const gap = range * 0.15; // closer than this and price is simply at the level
        return {
            support: levels.filter((l) => l.price < price - gap).sort((a, b) => b.price - a.price).slice(0, 3),
            resistance: levels.filter((l) => l.price > price + gap).sort((a, b) => a.price - b.price).slice(0, 3),
        };
    }

    /** One plain line about how the timeframes line up. */
    function agreement(coin) {
        const t = ((coin && coin.timeframes) || []).map((x) => x.trend);
        if (t.length < 2) return { up: 0, down: 0, total: t.length, label: "Not enough data", tone: "flat" };
        const up = t.filter((x) => x === "up").length, down = t.filter((x) => x === "down").length;
        const label =
            up === t.length ? "All timeframes point up"
            : down === t.length ? "All timeframes point down"
            : up && down ? "Timeframes disagree"
            : up > down ? "Leaning up, not confirmed"
            : down > up ? "Leaning down, not confirmed"
            : "Mostly sideways";
        return { up, down, total: t.length, label, tone: up && down ? "mixed" : up > down ? "up" : down > up ? "down" : "flat" };
    }

    /* ---------- fetching ---------- */

    async function getJson(urls) {
        for (const url of urls) {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 7000);
            try {
                const r = await fetch(url, { signal: ctrl.signal });
                if (r.ok) return await r.json();
                if (r.status === 400) return null; // unknown symbol: a mirror won't know it either
            } catch { /* blocked or slow host: try the next one */ } finally { clearTimeout(timer); }
        }
        return null;
    }
    const spotUrls = (path) => [`https://api.binance.com/api/v3/${path}`, `https://data-api.binance.vision/api/v3/${path}`];
    const futUrls = (path) => [`https://fapi.binance.com/fapi/v1/${path}`];

    const cache = new Map();

    async function loadCoin(symbol, futures) {
        const pair = `${symbol}USDT`;
        const urls = futures ? futUrls : spotUrls;
        const [ticker, premium, ...candles] = await Promise.all([
            getJson(urls(`ticker/24hr?symbol=${pair}`)),
            futures ? getJson(futUrls(`premiumIndex?symbol=${pair}`)) : null,
            ...TIMEFRAMES.map((tf) => getJson(urls(`klines?symbol=${pair}&interval=${tf}&limit=200`))),
        ]);
        const price = Number(ticker && ticker.lastPrice);
        if (!(price > 0)) return null;
        const n = (v) => (v !== undefined && v !== null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
        const funding = premium ? n(premium.lastFundingRate) : null;
        const levels = keyLevels(candles[TIMEFRAMES.indexOf("4h")], price);
        return {
            symbol,
            market: futures ? "futures" : "spot",
            price,
            change24hPct: round(n(ticker.priceChangePercent), 2),
            high24h: n(ticker.highPrice),
            low24h: n(ticker.lowPrice),
            volume24hUSDT: n(ticker.quoteVolume) === null ? null : Math.round(n(ticker.quoteVolume)),
            fundingRatePct: funding === null ? null : round(funding * 100, 4),
            timeframes: TIMEFRAMES.map((tf, i) => timeframeFacts(tf, candles[i])).filter(Boolean),
            support: levels.support,
            resistance: levels.resistance,
        };
    }

    function coinFacts(symbol, futures) {
        const key = `${symbol}|${futures ? 1 : 0}`;
        const hit = cache.get(key);
        if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise;
        const promise = loadCoin(symbol, futures).then((v) => { if (!v) cache.delete(key); return v; });
        cache.set(key, { at: Date.now(), promise });
        return promise;
    }

    /** Facts for several coins. Unknown or unreachable coins are listed in `missing`. */
    async function collect(symbols, futures) {
        const list = symbols.slice(0, MAX_COINS);
        const got = await Promise.all(list.map((s) => coinFacts(s, futures).catch(() => null)));
        return { coins: got.filter(Boolean), missing: list.filter((_, i) => !got[i]) };
    }

    root.cwAiMarket = {
        TIMEFRAMES, detectCoins, isBrief, coinsFor, timeframeFacts, keyLevels, agreement, coinFacts, collect,
        _math: { emaSeries, rsi, macdDirection, atr },
    };
})(typeof window !== "undefined" ? window : globalThis);