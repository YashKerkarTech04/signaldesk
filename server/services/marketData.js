// Live prices from Yahoo Finance's public chart endpoint (unofficial, no API key).
// Cached for 5 minutes so repeated re-runs don't get rate limited.
const cache = new Map();
const TTL_MS = 5 * 60 * 1000;
const n = (x, d = 2) => (typeof x === "number" && isFinite(x) ? x.toFixed(d) : "n/a");

const HOSTS = ["query1.finance.yahoo.com", "query2.finance.yahoo.com"];

async function fetchChartFrom(host, symbol) {
  const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?range=3mo&interval=1d`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`Yahoo HTTP ${res.status}`);
    const data = await res.json();
    const r = data?.chart?.result?.[0];
    if (!r) throw new Error("No chart data returned");
    return r;
  } finally {
    clearTimeout(timer);
  }
}

// Try both Yahoo hosts before giving up.
async function fetchChart(symbol) {
  let lastErr;
  for (const host of HOSTS) {
    try {
      return await fetchChartFrom(host, symbol);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

async function getMarketSnapshot(symbol) {
  if (process.env.SKIP_MARKET_DATA) return { live: false, error: "skipped", text: null };
  const hit = cache.get(symbol);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  try {
    const r = await fetchChart(symbol);
    const meta = r.meta || {};
    const closes = (r.indicators?.quote?.[0]?.close || []).filter((x) => typeof x === "number");
    const price = meta.regularMarketPrice ?? closes.at(-1);
    if (typeof price !== "number") throw new Error("No price in response");
    const dayChange = closes.length > 1 ? ((closes.at(-1) - closes.at(-2)) / closes.at(-2)) * 100 : null;
    const change3m = closes.length > 1 ? ((price - closes[0]) / closes[0]) * 100 : null;
    const asOf = new Date().toISOString();
    const text =
      `${symbol} last price ${n(price)} ${meta.currency || "INR"}; ` +
      (dayChange != null ? `latest daily change ${n(dayChange)}%; ` : "") +
      `52-week range ${n(meta.fiftyTwoWeekLow)} to ${n(meta.fiftyTwoWeekHigh)}; ` +
      (change3m != null ? `approx 3-month price change ${n(change3m, 1)}%; ` : "") +
      `retrieved ${asOf} from Yahoo Finance.`;
    const value = { live: true, text, asOf };
    cache.set(symbol, { at: Date.now(), value });
    return value;
  } catch (e) {
    console.warn("Market data unavailable for", symbol, "-", e.message);
    if (hit) return hit.value; // older snapshot; its text carries its own retrieval time
    return { live: false, error: e.message, text: null };
  }
}

module.exports = { getMarketSnapshot };
