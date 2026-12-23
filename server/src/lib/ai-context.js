// ---------------------------------------------------------------------------
// Pure helpers around what goes INTO the AI model and what comes OUT of it.
// No network, no Express: everything here is unit-tested in test/ai-context.test.js.
//
//   In:  sanitizeCoins(), sanitizePageContext()  the browser sends numbers, never prompt text
//   Out: createStreamCleaner()                   safe text for a live-typed answer
//        extractFollowups()                      the model's suggested next questions
//        checkNumbers()                          are the dollar figures in the answer real?
//        polishInsight()                         repairs a structured read that breaks the rules
// ---------------------------------------------------------------------------

import { softenOverconfidentLanguage, softenList } from './ai-prompts.js';

const SYMBOL_RE = /^[A-Z0-9]{1,15}$/;
const TF_RE = /^\d{1,2}[mhdw]$/;
const MAX_COINS = 6;

export const ANSWER_STYLES = ['simple', 'standard', 'detailed'];

const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const numOrNull = (v) => (finite(v) ? v : null);
const oneOf = (v, list) => (list.includes(v) ? v : null);

export function answerStyle(raw) {
  return ANSWER_STYLES.includes(raw) ? raw : 'standard';
}

// ---------- input ----------------------------------------------------------

function sanitizeLevels(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((l) => l && finite(l.price) && l.price > 0)
    .slice(0, 3)
    .map((l) => ({ price: l.price, touches: finite(l.touches) ? Math.min(99, Math.max(1, Math.round(l.touches))) : 1 }));
}

/** One coin's measured facts from js/ai-market.js. Unknown keys and free text are dropped. */
export function sanitizeCoin(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const symbol = String(raw.symbol ?? '').toUpperCase();
  if (!SYMBOL_RE.test(symbol) || !finite(raw.price) || raw.price <= 0) return null;

  const timeframes = (Array.isArray(raw.timeframes) ? raw.timeframes : [])
    .filter((t) => t && TF_RE.test(String(t.tf)))
    .slice(0, 5)
    .map((t) => ({
      tf: String(t.tf),
      trend: oneOf(t.trend, ['up', 'down', 'sideways']),
      changePct: numOrNull(t.changePct),
      rsi14: numOrNull(t.rsi14),
      ema20: numOrNull(t.ema20),
      ema50: numOrNull(t.ema50),
      macd: oneOf(t.macd, ['rising', 'falling']),
      atrPct: numOrNull(t.atrPct),
      volumeVsAvg: numOrNull(t.volumeVsAvg),
    }));

  return {
    symbol,
    market: raw.market === 'futures' ? 'futures' : 'spot',
    price: raw.price,
    change24hPct: numOrNull(raw.change24hPct),
    high24h: numOrNull(raw.high24h),
    low24h: numOrNull(raw.low24h),
    volume24hUSDT: numOrNull(raw.volume24hUSDT),
    fundingRatePct: numOrNull(raw.fundingRatePct),
    timeframes,
    support: sanitizeLevels(raw.support),
    resistance: sanitizeLevels(raw.resistance),
  };
}

export function sanitizeCoins(raw) {
  const out = [];
  for (const item of Array.isArray(raw) ? raw.slice(0, MAX_COINS) : []) {
    const coin = sanitizeCoin(item);
    if (coin && !out.some((c) => c.symbol === coin.symbol)) out.push(coin);
  }
  return out;
}

// The usual textbook zones, worked out here so the model never labels an RSI of 57 "overbought".
export function rsiZone(v) {
  if (!finite(v)) return null;
  if (v >= 70) return 'overbought';
  if (v <= 30) return 'oversold';
  return v > 55 ? 'neutral, leaning strong' : v < 45 ? 'neutral, leaning weak' : 'neutral';
}

/**
 * Which timeframes agree, grouped by code. Left to group them itself, the model filed a sideways
 * chart under "up-trends" and named a MACD that was already rising as something still to wait for.
 */
export function groupFacts(coin) {
  const pick = (key, value) => coin.timeframes.filter((t) => t[key] === value).map((t) => t.tf).join(', ') || 'none';
  // Distances are worked out here too: the model called a level 4% away "nearer" than one 1% away.
  const away = (l) => `${(Math.abs(l.price / coin.price - 1) * 100).toFixed(1)}% ${l.price < coin.price ? 'below' : 'above'} price`;
  const inOrder = (levels) => levels.map((l) => `$${l.price} (${away(l)})`).join(', then ') || 'none measured';
  return {
    trendUp: pick('trend', 'up'),
    trendSideways: pick('trend', 'sideways'),
    trendDown: pick('trend', 'down'),
    macdHistogramRising: pick('macd', 'rising'),
    macdHistogramFalling: pick('macd', 'falling'),
    supportsBelowPriceInOrder: inOrder(coin.support),
    resistancesAbovePriceInOrder: inOrder(coin.resistance),
  };
}

/** The same facts under names a language model cannot misread. */
export function describeCoin(coin) {
  return {
    ...coin,
    summary: groupFacts(coin),
    timeframes: coin.timeframes.map(({ changePct, macd, ...t }) => ({
      ...t,
      changeOver20CandlesPct: changePct,
      macdHistogram: macd,
      rsiZone: rsiZone(t.rsi14),
    })),
  };
}

/** The older single-coin page snapshot: keep plain numbers, short words and number lists only. */
export function sanitizePageContext(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, v] of Object.entries(raw).slice(0, 40)) {
    if (!/^[A-Za-z0-9_]{1,40}$/.test(key)) continue;
    if (v === null || finite(v) || typeof v === 'boolean') out[key] = v;
    else if (typeof v === 'string' && /^[\w .:%/+-]{1,40}$/.test(v)) out[key] = v;
    else if (Array.isArray(v) && v.length <= 60 && v.every(finite)) out[key] = v;
  }
  return out;
}

// ---------- output: text ----------------------------------------------------

/** gpt-oss marks browsed passages as 【4†L10-L12】. They mean nothing to a reader. */
export function stripCitationMarks(text) {
  return String(text ?? '').replace(/[ \t]*【[^】\n]{0,80}】/g, '');
}

export function cleanAnswerText(text) {
  return softenOverconfidentLanguage(stripCitationMarks(text));
}

const NEXT_BLOCK_RE = /<cw-next>([\s\S]*?)<\/cw-next>/i;

/** Pulls the <cw-next>["…"]</cw-next> block out of an answer. */
export function extractFollowups(raw) {
  const text = String(raw ?? '');
  const m = text.match(NEXT_BLOCK_RE);
  const rest = text.replace(/<cw-next>[\s\S]*?<\/cw-next>/gi, '').replace(/<cw-next>[^<]*$/i, '').trim();
  let list = [];
  try {
    const parsed = JSON.parse((m?.[1] || '[]').trim());
    if (Array.isArray(parsed)) list = parsed;
  } catch { /* no usable suggestions: the page has its own */ }
  const followups = [];
  for (const q of list) {
    if (typeof q !== 'string') continue;
    const s = q.replace(/[<>\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
    if (s.length < 4 || s.length > 90 || followups.includes(s)) continue;
    followups.push(s);
    if (followups.length === 3) break;
  }
  return { text: rest, followups };
}

// Anything from here on is machine-readable (action proposals, follow-ups), never prose.
const HIDDEN_START_RE = /<cw-|```|\[\s*\{\s*"/;

/**
 * Turns raw model tokens into text that is safe to show while it is still being written.
 * Text is released a sentence or line at a time, so citation marks, over-confident wording and
 * hidden blocks are dealt with before anyone sees them. The full, final answer always follows
 * and replaces this preview.
 */
export function createStreamCleaner() {
  let pending = '';
  let closed = false;

  const release = (text) => cleanAnswerText(text);

  return {
    push(delta) {
      if (closed || typeof delta !== 'string') return '';
      pending += delta;

      const hidden = pending.search(HIDDEN_START_RE);
      if (hidden !== -1) {
        const out = pending.slice(0, hidden);
        pending = '';
        closed = true;
        return release(out);
      }

      // Last line break or sentence end that is followed by whitespace.
      let cut = -1;
      const re = /\n|[.!?:;,](?=\s)/g;
      let m;
      while ((m = re.exec(pending)) !== null) cut = m.index + 1;
      if (cut <= 0) return '';

      // Never release a chunk that could still turn into a hidden block or citation mark.
      const chunk = pending.slice(0, cut);
      const tail = Math.max(chunk.lastIndexOf('【'), -1);
      if (tail !== -1 && !chunk.slice(tail).includes('】')) return '';
      if (/[[<`]\s*$/.test(chunk)) return '';

      pending = pending.slice(cut);
      return release(chunk);
    },
    flush() {
      const out = closed ? '' : pending;
      pending = '';
      closed = true;
      return /[<`[]\s*$/.test(out) ? '' : release(out);
    },
  };
}

// ---------- output: number check ---------------------------------------------

const SCALE = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
const MONEY_RE = /\$\s?(\d[\d,]*(?:\.\d+)?)(?:\s?(k|m|b|t|bn|million|billion|trillion)\b)?/gi;

function collectNumbers(value, out, depth = 0) {
  if (depth > 7 || out.size > 4000) return;
  if (finite(value)) out.add(Math.abs(value));
  else if (typeof value === 'string') {
    for (const m of value.slice(0, 2000).matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
      const n = Number(m[0].replace(/,/g, ''));
      if (Number.isFinite(n)) out.add(n);
    }
  } else if (Array.isArray(value)) value.forEach((v) => collectNumbers(v, out, depth + 1));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectNumbers(v, out, depth + 1));
}

/**
 * Compares every dollar figure in an answer with the numbers the model was given.
 * A figure counts as matched when it equals a supplied number at the precision it was written
 * in, or is within 0.3% of one. "Unmatched" does not mean wrong: it may be a round level, a
 * figure from a web page or a worked example. It means our data does not back it up.
 */
export function checkNumbers(answer, ...inputs) {
  const known = new Set();
  inputs.forEach((i) => collectNumbers(i, known));
  const seen = new Set();
  const unmatched = [];
  let matched = 0;

  for (const m of String(answer ?? '').matchAll(MONEY_RE)) {
    const label = m[0].replace(/\s+/g, '');
    if (seen.has(label)) continue;
    seen.add(label);
    const scale = SCALE[(m[2] || '')[0]?.toLowerCase()] || 1;
    const digits = m[1].replace(/,/g, '');
    const value = Number(digits) * scale;
    if (!Number.isFinite(value) || value === 0) continue;
    const decimals = (digits.split('.')[1] || '').length;
    const halfStep = 0.5 * 10 ** -decimals * scale;
    let ok = false;
    for (const k of known) {
      const gap = Math.abs(k - value);
      if (gap <= value * 0.003 || (gap <= halfStep && gap <= value * 0.02)) { ok = true; break; }
    }
    if (ok) matched += 1;
    else unmatched.push(label);
  }
  return { checked: matched + unmatched.length, matched, unmatched: unmatched.slice(0, 6) };
}

// ---------- output: structured read --------------------------------------------

const TEXT_FIELDS = ['summary', 'outlook', 'keyRisk', 'fundingContext', 'newsContext', 'catalystWatch', 'positionNote'];

function cleanCase(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const pick = (v) => (typeof v === 'string' && v.trim() ? cleanAnswerText(v.trim()).slice(0, 320) : null);
  const out = { trigger: pick(raw.trigger), meaning: pick(raw.meaning), cancels: pick(raw.cancels) };
  return out.trigger ? out : null;
}

/** "up"/"down"/"mixed" across the measured timeframes, or null with fewer than two. */
export function timeframeAgreement(coin) {
  const trends = (coin?.timeframes || []).map((t) => t.trend).filter(Boolean);
  if (trends.length < 2) return null;
  if (trends.every((t) => t === 'up')) return 'up';
  if (trends.every((t) => t === 'down')) return 'down';
  return trends.includes('up') && trends.includes('down') ? 'mixed' : 'partial';
}

/**
 * Cleans a parsed insight in place and repairs values that contradict the measured data:
 * a "support" above the price, a level miles away, or high confidence while the timeframes
 * disagree. Returns the list of repairs so the page can be open about them.
 */
export function polishInsight(parsed, ctx, coin) {
  const repairs = [];

  for (const f of TEXT_FIELDS) {
    if (parsed[f] === undefined || parsed[f] === null) continue;
    const s = typeof parsed[f] === 'string' ? parsed[f].trim() : '';
    parsed[f] = s && s.toLowerCase() !== 'null' ? cleanAnswerText(s) : null;
  }
  parsed.reasoningSteps = softenList(
    (Array.isArray(parsed.reasoningSteps) ? parsed.reasoningSteps : [])
      .filter((s) => typeof s === 'string' && s.trim())
      .slice(0, 6)
      .map(stripCitationMarks)
  );
  parsed.bullCase = cleanCase(parsed.bullCase);
  parsed.bearCase = cleanCase(parsed.bearCase);

  const trend = String(parsed.trend || '').toLowerCase();
  parsed.trend = /bull/.test(trend) ? 'bullish' : /bear/.test(trend) ? 'bearish' : 'neutral';
  parsed.momentum = oneOf(String(parsed.momentum || '').toLowerCase(), ['strong', 'moderate', 'weak']);
  parsed.confidence = oneOf(String(parsed.confidence || '').toLowerCase(), ['low', 'medium', 'high']);

  const price = ctx.price;
  const level = (v, side) => finite(v) && v > 0 && (side === 'support' ? v < price && v > price * 0.5 : v > price && v < price * 1.5);
  const measured = {
    support: coin?.support?.[0]?.price ?? ctx.recentSwingLow,
    resistance: coin?.resistance?.[0]?.price ?? ctx.recentSwingHigh,
  };
  for (const side of ['support', 'resistance']) {
    const v = typeof parsed[side] === 'string' ? Number(parsed[side].replace(/[$,]/g, '')) : parsed[side];
    if (level(v, side)) parsed[side] = v;
    else {
      parsed[side] = level(measured[side], side) ? measured[side] : null;
      repairs.push(`${side} replaced with the measured level`);
    }
  }

  if (parsed.confidence === 'high' && timeframeAgreement(coin) === 'mixed') {
    parsed.confidence = 'medium';
    repairs.push('confidence lowered because the timeframes disagree');
  }

  if (finite(parsed.stopATRMultiple)) parsed.stopATRMultiple = Math.min(3, Math.max(1, parsed.stopATRMultiple));
  return repairs;
}