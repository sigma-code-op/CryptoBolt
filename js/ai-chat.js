/* =========================================================
   CryptoBolt AI Research + Market Chat
   ========================================================= */

(() => {
    "use strict";

    const API_BASE =
        (typeof CW_CONFIG !== "undefined" && CW_CONFIG?.apiBaseUrl) ||
        window.CW_CONFIG?.apiBaseUrl ||
        "https://api.cryptobolt.io";

    const AI_ENDPOINT = `${String(API_BASE).replace(/\/$/, "")}/api/ai-chat`;
    const AI_INSIGHT_ENDPOINT = `${String(API_BASE).replace(/\/$/, "")}/api/ai-insight`;

    const $ = (id) => document.getElementById(id);

    let marketData = null;

    /* -----------------------------
       AI FAILURE HANDLING
       Every AI call goes through aiFetch(), which turns any failure — missing/invalid key,
       rate limit, timeout, network error, a response that isn't the shape we expect — into one
       AiRequestError { code, message, retryable, retryAfterSeconds }. The UI then shows that
       message with the right recovery actions (retry, countdown, add/switch key) via
       buildRecovery(). Codes mirror server/src/lib/ai-errors.js.

       API keys: kept only in this tab's sessionStorage and sent in a request header. They are
       never put in a URL, a stored report, or a log line — redactKey() scrubs anything key-shaped
       out of messages before they are logged or shown.
    ----------------------------- */
    class AiRequestError extends Error {
        constructor(message, { code = "ai_failed", retryable = true, retryAfterSeconds = null, status = 0 } = {}) {
            super(message);
            this.name = "AiRequestError";
            this.code = code;
            this.retryable = retryable;
            this.retryAfterSeconds = retryAfterSeconds;
            this.status = status;
        }
    }

    const redactKey = (s) => String(s ?? "").replace(/gsk_[A-Za-z0-9_-]{6,}/g, "[redacted-key]");

    function toAiError(err) {
        if (err instanceof AiRequestError) return err;
        if (err?.name === "AbortError") {
            return new AiRequestError("The AI request took too long and was cancelled. Please try again.", { code: "timeout" });
        }
        return new AiRequestError(redactKey(err?.message) || "The AI request failed. Please try again.", { code: "ai_failed" });
    }

    // Reads a live answer (server-sent events). The time limit is on silence, not on total length:
    // a long, web-researched answer is fine as long as the server keeps sending something.
    async function readEvents(res, onEvent, resetTimer) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            resetTimer();
            buffer += decoder.decode(value, { stream: true });
            let end;
            while ((end = buffer.indexOf("\n\n")) !== -1) {
                const line = buffer.slice(0, end);
                buffer = buffer.slice(end + 2);
                if (!line.startsWith("data: ")) continue;
                let event;
                try { event = JSON.parse(line.slice(6)); } catch { continue; }
                if (event.type === "done") return event;
                if (event.type === "error") {
                    throw new AiRequestError(redactKey(event.error) || "The AI request failed. Please try again.", {
                        code: event.code || "ai_failed",
                        retryable: event.retryable !== false,
                        retryAfterSeconds: Number(event.retryAfterSeconds) > 0 ? Number(event.retryAfterSeconds) : null,
                        status: event.status || 0,
                    });
                }
                onEvent(event);
            }
        }
        throw new AiRequestError("The connection dropped before the answer was finished. Please try again.", { code: "network" });
    }

    async function aiFetch(url, { headers, body, timeoutMs, onEvent, signal }) {
        const controller = new AbortController();
        let timer = setTimeout(() => controller.abort(), timeoutMs);
        const resetTimer = () => { clearTimeout(timer); timer = setTimeout(() => controller.abort(), timeoutMs); };
        const onStop = () => controller.abort();
        signal?.addEventListener("abort", onStop);
        if (signal?.aborted) controller.abort();
        try {
            return await aiFetchInner(url, { headers, body, onEvent, resetTimer, abortSignal: controller.signal });
        } catch (err) {
            if (signal?.aborted) throw new AiRequestError("Stopped.", { code: "stopped", retryable: true });
            throw err;
        } finally {
            clearTimeout(timer);
            signal?.removeEventListener("abort", onStop);
        }
    }

    async function aiFetchInner(url, { headers, body, onEvent, resetTimer, abortSignal }) {
        let res;
        try {
            res = await fetch(url, { method: "POST", headers, body, signal: abortSignal });
        } catch (err) {
            // fetch() rejects with a TypeError when the server can't be reached at all (offline,
            // DNS, CORS-blocked). Only treated as "network" here, where we know fetch threw it.
            if (err instanceof TypeError) {
                throw new AiRequestError("Couldn't reach the CryptoBolt AI server. Check your connection and try again.", { code: "network" });
            }
            throw toAiError(err);
        }

        // An older server ignores the request to stream and answers with plain JSON; both work.
        if (res.ok && onEvent && /event-stream/.test(res.headers.get("content-type") || "") && res.body) {
            return readEvents(res, onEvent, resetTimer).catch((err) => {
                if (err instanceof TypeError) throw new AiRequestError("The connection dropped before the answer was finished. Please try again.", { code: "network" });
                throw toAiError(err);
            });
        }

        const data = await res.json().catch(() => null);

        if (!res.ok) {
            const headerRetry = Number(res.headers.get("retry-after"));
            const bodyRetry = Number(data?.retryAfterSeconds);
            throw new AiRequestError(
                redactKey(data?.error) || `The AI service responded with an error (${res.status}). Please try again.`,
                {
                    code: typeof data?.code === "string" ? data.code : res.status === 429 ? "rate_limited" : "ai_failed",
                    retryable: typeof data?.retryable === "boolean" ? data.retryable : res.status === 429 || res.status >= 500,
                    retryAfterSeconds: bodyRetry > 0 ? bodyRetry : headerRetry > 0 ? headerRetry : null,
                    status: res.status,
                }
            );
        }

        if (!data || typeof data !== "object") {
            throw new AiRequestError("The AI service returned a response CryptoBolt couldn't read. Please try again.", {
                code: "malformed_response",
            });
        }
        return data;
    }

    function openKeyPanel() {
        const panel = $("api-panel");
        if (!panel) return;
        panel.classList.remove("hidden");
        if ($("groq-key")) $("groq-key").value = getKey();
        if (getKeyMode() === "own") $("groq-key")?.focus();
        panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    // Recovery actions for a failure: retry (with a live countdown when the server said how long
    // to wait) and, where relevant, jump to the key settings or switch between key modes.
    function buildRecovery(failure, onRetry) {
        const bar = document.createElement("div");
        bar.className = "ai-recovery";

        const add = (label, handler, { disabled = false } = {}) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = label;
            b.disabled = disabled;
            b.addEventListener("click", handler);
            bar.appendChild(b);
            return b;
        };

        const keyProblem = failure.code === "missing_key" || failure.code === "invalid_key";
        const houseProblem = failure.code === "house_rate_limited" || failure.code === "house_key_disabled";
        const houseAvailable = !$("ai-mode-house")?.classList.contains("hidden");

        if (failure.retryable && onRetry) {
            const retryBtn = add("Try again", () => onRetry());
            const wait = Number(failure.retryAfterSeconds);
            if (wait > 0) {
                let left = Math.min(Math.ceil(wait), 3600);
                retryBtn.disabled = true;
                const tick = () => {
                    if (!retryBtn.isConnected) return;
                    if (left <= 0) {
                        retryBtn.disabled = false;
                        retryBtn.textContent = "Try again";
                        return;
                    }
                    retryBtn.textContent = `Try again in ${left}s`;
                    left -= 1;
                    setTimeout(tick, 1000);
                };
                // Deferred so the bar has been attached to the page by the time the first tick checks
                // isConnected (the caller appends it right after buildRecovery returns).
                setTimeout(tick, 0);
            }
        }

        if (keyProblem) {
            add("Open API key settings", openKeyPanel);
            if (houseAvailable && getKeyMode() === "own") {
                add("Use CryptoBolt's key", () => {
                    setKeyMode("house");
                    syncKeyModeUI();
                    if (onRetry) onRetry();
                });
            }
        }

        if (houseProblem) {
            add("Use my own key", () => {
                setKeyMode("own");
                syncKeyModeUI();
                openKeyPanel();
            });
        }

        return bar;
    }

    /* -----------------------------
       CHAT MEMORY
       Kept client-side (last CHAT_HISTORY_LIMIT turns) and sent with every
       question so the backend can answer follow-ups ("what about the 4h
       chart?") instead of treating every message as a cold start. Persisted
       to localStorage so a reload doesn't lose the conversation.
    ----------------------------- */
    const CHAT_HISTORY_LIMIT = 8; // messages (user+assistant combined), not full transcript
    const CHAT_HISTORY_KEY = "cw_ai_chat_history";

    function loadChatHistory() {
        try {
            const raw = JSON.parse(localStorage.getItem(CHAT_HISTORY_KEY) || "[]");
            return Array.isArray(raw) ? raw.filter((m) => m && typeof m.content === "string" && (m.role === "user" || m.role === "assistant")) : [];
        } catch {
            return [];
        }
    }

    let chatHistory = loadChatHistory();

    // What the visitor sees after a reload: whole answers, not the shortened copies sent to the AI.
    const CHAT_LOG_KEY = "cw_ai_chat_log_v2";
    const CHAT_LOG_LIMIT = 40;
    let chatLog = (() => {
        try {
            const raw = JSON.parse(localStorage.getItem(CHAT_LOG_KEY) || "null");
            if (Array.isArray(raw)) return raw.filter((m) => m && typeof m.content === "string" && (m.role === "user" || m.role === "assistant"));
        } catch { /* fall through to the older, shorter copy */ }
        return chatHistory.slice();
    })();

    function saveChatLog() {
        const keep = chatLog.slice(-CHAT_LOG_LIMIT);
        try {
            localStorage.setItem(CHAT_LOG_KEY, JSON.stringify(keep));
        } catch {
            // Storage full: the conversation itself matters more than the numbers under it.
            try { localStorage.setItem(CHAT_LOG_KEY, JSON.stringify(keep.map(({ extras, ...m }) => m))); } catch { /* still full */ }
        }
    }

    function saveChatHistory() {
        try {
            localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(chatHistory.slice(-CHAT_HISTORY_LIMIT)));
        } catch {
            /* storage full/unavailable — memory still works for this session */
        }
    }

    function pushChatHistory(role, content, extras) {
        chatLog.push({ role, content: String(content).slice(0, 8000), at: Date.now(), ...(extras ? { extras } : {}) });
        chatLog = chatLog.slice(-CHAT_LOG_LIMIT);
        saveChatLog();
        chatHistory.push({ role, content: String(content).slice(0, 1200) });
        chatHistory = chatHistory.slice(-CHAT_HISTORY_LIMIT);
        saveChatHistory();
    }

    /* -----------------------------
       API KEY
       Two modes, same idea as the app AI panel: 'own' (classic BYOK, key stays in
    this browser's sessionStorage) or 'house' (no key needed — the request is flagged
       with x-use-house-key and the backend's own shared Groq key is used instead, if the
       deployment has one configured).
    ----------------------------- */

    const getKey = () => sessionStorage.getItem("cw_groq_api_key") || "";

    const getKeyMode = () => (localStorage.getItem("cw_ai_key_mode") === "house" ? "house" : "own");
    const setKeyMode = (mode) => localStorage.setItem("cw_ai_key_mode", mode === "house" ? "house" : "own");

    function syncKeyModeUI() {
        const mode = getKeyMode();
        const ownBtn = $("ai-mode-own");
        const houseBtn = $("ai-mode-house");
        const ownRow = $("ai-own-key-row");
        const houseRow = $("ai-house-key-row");
        ownBtn?.classList.toggle("active", mode === "own");
        houseBtn?.classList.toggle("active", mode === "house");
        ownRow?.classList.toggle("hidden", mode !== "own");
        houseRow?.classList.toggle("hidden", mode !== "house");
    }

    $("ai-mode-own")?.addEventListener("click", () => {
        setKeyMode("own");
        syncKeyModeUI();
    });

    $("ai-mode-house")?.addEventListener("click", () => {
        setKeyMode("house");
        syncKeyModeUI();
    });

    $("ai-key-button")?.addEventListener("click", () => {
        const panel = $("api-panel");
        if (!panel) return;
        panel.classList.toggle("hidden");
        if (!panel.classList.contains("hidden")) {
            $("groq-key").value = getKey();
            if (getKeyMode() === "own") $("groq-key")?.focus();
        }
    });

    $("save-key")?.addEventListener("click", () => {
        const key = ($("groq-key")?.value || "").trim();
        if (!key.startsWith("gsk_")) {
            alert("Please enter a valid Groq API key (starts with gsk_).");
            return;
        }
        sessionStorage.setItem("cw_groq_api_key", key);
        alert("API key saved for this browser tab.");
        $("api-panel")?.classList.add("hidden");
    });

    $("clear-key")?.addEventListener("click", () => {
        sessionStorage.removeItem("cw_groq_api_key");
        if ($("groq-key")) $("groq-key").value = "";
    });

    syncKeyModeUI();

    // Hide the "Use CryptoBolt's key" option if this deployment hasn't configured one
    // server-side, so nobody switches to a mode that just 503s.
    //
    // If it IS configured and this visitor hasn't made an explicit choice yet (no stored
    // mode, no key of their own already saved), default them into house mode — so landing
    // on the AI Research page and asking a question works with zero setup. They only see
    // the key-setup step if they hit the shared limit or choose to switch.
    (async () => {
        try {
            const res = await fetch(`${String(API_BASE).replace(/\/$/, "")}/api/health`);
            if (!res.ok) return;
            const data = await res.json().catch(() => null);
            if (data?.houseKeyEnabled) {
                const hasExplicitMode = localStorage.getItem("cw_ai_key_mode") !== null;
                if (!hasExplicitMode && !getKey()) {
                    setKeyMode("house");
                    syncKeyModeUI();
                }
            } else {
                $("ai-mode-house")?.classList.add("hidden");
                if (getKeyMode() === "house") {
                    setKeyMode("own");
                    syncKeyModeUI();
                }
            }
        } catch {
            /* backend unreachable — leave as-is, askAI()'s own error handling covers it */
        }
    })();

    /* -----------------------------
       BINANCE MARKET DATA
    ----------------------------- */

    function symbol() {
        const raw = ($("asset-input")?.value || "BTC")
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(0, 15);
        return (raw || "BTC") + "USDT";
    }

    function timeframe() {
        return $("timeframe")?.value || "1h";
    }

    function isFutures() {
        return $("market-type")?.value === "futures";
    }

    /**
     * Try primary + fallback hosts. Some regions block api.binance.com
     * but data-api.binance.vision still works (and vice versa).
     */
    function tickerCandidates(sym) {
        if (isFutures()) {
            return [
                `https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=${sym}`,
                `https://fstream.binance.com/fapi/v1/ticker/24hr?symbol=${sym}`,
            ];
        }
        return [
            `https://api.binance.com/api/v3/ticker/24hr?symbol=${sym}`,
            `https://data-api.binance.vision/api/v3/ticker/24hr?symbol=${sym}`,
        ];
    }

    function klinesCandidates(sym, interval) {
        if (isFutures()) {
            return [
                `https://fapi.binance.com/fapi/v1/klines?symbol=${sym}&interval=${interval}&limit=200`,
                `https://fstream.binance.com/fapi/v1/klines?symbol=${sym}&interval=${interval}&limit=200`,
            ];
        }
        return [
            `https://api.binance.com/api/v3/klines?symbol=${sym}&interval=${interval}&limit=200`,
            `https://data-api.binance.vision/api/v3/klines?symbol=${sym}&interval=${interval}&limit=200`,
        ];
    }

    async function fetchFirstOk(urls) {
        let lastErr = null;
        for (const url of urls) {
            try {
                const r = await fetch(url);
                if (!r.ok) {
                    lastErr = new Error(`HTTP ${r.status}`);
                    continue;
                }
                return await r.json();
            } catch (e) {
                lastErr = e;
            }
        }
        throw lastErr || new Error("All market data endpoints failed");
    }

    async function fetchMarket() {
        const sym = symbol();

        const ticker = await fetchFirstOk(tickerCandidates(sym));

        let candles = [];
        try {
            candles = await fetchFirstOk(klinesCandidates(sym, timeframe()));
            if (!Array.isArray(candles)) candles = [];
        } catch {
            candles = [];
        }

        // Funding rate only exists for perpetual futures. Best-effort: a failure just means the
        // read is made without it (and says so), never that the whole analysis fails.
        let funding = null;
        if (isFutures()) {
            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 6000);
                try {
                    const r = await fetch(`https://fapi.binance.com/fapi/v1/premiumIndex?symbol=${sym}`, { signal: controller.signal });
                    if (r.ok) {
                        const d = await r.json();
                        const rate = Number(d?.lastFundingRate);
                        const next = Number(d?.nextFundingTime);
                        if (Number.isFinite(rate)) {
                            funding = {
                                ratePct: rate * 100,
                                nextMins: Number.isFinite(next) && next > Date.now() ? Math.round((next - Date.now()) / 60000) : null,
                            };
                        }
                    }
                } finally {
                    clearTimeout(timer);
                }
            } catch {
                funding = null;
            }
        }

        marketData = {
            fetchedAt: new Date().toISOString(),
            candleCount: candles.length,
            fundingRatePct: funding ? funding.ratePct : null,
            fundingNextMins: funding ? funding.nextMins : null,
            symbol: sym,
            asset: sym.replace(/USDT$/, ""),
            price: Number(ticker.lastPrice),
            change24h: Number(ticker.priceChangePercent),
            high24h: Number(ticker.highPrice),
            low24h: Number(ticker.lowPrice),
            volume: Number(ticker.quoteVolume),
            candles,
            isFutures: isFutures(),
            timeframe: timeframe(),
        };

        updateMarketUI();
        return marketData;
    }

    function updateMarketUI() {
        if (!marketData) return;

        if ($("market-asset")) $("market-asset").textContent = marketData.asset;

        if ($("market-price")) {
            $("market-price").textContent = "$" + formatPrice(marketData.price);
        }

        if ($("market-change")) {
            $("market-change").textContent =
                `${marketData.change24h >= 0 ? "+" : ""}${Number(marketData.change24h).toFixed(2)}%`;
            $("market-change").style.color =
                marketData.change24h >= 0 ? "#14d38a" : "#ff4d6a";
        }

        if ($("market-high")) {
            $("market-high").textContent = "$" + formatPrice(marketData.high24h);
        }
        if ($("market-low")) {
            $("market-low").textContent = "$" + formatPrice(marketData.low24h);
        }
        if ($("market-volume")) {
            $("market-volume").textContent = "$" + formatCompact(marketData.volume);
        }
    }

    function formatPrice(value) {
        if (!Number.isFinite(value)) return "—";
        if (value >= 1000) {
            return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
        }
        if (value >= 1) return value.toFixed(3);
        return value.toPrecision(5);
    }

    function formatCompact(value) {
        if (!Number.isFinite(value)) return "—";
        if (value >= 1e9) return (value / 1e9).toFixed(2) + "B";
        if (value >= 1e6) return (value / 1e6).toFixed(2) + "M";
        if (value >= 1e3) return (value / 1e3).toFixed(2) + "K";
        return value.toFixed(0);
    }

    /* -----------------------------
       TECHNICAL DATA
    ----------------------------- */

    function closes() {
        return (marketData?.candles || [])
            .map((c) => Number(c[4]))
            .filter(Number.isFinite);
    }

    function sma(values, length) {
        if (values.length < length) return null;
        const slice = values.slice(-length);
        return slice.reduce((a, b) => a + b, 0) / length;
    }

    const marketApi = () => window.cwAiMarket || null;

    // Same (Wilder) RSI as the multi-timeframe facts, so the page never shows two different values.
    function rsi(values) {
        return marketApi()?._math.rsi(values, 14) ?? null;
    }

    function technicalContext() {
        const values = closes();
        return {
            ma7: sma(values, 7),
            ma25: sma(values, 25),
            rsi14: rsi(values),
            recentCloses: values.slice(-30),
        };
    }

    /* -----------------------------
       AI CHAT
       Server contract: { message, context }
    ----------------------------- */

    // Returns { answer, actions, sources, fearGreed, provenance, meta } on success, or
    // { failure, actions: [] } on any failure (see AiRequestError above).
    async function askAI(question, { onEvent, signal } = {}) {
        const useHouseKey = getKeyMode() === "house";
        const key = getKey();
        if (!useHouseKey && !key) {
            return {
                failure: new AiRequestError(
                    'Please add your Groq API key first using the ⚙ API Key button — or switch to "Use CryptoBolt\'s key".',
                    { code: "missing_key", retryable: false }
                ),
                actions: [],
            };
        }

        try {
            // Which coins is this about? Measure them on every timeframe while the page's own
            // snapshot is refreshed (it is reused if it is under a minute old).
            const selected = symbol().replace(/USDT$/, "");
            const api = marketApi();
            const wanted = api ? api.coinsFor(question, selected) : [selected];
            onEvent?.({ type: "status", step: "prices", coins: wanted });

            const age = marketData && marketData.symbol === symbol() && marketData.isFutures === isFutures()
                ? Date.now() - Date.parse(marketData.fetchedAt)
                : Infinity;
            const [facts] = await Promise.all([
                api ? api.collect(wanted, isFutures()) : { coins: [], missing: [] },
                age < 60000 ? null : fetchMarket().catch(() => null), // chat still works without live ticks
            ]);
            const factsAt = new Date().toISOString();
            onEvent?.({ type: "facts", ...facts });

            const main = facts.coins[0] || null;
            const useSnapshot = marketData && marketData.symbol === `${main?.symbol || selected}USDT`;
            const technical = useSnapshot ? technicalContext() : null;
            const mainTf = main?.timeframes.find((t) => t.tf === timeframe());

            const payload = {
                message: question,
                stream: true,
                style: answerStyle(),
                coins: facts.coins,
                history: chatHistory.slice(-CHAT_HISTORY_LIMIT),
                context: {
                    selectedAsset: main?.symbol || selected,
                    asset: main?.symbol || selected,
                    symbol: `${main?.symbol || selected}USDT`,
                    price: useSnapshot ? marketData.price : main?.price ?? null,
                    change24h: useSnapshot ? marketData.change24h : main?.change24hPct ?? null,
                    high24h: useSnapshot ? marketData.high24h : main?.high24h ?? null,
                    low24h: useSnapshot ? marketData.low24h : main?.low24h ?? null,
                    volume24h: useSnapshot ? marketData.volume : main?.volume24hUSDT ?? null,
                    market: isFutures() ? "futures" : "spot",
                    timeframe: timeframe(),
                    ma7: technical?.ma7 ?? null,
                    ma25: technical?.ma25 ?? null,
                    rsi14: technical?.rsi14 ?? mainTf?.rsi14 ?? null,
                    recentCloses: technical?.recentCloses ?? [],
                },
            };

            // Practice-account snapshot, only when the visitor has left the toggle on and the
            // account has something in it. Live prices are fetched here so the AI sees real
            // P&L / distance-to-liquidation, not stale saved numbers.
            const tradesContext = await collectTradesContext();
            if (tradesContext) payload.trades = tradesContext;

            // Day Trader (paper only): for day-trade questions the browser runs the scanner, entry
            // timer, exit plan, Time Machine, sizing and risk gate on live public data first.
            const dayTraderContext = await collectDayTraderContext(question);
            if (dayTraderContext) payload.dayTrader = dayTraderContext;

            // Web research: the server lets the model search the web for this question.
            const webSearch = webResearchOn();
            if (webSearch) payload.webSearch = true;

            const headers = { "Content-Type": "application/json" };
            if (useHouseKey) {
                headers["x-use-house-key"] = "1";
            } else {
                headers["x-groq-key"] = key;
            }

            const data = await aiFetch(AI_ENDPOINT, { headers, body: JSON.stringify(payload), timeoutMs: webSearch ? 90000 : 45000, onEvent, signal });

            const answer = typeof data.answer === "string" ? data.answer.trim() : "";
            if (!answer) {
                throw new AiRequestError("The AI returned an empty answer. Please try again.", { code: "empty_response" });
            }

            return {
                answer,
                actions: Array.isArray(data.actions) ? data.actions : [],
                sources: Array.isArray(data.sources) ? data.sources : [],
                fearGreed: data.fearGreed || null,
                webResearch: data.webResearch && typeof data.webResearch === "object" ? data.webResearch : null,
                provenance: data.provenance && typeof data.provenance === "object" ? data.provenance : null,
                followups: Array.isArray(data.followups) ? data.followups.filter((q) => typeof q === "string") : [],
                numberCheck: data.numberCheck && typeof data.numberCheck === "object" ? data.numberCheck : null,
                quota: data.quota && typeof data.quota === "object" ? data.quota : null,
                meta: main
                    ? { asset: facts.coins.map((x) => x.symbol).join(", "), isFutures: isFutures(), fetchedAt: factsAt, multi: true }
                    : useSnapshot
                      ? { asset: marketData.asset, isFutures: marketData.isFutures, fetchedAt: marketData.fetchedAt }
                      : null,
            };
        } catch (error) {
            const failure = toAiError(error);
            if (failure.code !== "stopped") console.error("[CryptoBolt AI]", failure.code, redactKey(failure.message));
            return { failure, actions: [] };
        }
    }

    /* -----------------------------
       PAPER TRADES x AI
       Lets the chat see the visitor's practice account (js/ai-trades.js) and lets them
       confirm changes the AI proposes. Nothing is applied without a click on a card.
    ----------------------------- */

    const WEB_RESEARCH_KEY = "cw_ai_web_research";
    const webResearchOn = () => localStorage.getItem(WEB_RESEARCH_KEY) !== "0";

    const SHARE_TRADES_KEY = "cw_ai_share_trades";
    const tradesApi = () => window.cwAiTrades || null;
    const shareTradesOn = () => localStorage.getItem(SHARE_TRADES_KEY) !== "0";

    async function collectTradesContext() {
        const api = tradesApi();
        if (!api || !shareTradesOn()) return null;
        try {
            const state = api.readState(localStorage);
            if (!api.hasActivity(state)) return null;
            const quotes = await api.fetchQuotes(api.neededSymbols(state));
            return api.buildTradesContext(state, quotes);
        } catch (err) {
            console.warn("[CryptoBolt AI] couldn't read paper trades:", err);
            return null;
        }
    }

    /* -----------------------------
       DAY TRADER (paper only) — see js/ai-daytrader.js
    ----------------------------- */
    const DAYTRADER_KEY = "cw_ai_daytrader";
    const dayTraderApi = () => window.cwDayTrader || null;
    const dayTraderOn = () => localStorage.getItem(DAYTRADER_KEY) !== "0";
    const DAYTRADE_INTENT = /(day[\s-]?trad|\bscan\b|set-?ups?\b|breakout|opening range|time machine|plan (?:a |the |my )?(?:paper )?(?:trade|entry)|(?:place|open|take) (?:a |the )?(?:paper )?(?:day )?trade|risk check|stop and target|position size)/i;
    async function collectDayTraderContext(question) {
        const dt = dayTraderApi();
        const ai = tradesApi();
        if (!dt || !ai || !dayTraderOn() || !DAYTRADE_INTENT.test(question || "")) return null;
        try {
            const coin = marketApi()?.detectCoins(question)[0] || symbol().replace(/USDT$/, "");
            return await dt.buildContext(coin, ai);
        } catch (err) {
            console.warn("[CryptoBolt AI] day-trader scan failed:", err);
            return null;
        }
    }

    (() => {
        const box = $("ai-daytrader-toggle");
        if (!box) return;
        if (!dayTraderApi()) { $("ai-daytrader-row")?.classList.add("hidden"); return; }
        box.checked = dayTraderOn();
        box.addEventListener("change", (e) => localStorage.setItem(DAYTRADER_KEY, e.target.checked ? "1" : "0"));
    })();

    // How the answer is written: simple | standard | detailed.
    const STYLE_KEY = "cw_ai_answer_style";
    const STYLES = ["simple", "standard", "detailed"];
    function answerStyle() {
        const v = localStorage.getItem(STYLE_KEY);
        return STYLES.includes(v) ? v : "standard";
    }
    function syncStyleButtons() {
        document.querySelectorAll("[data-ai-style]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.aiStyle === answerStyle())));
    }
    document.querySelectorAll("[data-ai-style]").forEach((b) =>
        b.addEventListener("click", () => {
            localStorage.setItem(STYLE_KEY, b.dataset.aiStyle);
            syncStyleButtons();
        })
    );
    syncStyleButtons();

    function syncTradesToggle() {
        const box = $("ai-trades-toggle");
        const api = tradesApi();
        const row = $("ai-trades-row");
        if (!box || !row) return;
        if (!api) { row.classList.add("hidden"); return; }
        box.checked = shareTradesOn();
        const state = api.readState(localStorage);
        const note = $("ai-trades-note");
        if (note) {
            note.textContent = api.hasActivity(state)
                ? "Your practice positions and results are included with each question."
                : "You have no practice trades yet. Place some on the Trade page and the AI can review them.";
        }
    }
    (() => {
        const box = $("ai-web-toggle");
        if (!box) return;
        box.checked = webResearchOn();
        box.addEventListener("change", (e) => {
            localStorage.setItem(WEB_RESEARCH_KEY, e.target.checked ? "1" : "0");
        });
    })();
    $("ai-trades-toggle")?.addEventListener("change", (e) => {
        localStorage.setItem(SHARE_TRADES_KEY, e.target.checked ? "1" : "0");
    });
    syncTradesToggle();
    // Trades placed in another tab show up here without a reload.
    window.addEventListener("storage", (e) => { if (e.key && e.key.startsWith("cw_paper_")) syncTradesToggle(); });

    // Cards for the actions the AI proposed. Each needs its own Confirm click; on confirm the
    // account and live prices are re-read and the action is re-validated before it's applied.
    function renderActionCards(wrapper, actions) {
        const api = tradesApi();
        if (!wrapper || !api || !actions || !actions.length) return;
        const body = wrapper.querySelector(".message-body");
        if (!body) return;

        const list = document.createElement("div");
        list.className = "ai-actions";
        const heading = document.createElement("div");
        heading.className = "ai-actions-heading";
        heading.textContent = "Proposed changes to your practice account — nothing happens until you confirm";
        list.appendChild(heading);

        actions.forEach((action) => {
            const card = document.createElement("div");
            card.className = "ai-action-card";
            const title = document.createElement("div");
            title.className = "ai-action-title";
            const detail = document.createElement("div");
            detail.className = "ai-action-detail";
            const reason = document.createElement("div");
            reason.className = "ai-action-reason";
            const status = document.createElement("div");
            status.className = "ai-action-status hidden";
            const buttons = document.createElement("div");
            buttons.className = "ai-action-buttons";
            const confirmBtn = document.createElement("button");
            confirmBtn.type = "button";
            confirmBtn.className = "ai-action-confirm";
            confirmBtn.textContent = "Confirm";
            const dismissBtn = document.createElement("button");
            dismissBtn.type = "button";
            dismissBtn.className = "ai-action-dismiss";
            dismissBtn.textContent = "Dismiss";
            buttons.append(confirmBtn, dismissBtn);

            const label = { set_tp_sl: "Update exits", cancel_order: "Cancel order", close_futures: "Close position", open_daytrade: "Open paper day trade" }[action.type] || "Change";
            title.textContent = label;
            detail.textContent = "Checking the current account…";
            if (action.reason) reason.textContent = `Why: ${action.reason}`;
            card.append(title, detail, reason, status, buttons);
            list.appendChild(card);

            const finish = (text, ok) => {
                buttons.classList.add("hidden");
                status.textContent = text;
                status.classList.remove("hidden");
                status.classList.toggle("ok", !!ok);
                card.classList.add(ok ? "done" : "closed");
            };

            // Fill in a live preview (title/detail) as soon as prices load.
            (async () => {
                const state = api.readState(localStorage);
                const quotes = await api.fetchQuotes(api.neededSymbolsFor(state, action));
                const pv = api.previewAction(state, action, quotes);
                if (pv.ok) { title.textContent = pv.title; detail.textContent = pv.detail; }
                else { detail.textContent = pv.error; confirmBtn.disabled = true; }
            })();

            dismissBtn.addEventListener("click", () => finish("Dismissed.", false));
            confirmBtn.addEventListener("click", async () => {
                confirmBtn.disabled = true;
                detail.textContent = "Applying…";
                try {
                    const state = api.readState(localStorage);
                    const quotes = await api.fetchQuotes(api.neededSymbolsFor(state, action));
                    // Re-read right before writing so we never clobber a change made in the meantime.
                    const fresh = api.readState(localStorage);
                    const result = api.applyAction(fresh, action, quotes);
                    if (!result.ok) { detail.textContent = result.error; finish(result.error, false); return; }
                    api.persistState(fresh, localStorage, result.changed);
                    finish(result.message + " Open the Trading Account page to see it.", true);
                    syncTradesToggle();
                } catch (err) {
                    console.error("[CryptoBolt AI] action failed:", err);
                    finish("Couldn't apply that change. Nothing was changed.", false);
                }
            });
        });

        body.appendChild(list);
        const container = $("chat-messages");
        if (container) container.scrollTop = container.scrollHeight;
    }

    /* -----------------------------
       CHAT UI
    ----------------------------- */

    function escapeHtmlChat(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }

    /**
     * Minimal markdown -> HTML for chat replies. The AI backend answers in
     * plain markdown (bold, bullet/numbered lists, headings, pipe tables),
     * but the chat bubble used to insert that text with textContent + CSS
     * white-space:pre-wrap — which preserves markdown syntax and source
     * line breaks literally instead of rendering them, producing raw
     * "**bold**" / "| a | b |" text with ragged, seemingly-random line
     * wrapping. This renders the handful of markdown constructs the model
     * actually uses into real HTML (escaping first, so nothing from the
     * model can inject markup).
     */
    function renderMarkdownLite(raw) {
        const text = escapeHtmlChat(raw).replace(/\r\n/g, "\n");
        const lines = text.split("\n");
        const html = [];
        let list = null; // 'ul' | 'ol' | null
        let tableRows = null;

        const closeList = () => {
            if (list) { html.push(`</${list}>`); list = null; }
        };
        const inline = (s) =>
            s
                .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                .replace(/(?<!\*)\*(?!\*)([^*]+)\*(?!\*)/g, "<em>$1</em>")
                .replace(/`([^`]+)`/g, "<code>$1</code>")
                // https links only; the character class keeps quotes and tags out of the attribute.
                .replace(/\[([^\]\n]{1,120})\]\((https:\/\/[^\s()"'<>`*]{3,400})\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer nofollow">$1</a>');
        const flushTable = () => {
            if (!tableRows || !tableRows.length) { tableRows = null; return; }
            const [headerRow, ...bodyRows] = tableRows;
            html.push('<div class="chat-table-wrap"><table class="chat-table"><thead><tr>');
            headerRow.forEach((cell) => html.push(`<th>${inline(cell.trim())}</th>`));
            html.push("</tr></thead><tbody>");
            bodyRows.forEach((row) => {
                html.push("<tr>");
                row.forEach((cell) => html.push(`<td>${inline(cell.trim())}</td>`));
                html.push("</tr>");
            });
            html.push("</tbody></table></div>");
            tableRows = null;
        };
        const isTableSeparator = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
        const splitRow = (line) =>
            line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmed = line.trim();

            // Pipe table: a "| a | b |" row followed by a "|---|---|" separator
            if (trimmed.startsWith("|") && isTableSeparator(lines[i + 1] || "")) {
                closeList();
                tableRows = [splitRow(trimmed)];
                i++; // skip the separator line
                while (i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
                    i++;
                    tableRows.push(splitRow(lines[i]));
                }
                flushTable();
                continue;
            }

            if (!trimmed) { closeList(); continue; }

            const heading = trimmed.match(/^(#{1,4})\s+(.*)$/);
            if (heading) {
                closeList();
                html.push(`<p class="chat-heading">${inline(heading[2])}</p>`);
                continue;
            }

            const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
            if (bullet) {
                if (list !== "ul") { closeList(); html.push("<ul>"); list = "ul"; }
                html.push(`<li>${inline(bullet[1])}</li>`);
                continue;
            }

            const numbered = trimmed.match(/^\d+[.)]\s+(.*)$/);
            if (numbered) {
                if (list !== "ol") { closeList(); html.push("<ol>"); list = "ol"; }
                html.push(`<li>${inline(numbered[1])}</li>`);
                continue;
            }

            closeList();
            html.push(`<p>${inline(trimmed)}</p>`);
        }
        closeList();
        flushTable();
        return html.join("");
    }

    function addMessage(type, text) {
        const container = $("chat-messages");
        if (!container) return null;

        const wrapper = document.createElement("div");
        wrapper.className = `chat-message ${type}`;
        wrapper.innerHTML = `
            <div class="message-avatar">${type === "ai" ? '<i data-lucide="zap" width="14" height="14" stroke-width="2.3"></i>' : '<i data-lucide="user" width="14" height="14" stroke-width="2.1"></i>'}</div>
            <div class="message-body">
                <strong>${type === "ai" ? "CryptoBolt AI" : "You"}</strong>
                <div class="message-text" dir="auto"></div>
            </div>
        `;
        wrapper.querySelector(".message-text").innerHTML =
            type === "ai" ? renderMarkdownLite(text) : `<p>${escapeHtmlChat(text)}</p>`;
        container.appendChild(wrapper);
        container.scrollTop = container.scrollHeight;
        window.lucide?.createIcons?.();
        syncChatEmpty();
        return wrapper;
    }

    // The starter cards show until the first question is asked.
    function syncChatEmpty() {
        const has = Boolean($("chat-messages")?.querySelector(".chat-message"));
        $("ai-starters")?.classList.toggle("hidden", has);
        $("chat-messages")?.classList.toggle("is-empty", !has);
        document.querySelectorAll("[data-needs-chat]").forEach((b) => b.classList.toggle("hidden", !has));
    }

    // Replay any persisted conversation so a page reload doesn't lose it. The static
    // welcome bubble already in the HTML stays as the first message either way.
    (function restoreChatHistory() {
        chatLog.forEach((m) => addMessage(m.role === "assistant" ? "ai" : "user", m.content));
        syncChatEmpty();
    })();

    function setMessageText(wrapper, type, text) {
        const el = wrapper?.querySelector(".message-text");
        if (!el) return;
        el.innerHTML = type === "ai" ? renderMarkdownLite(text) : `<p>${escapeHtmlChat(text)}</p>`;
    }

    /* -----------------------------
       LIVE NUMBERS CARD
       The measured facts themselves, drawn by code, so a reader can check the AI against them.
    ----------------------------- */
    const TREND_VIEW = { up: ["▲", "Up"], down: ["▼", "Down"], sideways: ["■", "Flat"] };

    function factsCardHtml(coins, { levels = false } = {}) {
        const pct = (v) => (Number.isFinite(v) ? `${v >= 0 ? "+" : ""}${v.toFixed(2)}%` : "—");
        return coins
            .map((coin) => {
                const a = marketApi().agreement(coin);
                const cells = coin.timeframes
                    .map((t) => {
                        const [icon, word] = TREND_VIEW[t.trend] || ["", "—"];
                        return `<li class="is-${esc(t.trend)}"><b>${esc(t.tf)}</b><span>${icon} ${word}</span><small>RSI ${t.rsi14 ?? "—"}</small></li>`;
                    })
                    .join("");
                const level = (list) =>
                    list.length
                        ? `$${formatPrice(list[0].price)} <small>${list[0].touches} touch${list[0].touches === 1 ? "" : "es"}</small>`
                        : `<small>none nearby</small>`;
                return `<div class="ai-facts">
                    <div class="ai-facts-head"><strong>${esc(coin.symbol)}</strong><span>$${formatPrice(coin.price)}</span><em class="${coin.change24hPct >= 0 ? "is-up" : "is-down"}">${pct(coin.change24hPct)}</em><i class="ai-agree is-${a.tone}">${esc(a.label)}</i></div>
                    <ul class="ai-tf-cells">${cells}</ul>
                    ${levels ? `<dl class="ai-levels"><div><dt>Support</dt><dd>${level(coin.support)}</dd></div><div><dt>Resistance</dt><dd>${level(coin.resistance)}</dd></div></dl>` : ""}
                </div>`;
            })
            .join("");
    }

    const QUOTA_KEY = "cw_ai_quota";
    function showQuota(q) {
        const el = $("ai-quota");
        if (!el || !q || !Number.isFinite(q.remaining)) return;
        if (q.resetSeconds > 0) {
            try { localStorage.setItem(QUOTA_KEY, JSON.stringify({ remaining: q.remaining, resetAt: Date.now() + q.resetSeconds * 1000 })); } catch { /* not essential */ }
        }
        const mins = q.resetSeconds > 0 ? Math.max(1, Math.round(q.resetSeconds / 60)) : null;
        el.textContent =
            q.remaining > 0
                ? `${q.remaining} free AI request${q.remaining === 1 ? "" : "s"} left${mins ? `, resets in ${mins} min` : ""}`
                : `Free requests used up${mins ? `, back in ${mins} min` : ""}. Add your own free key to keep going.`;
    }

    /* -----------------------------
       ONE CHAT TURN
       Shows what is happening while it happens, types the answer out live, and can be stopped.
       A failed or stopped turn is not added to chat memory, so an error message never becomes
       "context" for the next question. Retry re-runs the same question in the same bubble.
    ----------------------------- */
    const STEP_TEXT = {
        prices: "Measuring live prices",
        news: "Reading headlines and sentiment",
        thinking: "Weighing the evidence",
        web: "Searching the web",
        writing: "Writing",
    };
    let activeTurn = null; // { stop() } while an answer is being written

    function setBusy(turn) {
        activeTurn = turn;
        const btn = $("send-chat");
        if (!btn) return;
        btn.classList.toggle("is-stop", Boolean(turn));
        btn.setAttribute("aria-label", turn ? "Stop answering" : "Send message");
        btn.title = turn ? "Stop answering" : "Send message";
        $("chat-messages")?.setAttribute("aria-busy", String(Boolean(turn)));
    }

    // Follows the answer as it grows, but only until the question reaches the top, so you can start
    // reading from the first line. Stops the moment the reader scrolls by hand.
    let following = null; // the question's bubble while an answer is being followed
    ["wheel", "touchmove"].forEach((type) => window.addEventListener(type, () => { following = null; }, { passive: true }));

    function keepInView() {
        const box = $("chat-messages");
        if (!box || !following?.isConnected) return;
        const q = following.getBoundingClientRect();
        if (box.scrollHeight > box.clientHeight + 4 && getComputedStyle(box).overflowY !== "visible") {
            box.scrollTop = Math.min(box.scrollHeight, box.scrollTop + q.top - box.getBoundingClientRect().top - 12);
        } else if (getComputedStyle(box).overflowY === "visible") {
            // Phones: the page itself scrolls. Leave room for the bottom navigation.
            const below = box.getBoundingClientRect().bottom - (window.innerHeight - 90);
            const move = Math.min(below, q.top - 14);
            if (move > 0) window.scrollBy(0, move);
        }
    }

    // `takenAt` is set when an old answer is shown again: its numbers are from then, not now.
    function addFacts(body, coins, takenAt) {
        if (!coins?.length) return;
        const facts = document.createElement("details");
        facts.className = "ai-turn-facts";
        facts.open = coins.length > 1;
        const when = takenAt ? new Date(takenAt).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
        facts.innerHTML = `<summary>${when ? `Numbers behind this answer, taken ${esc(when)}` : "Live numbers behind this answer"}</summary><div class="ai-facts-grid">${factsCardHtml(coins)}</div>`;
        body.appendChild(facts);
    }

    function addSources(body, data) {
        const html = window.cwAiResearch?.chatSourcesHtml(data, data.meta);
        if (!html) return;
        const wrap = document.createElement("div");
        wrap.className = "rs-chat-sources";
        wrap.innerHTML = html;
        body.appendChild(wrap);
    }

    function messageTools(bubble, question, answer) {
        const bar = document.createElement("div");
        bar.className = "ai-msg-tools";
        const add = (label, fn) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = label;
            b.addEventListener("click", () => fn(b));
            bar.appendChild(b);
        };
        add("Copy", async (b) => {
            try { await navigator.clipboard.writeText(answer); b.textContent = "Copied"; } catch { b.textContent = "Couldn't copy"; }
            setTimeout(() => { b.textContent = "Copy"; }, 2000);
        });
        add("Simpler", () => sendQuestion("Explain your last answer in simpler words, for a beginner."));
        add("Argue against it", () => sendQuestion("Argue against your last answer. What is the strongest case that it is wrong?"));
        add("Try again", () => {
            if (activeTurn) return;
            // Take the old pair out of memory first, so the new answer isn't influenced by it.
            for (const list of [chatHistory, chatLog]) {
                const n = list.length;
                if (n >= 2 && list[n - 1].role === "assistant" && list[n - 2].role === "user" && list[n - 2].content === question.slice(0, list === chatHistory ? 1200 : 8000)) list.splice(n - 2, 2);
            }
            saveChatHistory();
            saveChatLog();
            runChatTurn(question, bubble);
        });
        return bar;
    }

    async function runChatTurn(question, bubble) {
        if (!bubble || activeTurn) return;
        const body = bubble.querySelector(".message-body");
        const textEl = bubble.querySelector(".message-text");
        bubble.classList.remove("chat-error");
        bubble.querySelectorAll(".ai-recovery, .rs-chat-sources, .ai-actions, .ai-msg-tools, .ai-turn-facts, .ai-steps").forEach((n) => n.remove());
        textEl.innerHTML = "";

        const controller = new AbortController();
        setBusy({ stop: () => controller.abort() });
        if ($("chat-followups")) $("chat-followups").innerHTML = "";

        const steps = document.createElement("ol");
        steps.className = "ai-steps";
        steps.setAttribute("aria-live", "polite");
        body.insertBefore(steps, textEl);
        const step = (key, extra) => {
            const label = STEP_TEXT[key];
            if (!label || steps.lastElementChild?.dataset.step === key) return;
            steps.lastElementChild?.classList.add("is-done");
            const li = document.createElement("li");
            li.dataset.step = key;
            li.textContent = extra ? `${label}: ${extra}` : label;
            steps.appendChild(li);
            keepInView();
        };

        let live = "";
        let painting = false;
        const paint = () => {
            painting = false;
            if (activeTurn) { textEl.innerHTML = renderMarkdownLite(live); keepInView(); }
        };

        let factCoins = [];
        const onEvent = (e) => {
            if (e.type === "status") step(e.step, e.coins?.join(", "));
            else if (e.type === "facts") factCoins = e.coins || [];
            else if (e.type === "reset") { live = ""; textEl.innerHTML = ""; }
            else if (e.type === "delta" && typeof e.text === "string") {
                live += e.text;
                bubble.classList.add("is-typing");
                if (!painting) { painting = true; requestAnimationFrame(paint); }
            }
        };

        let result;
        try {
            result = await askAI(question, { onEvent, signal: controller.signal });
        } finally {
            setBusy(null);
            bubble.classList.remove("is-typing");
            steps.remove();
        }

        if (result.failure) {
            const stopped = result.failure.code === "stopped";
            if (stopped && live.trim()) setMessageText(bubble, "ai", `${live.trim()}\n\n*Stopped here.*`);
            else {
                if (!stopped) bubble.classList.add("chat-error");
                setMessageText(bubble, "ai", stopped ? "Stopped." : result.failure.message);
            }
            body.appendChild(buildRecovery(result.failure, () => runChatTurn(question, bubble)));
            keepInView();
            return;
        }

        setMessageText(bubble, "ai", result.answer);
        // Kept with the message, so the numbers and sources are still there after a reload.
        const extras = {
            coins: factCoins,
            followups: result.followups,
            meta: result.meta,
            numberCheck: result.numberCheck,
            sources: result.sources,
            fearGreed: result.fearGreed,
            webResearch: result.webResearch,
            provenance: result.provenance,
        };
        addFacts(body, factCoins);
        renderActionCards(bubble, result.actions);
        addSources(body, result);
        body.appendChild(messageTools(bubble, question, result.answer));
        pushChatHistory("user", question);
        pushChatHistory("assistant", result.answer, extras);
        renderFollowups(result.followups);
        showQuota(result.quota);
        keepInView();
    }

    function growInput() {
        const input = $("chat-input");
        if (!input) return;
        input.style.height = "auto";
        input.style.height = `${Math.min(input.scrollHeight + 2, 180)}px`;
    }

    async function sendQuestion(raw) {
        const question = String(raw || "").trim().slice(0, 1800);
        if (!question || activeTurn) return;
        openTab("chat");
        following = addMessage("user", question);
        const bubble = addMessage("ai", "");
        keepInView();
        await runChatTurn(question, bubble);
    }

    $("chat-form")?.addEventListener("submit", (event) => {
        event.preventDefault();
        if (activeTurn) { activeTurn.stop(); return; }
        const input = $("chat-input");
        const question = (input?.value || "").trim();
        if (!question) return;
        input.value = "";
        growInput();
        sendQuestion(question);
    });

    $("chat-input")?.addEventListener("input", growInput);
    $("chat-input")?.addEventListener("keydown", (e) => {
        // Enter sends, Shift+Enter makes a new line. isComposing: don't send half-typed words
        // from an on-screen or Asian-language keyboard.
        if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            if (!activeTurn) $("chat-form").requestSubmit();
        }
    });

    /* -----------------------------
       FOLLOW-UPS: written by the AI for this answer; the fixed list is only a backup.
    ----------------------------- */
    const FOLLOWUP_POOL = ["What would change this view?", "What is the main risk here?", "How does this look on the daily chart?"];

    function renderFollowups(list) {
        const container = $("chat-followups");
        if (!container) return;
        container.innerHTML = "";
        (list?.length ? list : FOLLOWUP_POOL).slice(0, 3).forEach((text) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = text;
            btn.addEventListener("click", () => sendQuestion(text));
            container.appendChild(btn);
        });
    }

    /* -----------------------------
       STARTER CARDS: data-ask sends straight away; data-fill waits for the visitor to finish it.
    ----------------------------- */
    document.querySelectorAll("[data-ask], [data-fill]").forEach((button) => {
        button.addEventListener("click", () => {
            const coin = symbol().replace(/USDT$/, "");
            const text = (button.dataset.ask || button.dataset.fill).replace(/\{coin\}/g, coin);
            if (button.dataset.ask) { sendQuestion(text); return; }
            const input = $("chat-input");
            if (!input) return;
            input.value = text;
            growInput();
            input.focus();
            input.setSelectionRange(text.length, text.length);
        });
    });

    /* -----------------------------
       TABS: Chat | Market read | Saved
    ----------------------------- */
    function openTab(name) {
        document.querySelectorAll("[data-ai-tab]").forEach((t) => {
            const on = t.dataset.aiTab === name;
            t.setAttribute("aria-selected", String(on));
            t.tabIndex = on ? 0 : -1;
        });
        document.querySelectorAll("[data-ai-pane]").forEach((p) => p.classList.toggle("hidden", p.dataset.aiPane !== name));
    }
    const tabs = [...document.querySelectorAll("[data-ai-tab]")];
    tabs.forEach((t, i) => {
        t.addEventListener("click", () => openTab(t.dataset.aiTab));
        t.addEventListener("keydown", (e) => {
            const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (!move) return;
            const next = tabs[(i + move + tabs.length) % tabs.length];
            openTab(next.dataset.aiTab);
            next.focus();
        });
    });

    /* -----------------------------
       SAVE / CLEAR CHAT
    ----------------------------- */
    $("save-chat")?.addEventListener("click", () => {
        if (!chatLog.length) return;
        const text = chatLog.map((m) => `## ${m.role === "user" ? "You" : "CryptoBolt AI"}\n\n${m.content}`).join("\n\n");
        const url = URL.createObjectURL(new Blob([`# CryptoBolt AI chat\n\nSaved ${new Date().toLocaleString()}. Research only, not financial advice.\n\n${text}\n`], { type: "text/markdown" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = `cryptobolt-ai-chat-${new Date().toISOString().slice(0, 10)}.md`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    $("clear-chat")?.addEventListener("click", () => {
        if (!$("chat-messages")) return;
        activeTurn?.stop();
        chatHistory = [];
        chatLog = [];
        saveChatHistory();
        saveChatLog();
        if ($("chat-followups")) $("chat-followups").innerHTML = "";
        $("chat-messages").querySelectorAll(".chat-message").forEach((n) => n.remove());
        syncChatEmpty();
    });

    /* -----------------------------
       ANALYZE BUTTON — now backed by the real /api/ai-insight endpoint (the
       same Groq-backed, news+sentiment-grounded analysis app's Terminal
       uses), instead of a page-local MA(7)/MA(25) crossover. Falls back to
       that local calculation — clearly labeled as such — only when no key is
       available or the backend can't be reached.
    ----------------------------- */

    function setLoading(on) {
        $("analysis-loading")?.classList.toggle("hidden", !on);
    }

    // ATR(14) from raw klines (index 2=high, 3=low, 4=close), plus the same value
    // expressed as a % of price so a gauge/threshold reads sensibly across assets.
    function computeATR14(candles) {
        if (!Array.isArray(candles) || candles.length < 15) return null;
        const trs = [];
        for (let i = 1; i < candles.length; i++) {
            const high = Number(candles[i][2]), low = Number(candles[i][3]), prevClose = Number(candles[i - 1][4]);
            trs.push(Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose)));
        }
        const last14 = trs.slice(-14);
        if (last14.length < 14) return null;
        return last14.reduce((a, b) => a + b, 0) / last14.length;
    }

    function computeVolumeTrend(candles) {
        if (!Array.isArray(candles) || candles.length < 20) return null;
        const vols = candles.slice(-10).map((c) => Number(c[5])).filter(Number.isFinite);
        const prevVols = candles.slice(-20, -10).map((c) => Number(c[5])).filter(Number.isFinite);
        if (vols.length < 5 || prevVols.length < 5) return null;
        const avgRecent = vols.reduce((a, b) => a + b, 0) / vols.length;
        const avgPrior = prevVols.reduce((a, b) => a + b, 0) / prevVols.length;
        if (!(avgPrior > 0)) return null;
        const pct = ((avgRecent - avgPrior) / avgPrior) * 100;
        return pct > 15 ? "rising" : pct < -15 ? "falling" : "flat";
    }

    // Builds the exact context shape the backend's validateContext() expects
    // (see server/src/validators.js) from this page's own fetched ticker+klines —
    // no chart-engine dependency needed, unlike app's richer version.
    function buildInsightContext() {
        if (!marketData || !Array.isArray(marketData.candles) || marketData.candles.length < 20) return null;
        const tech = technicalContext();
        const highs = marketData.candles.slice(-60).map((c) => Number(c[2])).filter(Number.isFinite);
        const lows = marketData.candles.slice(-60).map((c) => Number(c[3])).filter(Number.isFinite);
        if (!highs.length || !lows.length) return null;
        const atr14 = computeATR14(marketData.candles);
        return {
            asset: marketData.asset,
            market: marketData.isFutures ? "perpetual futures" : "spot",
            interval: marketData.timeframe,
            price: marketData.price,
            change24hPct: marketData.change24h,
            high24h: marketData.high24h,
            low24h: marketData.low24h,
            volume24hUSDT: marketData.volume,
            ma7: tech.ma7,
            ma25: tech.ma25,
            rsi14: tech.rsi14,
            atr14,
            atrPct: atr14 !== null && marketData.price ? Number(((atr14 / marketData.price) * 100).toFixed(3)) : null,
            volumeTrend: computeVolumeTrend(marketData.candles),
            recentSwingHigh: Math.max(...highs),
            recentSwingLow: Math.min(...lows),
            recentClosesTrend: tech.recentCloses,
            // Perpetual futures only; omitted for spot or when the funding request failed.
            ...(marketData.isFutures && Number.isFinite(marketData.fundingRatePct)
                ? {
                      fundingRatePct: Number(marketData.fundingRatePct.toFixed(4)),
                      ...(Number.isFinite(marketData.fundingNextMins) ? { fundingNextMins: marketData.fundingNextMins } : {}),
                  }
                : {}),
        };
    }

    // Deterministic, non-AI fallback — same shape as the backend's parsed result so
    // renderInsight() can treat both identically. Used when no key is set/selected,
    // or when the backend request fails outright.
    function computeLocalRead(ctx, failure = null) {
        const trend = ctx.ma7 != null && ctx.ma25 != null
            ? (ctx.ma7 > ctx.ma25 ? "bullish" : ctx.ma7 < ctx.ma25 ? "bearish" : "neutral")
            : "neutral";
        const momentum = ctx.rsi14 == null ? "moderate" : (ctx.rsi14 >= 70 || ctx.rsi14 <= 30) ? "strong" : "moderate";
        return {
            trend, momentum, confidence: null,
            support: ctx.recentSwingLow, resistance: ctx.recentSwingHigh,
            summary: `Price is currently $${formatPrice(ctx.price)}. The 24-hour move is ${Number(ctx.change24hPct).toFixed(2)}%. ` +
                (ctx.ma7 != null && ctx.ma25 != null ? `MA(7) is ${ctx.ma7 > ctx.ma25 ? "above" : "below"} MA(25), ` : "") +
                `while RSI(14) is ${ctx.rsi14 != null ? ctx.rsi14.toFixed(1) : "unavailable"}.`,
            reasoningSteps: [
                `Current price: $${formatPrice(ctx.price)}`,
                `MA(7): ${ctx.ma7 != null ? "$" + formatPrice(ctx.ma7) : "—"}`,
                `MA(25): ${ctx.ma25 != null ? "$" + formatPrice(ctx.ma25) : "—"}`,
                `24h change: ${Number(ctx.change24hPct).toFixed(2)}%`,
            ],
            keyRisk: "Technical indicators can disagree and sudden news can invalidate a market read. Treat this as research, not a prediction.",
            isLocalCalculation: true,
            failure,
        };
    }

    async function requestBackendInsight(ctx) {
        const useHouseKey = getKeyMode() === "house";
        const key = getKey();
        const headers = { "Content-Type": "application/json" };
        if (useHouseKey) headers["x-use-house-key"] = "1"; else headers["x-groq-key"] = key;

        const data = await aiFetch(AI_INSIGHT_ENDPOINT, { headers, body: JSON.stringify({ context: ctx }), timeoutMs: 45000 });
        showQuota(data.quota);

        // Defensive shape check: the server already validates, but an old/cached server build or a
        // proxy in between could hand back something else, and an empty card is worse than an error.
        const r = data.result;
        if (!r || typeof r !== "object" || Array.isArray(r) || typeof r.summary !== "string" || !r.summary.trim() || typeof r.trend !== "string") {
            throw new AiRequestError("The AI returned a response CryptoBolt couldn't read. Please try again.", { code: "malformed_response" });
        }

        return {
            ...r,
            reasoningSteps: Array.isArray(r.reasoningSteps) ? r.reasoningSteps.map(String) : [],
            sources: Array.isArray(data.sources) ? data.sources : [],
            fearGreed: data.fearGreed || null,
            provenance: data.provenance && typeof data.provenance === "object" ? data.provenance : null,
        };
    }

    function setSection(id, html) {
        const wrap = $(id + "-wrap");
        const inner = $(id);
        if (!inner) return;
        if (html) {
            inner.innerHTML = html;
            wrap?.classList.remove("hidden");
        } else {
            wrap?.classList.add("hidden");
        }
    }

    function renderInsight(parsed, ctx) {
        lastInsight = { parsed, ctx };
        $("analysis-share-row")?.classList.remove("hidden");
        if ($("result-trend")) $("result-trend").textContent = parsed.trend ? parsed.trend[0].toUpperCase() + parsed.trend.slice(1) : "—";
        if ($("result-momentum")) $("result-momentum").textContent = parsed.momentum ? parsed.momentum[0].toUpperCase() + parsed.momentum.slice(1) : "—";
        if ($("result-rsi")) $("result-rsi").textContent = ctx.rsi14 != null ? ctx.rsi14.toFixed(1) : "—";
        if ($("result-sentiment")) {
            $("result-sentiment").textContent = (parsed.fearGreed && typeof parsed.fearGreed.value === "number")
                ? `${parsed.fearGreed.value}/100 (${parsed.fearGreed.classification || "—"})`
                : (parsed.confidence ? `${parsed.confidence[0].toUpperCase()}${parsed.confidence.slice(1)} confidence` : "Ask AI in chat");
        }

        if ($("analysis-title")) $("analysis-title").textContent = `${ctx.asset} Market Read`;

        const banner = $("result-banner");
        if (banner) {
            if (parsed.isLocalCalculation) {
                const f = parsed.failure;
                const lead = f && f.code !== "missing_key"
                    ? `The AI request didn't complete: ${esc(f.message)} Showing a locally calculated read instead — no AI model, and no live news or sentiment research.`
                    : "No API key is set, so this is a locally calculated technical read — not by an AI model, with no live news or sentiment research. Add an API key for the full AI-generated read.";
                banner.innerHTML = `<div class="analysis-section" style="border-top:none;padding-top:0;"><p style="color:#e5b324;" role="alert"><i data-lucide="triangle-alert" width="13" height="13" stroke-width="2.1" style="vertical-align:-2px;"></i> <strong>Not AI-generated.</strong> ${lead}</p><div class="ai-recovery-slot"></div></div>`;
                if (f) {
                    banner.querySelector(".ai-recovery-slot")?.appendChild(buildRecovery(f, () => $("analyze-button")?.click()));
                }
            } else {
                banner.innerHTML = `<div class="analysis-section" style="border-top:none;padding-top:0;"><p style="color:#c084fc;"><i data-lucide="bot" width="13" height="13" stroke-width="2.1" style="vertical-align:-2px;"></i> AI-generated read${parsed.provenance?.model ? ` by ${esc(parsed.provenance.model)}` : ""}, written from live prices on four timeframes, recent headlines and market sentiment. "Where this read came from" below lists exactly what went in.${Array.isArray(parsed.provenance?.repairs) && parsed.provenance.repairs.length ? ` CryptoBolt corrected it against the measured data: ${esc(parsed.provenance.repairs.join("; "))}.` : ""}</p></div>`;
            }
        }

        const tfHost = $("result-timeframes");
        if (tfHost) tfHost.innerHTML = ctx.facts ? factsCardHtml([ctx.facts], { levels: true }) : "";
        const casesHost = $("result-cases");
        if (casesHost) {
            const caseHtml = (cls, title, k) => k && k.trigger
                ? `<article class="ai-case ${cls}"><h3>${title}</h3><dl><dt>Needs</dt><dd>${esc(k.trigger)}</dd>${k.meaning ? `<dt>Would suggest</dt><dd>${esc(k.meaning)}</dd>` : ""}${k.cancels ? `<dt>Cancelled by</dt><dd>${esc(k.cancels)}</dd>` : ""}</dl></article>`
                : "";
            casesHost.innerHTML = caseHtml("is-up", "If it goes up", parsed.bullCase) + caseHtml("is-down", "If it goes down", parsed.bearCase);
        }

        if ($("result-summary")) $("result-summary").textContent = parsed.summary || "";
        setSection("result-outlook", parsed.outlook ? esc(parsed.outlook) : "");
        if ($("result-reasoning")) {
            $("result-reasoning").innerHTML = (Array.isArray(parsed.reasoningSteps) ? parsed.reasoningSteps : [])
                .map((s) => `<li>${esc(s)}</li>`).join("");
        }
        if ($("result-risk")) $("result-risk").textContent = parsed.keyRisk || "Technical indicators can disagree and sudden news can invalidate a market read. Treat this as research, not a prediction.";
        setSection("result-news", parsed.newsContext ? esc(parsed.newsContext) : "");
        setSection("result-catalyst", parsed.catalystWatch ? esc(parsed.catalystWatch) : "");
        // Headlines (with publish times and links) now live in the "Where this read came from"
        // panel rendered by js/ai-research.js, so this older list stays hidden.
        setSection("result-sources", "");

        const gaugeHost = $("result-gauge");
        if (gaugeHost) {
            gaugeHost.innerHTML = (typeof renderMarketConditionsGauge === "function")
                ? renderMarketConditionsGauge({
                    atrPct: ctx.atrPct,
                    fundingRatePct: Number.isFinite(ctx.fundingRatePct) ? ctx.fundingRatePct : null,
                    fearGreed: parsed.fearGreed,
                    market: ctx.market,
                })
                : "";
        }

        // Transparency panel, plain-language explainers, and saving to research history.
        try {
            window.cwAiResearch?.onInsight(parsed, ctx, {
                fetchedAt: marketData?.fetchedAt,
                candleCount: marketData?.candleCount,
                isFutures: Boolean(marketData?.isFutures),
            });
        } catch (err) {
            console.warn("[CryptoBolt AI] research panel failed:", redactKey(err?.message));
        }
    }

    function esc(s) {
        return escapeHtmlChat(s);
    }

    let analyzing = false;
    $("analyze-button")?.addEventListener("click", async () => {
        if (analyzing) return;
        analyzing = true;
        $("analyze-button").disabled = true;
        openTab("read");
        $("analysis-empty")?.classList.add("hidden");
        $("analysis-empty")?.querySelectorAll(".ai-recovery").forEach((n) => n.remove());
        $("analysis-result")?.classList.add("hidden");
        setLoading(true);
        if ($("analysis-status")) $("analysis-status").textContent = "RESEARCHING";

        try {
            await fetchMarket();
            const ctx = buildInsightContext();
            const facts = ctx ? await marketApi()?.coinFacts(ctx.asset, isFutures()).catch(() => null) : null;
            if (facts) {
                ctx.facts = facts;
                ctx.mtf = facts.timeframes
                    .filter((t) => Number.isFinite(t.changePct))
                    .map((t) => ({ tf: t.tf, trend: t.trend, pct: t.changePct }));
            }
            if (!ctx) throw new Error("Not enough chart data loaded yet — try again in a moment.");

            const useHouseKey = getKeyMode() === "house";
            const key = getKey();

            let parsed;
            if (!useHouseKey && !key) {
                parsed = computeLocalRead(ctx, new AiRequestError("No API key is set.", { code: "missing_key", retryable: false }));
            } else {
                try {
                    parsed = await requestBackendInsight(ctx);
                } catch (err) {
                    const failure = toAiError(err);
                    console.warn("[CryptoBolt AI] backend insight failed, showing local read:", failure.code, redactKey(failure.message));
                    parsed = computeLocalRead(ctx, failure);
                }
            }

            renderInsight(parsed, ctx);
            $("analysis-result")?.classList.remove("hidden");
            if ($("analysis-status")) $("analysis-status").textContent = parsed.isLocalCalculation ? "LOCAL READ" : "READY";
        } catch (error) {
            if ($("analysis-title")) $("analysis-title").textContent = "Research unavailable";
            $("analysis-empty")?.classList.remove("hidden");
            const p = $("analysis-empty")?.querySelector("p");
            if (p) {
                p.textContent =
                    redactKey(error.message) ||
                    "Could not load market data. Check your connection or try another asset.";
            }
            const emptyBox = $("analysis-empty");
            if (emptyBox) {
                emptyBox.querySelectorAll(".ai-recovery").forEach((n) => n.remove());
                emptyBox.appendChild(
                    buildRecovery(new AiRequestError("", { code: "market_data", retryable: true }), () => $("analyze-button")?.click())
                );
            }
            if ($("analysis-status")) $("analysis-status").textContent = "ERROR";
        } finally {
            setLoading(false);
            analyzing = false;
            $("analyze-button").disabled = false;
            window.lucide?.createIcons?.();
        }
    });

    /* -----------------------------
       POPULAR ASSET CHIPS
       One-click swap of the researched asset — sets the input, mirrors the
       active state onto the chip row, and re-runs analysis immediately.
    ----------------------------- */
    function syncActiveAssetChip() {
        const current = ($("asset-input")?.value || "").trim().toUpperCase();
        document.querySelectorAll(".asset-chip").forEach((chip) => {
            chip.classList.toggle("active", chip.dataset.asset === current);
        });
    }

    document.querySelectorAll(".asset-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            if ($("asset-input")) $("asset-input").value = chip.dataset.asset;
            onSelectionChange();
        });
    });

    $("asset-input")?.addEventListener("input", syncActiveAssetChip);
    $("asset-input")?.addEventListener("change", () => onSelectionChange());
    $("asset-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
    $("market-type")?.addEventListener("change", () => onSelectionChange());
    $("timeframe")?.addEventListener("change", () => onSelectionChange());
    syncActiveAssetChip();

    /* -----------------------------
       REMEMBER LAST RESEARCH
       Prefills asset/market/timeframe from the last visit so a returning user
       doesn't have to re-type their usual pair. Doesn't auto-run analysis —
       that stays a deliberate click, since it costs an AI request.
    ----------------------------- */
    const LAST_RESEARCH_KEY = "cw_ai_last_research";
    try {
        const last = JSON.parse(localStorage.getItem(LAST_RESEARCH_KEY) || "null");
        if (last && typeof last === "object") {
            if (last.asset && $("asset-input")) $("asset-input").value = last.asset;
            if (last.market && $("market-type")) $("market-type").value = last.market;
            if (last.timeframe && $("timeframe")) $("timeframe").value = last.timeframe;
            syncActiveAssetChip();
        }
    } catch {
        /* corrupt/unavailable storage — just start from the page's defaults */
    }

    function rememberSelection() {
        try {
            localStorage.setItem(LAST_RESEARCH_KEY, JSON.stringify({
                asset: $("asset-input")?.value || "BTC",
                market: $("market-type")?.value || "spot",
                timeframe: $("timeframe")?.value || "1h",
            }));
        } catch {
            /* non-essential — analysis still runs fine without persistence */
        }
    }

    /* -----------------------------
       SHARE / COPY THE ANALYSIS
       Turns the last rendered read into a short plain-text summary, either
       copied to the clipboard or handed to X's share-intent URL. lastInsight
       is populated by renderInsight() below.
    ----------------------------- */
    let lastInsight = null;

    function buildShareText() {
        if (!lastInsight) return "";
        const { parsed, ctx } = lastInsight;
        const trend = parsed.trend ? parsed.trend[0].toUpperCase() + parsed.trend.slice(1) : "Neutral";
        const lines = [
            `${ctx.asset}/USDT — ${trend} (via CryptoBolt AI Research)`,
            parsed.summary ? String(parsed.summary).slice(0, 220) : "",
            "https://cryptobolt.io/ai",
        ].filter(Boolean);
        return lines.join("\n");
    }

    $("copy-analysis-btn")?.addEventListener("click", async () => {
        const text = buildShareText();
        const msg = $("analysis-share-msg");
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            if (msg) { msg.textContent = "Copied!"; setTimeout(() => { msg.textContent = ""; }, 3000); }
        } catch {
            if (msg) { msg.textContent = "Couldn't copy — select and copy manually."; setTimeout(() => { msg.textContent = ""; }, 4000); }
        }
    });

    $("share-analysis-btn")?.addEventListener("click", () => {
        const text = buildShareText();
        if (!text) return;
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(url, "_blank", "noopener,noreferrer");
    });

    /* -----------------------------
       Ensure loading is hidden on boot
    ----------------------------- */
    setLoading(false);
    $("analysis-result")?.classList.add("hidden");

    /* -----------------------------
       LIVE PANEL: price strip + how the timeframes line up. Refreshes on a new selection and
       every minute while the page is visible. Plain market data; uses no AI requests.
    ----------------------------- */
    let panelRun = 0;
    async function refreshPanel() {
        const run = ++panelRun;
        const box = $("ai-tf-panel");
        const [, facts] = await Promise.all([
            fetchMarket().catch((err) => { console.warn("[CryptoBolt AI] market load failed:", err); return null; }),
            marketApi()?.coinFacts(symbol().replace(/USDT$/, ""), isFutures()).catch(() => null) ?? null,
        ]);
        if (run !== panelRun || !box) return; // a newer selection has taken over
        if (marketData?.symbol !== symbol()) {
            // Never leave the previous coin's price on screen under a new coin's name.
            if ($("market-asset")) $("market-asset").textContent = symbol().replace(/USDT$/, "");
            ["market-price", "market-change", "market-high", "market-low", "market-volume"].forEach((id) => { if ($(id)) $(id).textContent = "—"; });
        }
        box.innerHTML = facts
            ? factsCardHtml([facts], { levels: true })
            : `<p class="ai-tf-empty">No live data for ${esc(symbol().replace(/USDT$/, ""))} on Binance ${isFutures() ? "futures" : "spot"}. Check the ticker or switch market.</p>`;
    }

    function onSelectionChange() {
        syncActiveAssetChip();
        rememberSelection();
        document.querySelectorAll("[data-ai-coin]").forEach((n) => { n.textContent = symbol().replace(/USDT$/, ""); });
        refreshPanel();
    }

    /* Links such as /ai?coin=ETH&q=Explain+the+trend fill the page in. The question is never sent
       automatically: a link must not be able to spend someone's AI requests. */
    (() => {
        const params = new URLSearchParams(location.search);
        const coin = (params.get("coin") || "").toUpperCase();
        if (/^[A-Z0-9]{1,15}$/.test(coin) && $("asset-input")) $("asset-input").value = coin;
        const q = (params.get("q") || "").slice(0, 500);
        if (q && $("chat-input")) { $("chat-input").value = q; growInput(); }
    })();

    /* Coming back to the page: put the numbers, sources and buttons back under saved answers.
       Practice-trade cards are left out on purpose, because the account may have changed since.
       Waits for ai-research.js, which loads after this file and draws the sources. */
    const restoreExtras = () => {
        const bubbles = [...document.querySelectorAll("#chat-messages .chat-message")];
        chatLog.forEach((m, i) => {
            const body = bubbles[i]?.querySelector(".message-body");
            if (m.role !== "assistant" || !body) return;
            try {
                if (m.extras) {
                    addFacts(body, m.extras.coins, m.at);
                    addSources(body, m.extras);
                }
            } catch (err) { console.warn("[CryptoBolt AI] couldn't restore saved numbers:", err); }
            if (i === chatLog.length - 1 && chatLog[i - 1]?.role === "user") {
                body.appendChild(messageTools(bubbles[i], chatLog[i - 1].content, m.content));
                renderFollowups(m.extras?.followups);
            }
        });
        try {
            const q = JSON.parse(localStorage.getItem(QUOTA_KEY) || "null");
            if (q?.resetAt > Date.now()) showQuota({ remaining: q.remaining, resetSeconds: (q.resetAt - Date.now()) / 1000 });
        } catch { /* nothing saved */ }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", restoreExtras, { once: true });
    else restoreExtras();

    onSelectionChange();
    setInterval(() => { if (!document.hidden) refreshPanel(); }, 60000);
})();