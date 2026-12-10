import { useEffect, useState } from "react";
import "./App.css";

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const AGENT_LABEL = { bull: "Bull Agent", bear: "Bear Agent", risk: "Risk Agent", judge: "Judge Agent", sanitizer: "Manipulation filter", system: "Data collection", "risk-manager": "Portfolio risk manager" };
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function App() {
  const [companies, setCompanies] = useState([]);
  const [demoItems, setDemoItems] = useState([]);
  const [ticker, setTicker] = useState("");
  const [sid, setSid] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [lang, setLang] = useState("en");
  const [item, setItem] = useState({ title: "", source: "", text: "" });
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([]);
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    api("/api/companies").then((c) => { setCompanies(c); setTicker(c[0]?.ticker || ""); }).catch((e) => setError(e.message));
    api("/api/demo-items").then(setDemoItems).catch(() => {});
  }, []);

  useEffect(() => {
    if (!sid || data?.status !== "running") return;
    const t = setInterval(() => api(`/api/research/${sid}`).then(setData).catch((e) => {
      if (/not found/i.test(e.message)) {
        setSid(null); setData(null);
        setError("Your research session expired because the server restarted. Please start a new analysis.");
      } else setError(e.message);
    }), 1000);
    return () => clearInterval(t);
  }, [sid, data?.status]);

  async function startResearch(e) {
    e.preventDefault();
    setError(""); setChat([]);
    try {
      const { id } = await api("/api/research", { method: "POST", body: JSON.stringify({ ticker }) });
      setSid(id);
      setData({ status: "running", activity: [], company: companies.find((c) => c.ticker === ticker) });
    } catch (err) { setError(err.message); }
  }

  async function submitItem(payload) {
    setError("");
    try {
      await api(`/api/research/${sid}/feed`, { method: "POST", body: JSON.stringify(payload) });
      setData((d) => ({ ...d, status: "running" }));
      setItem({ title: "", source: "", text: "" });
    } catch (err) { setError(err.message); }
  }

  async function sendChat(e) {
    e.preventDefault();
    if (!msg.trim() || chatBusy) return;
    const q = msg; setMsg(""); setChatBusy(true);
    setChat((c) => [...c, { role: "user", text: q }]);
    try {
      const r = await api(`/api/research/${sid}/chat`, { method: "POST", body: JSON.stringify({ message: q }) });
      setChat((c) => [...c, { role: "judge", text: r.answer }]);
    } catch (err) { setError(err.message); }
    setChatBusy(false);
  }

  const report = data?.report;
  const running = data?.status === "running";

  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <header className="top">
        <h1>SignalDesk</h1>
        <p>A multi-agent AI research desk that is right, sourced and hard to fool.</p>
      </header>
      <div className="banner" role="note">
        <strong>Education only, not investment advice.</strong> Paper trades only. No returns are promised. Investing involves risk, including loss of capital.
      </div>

      <main id="main">
        {error && <p className="error" role="alert">{error}</p>}

        <section aria-labelledby="pick">
          <h2 id="pick">1. Choose a company</h2>
          <form onSubmit={startResearch} className="row">
            <label htmlFor="company">Company</label>
            <select id="company" value={ticker} onChange={(e) => setTicker(e.target.value)}>
              {companies.map((c) => <option key={c.ticker} value={c.ticker}>{c.name} ({c.ticker})</option>)}
            </select>
            <button type="submit" disabled={running || !ticker}>Start AI analysis</button>
          </form>
        </section>

        {data && (
          <section aria-labelledby="prog">
            <h2 id="prog">2. Agent activity</h2>
            <p aria-live="polite" className="status">{running ? "Research in progress…" : data.status === "done" ? "Research complete." : data.status === "error" ? `Error: ${data.error}` : ""}</p>
            <ol className="activity">
              {data.activity.map((a, i) => (
                <li key={i}><span className={`dot ${a.status}`} aria-hidden="true" /><strong>{AGENT_LABEL[a.agent] || a.agent}</strong>: {a.msg}</li>
              ))}
            </ol>
          </section>
        )}

        {report && (
          <>
            <section aria-labelledby="fc">
              <h2 id="fc">3. Forecast for {report.company.name}</h2>
              <div className="card">
                <p className="big">
                  {Math.round(report.forecast.probability * 100)}% chance to <strong>{report.forecast.direction}</strong> the {report.forecast.benchmark} over {report.forecast.horizonDays} days
                </p>
                <meter min="0" max="100" value={Math.round(report.forecast.probability * 100)} aria-label="Forecast probability">{Math.round(report.forecast.probability * 100)}%</meter>
                <p className="muted">Mode: {report.judgeMode === "llm" ? "AI agents" : "fallback (AI model unavailable)"} · Live market data: {report.marketLive ? "yes" : "no"} · Generated {new Date(report.generatedAt).toLocaleTimeString()}</p>
                {report.whatChanged && <p className="changed"><strong>What changed:</strong> {report.whatChanged}</p>}
                <h3>Thesis</h3>
                <p>{report.thesis}</p>
              </div>

              <div className="card">
                <div className="row between">
                  <h3>In plain language</h3>
                  {report.plainSummaryHindi && (
                    <button type="button" className="ghost" onClick={() => setLang(lang === "en" ? "hi" : "en")} aria-pressed={lang === "hi"}>
                      {lang === "en" ? "हिंदी में पढ़ें" : "Read in English"}
                    </button>
                  )}
                </div>
                <p lang={lang === "hi" ? "hi" : "en"}>{lang === "hi" && report.plainSummaryHindi ? report.plainSummaryHindi : report.plainSummary}</p>
              </div>

              <div className="grid3">
                <List title="Key risks" items={report.keyRisks} />
                <List title="Uncertainties" items={report.uncertainties} />
                <List title="Where agents disagree" items={report.disagreements} />
              </div>
            </section>

            <section aria-labelledby="ev">
              <h2 id="ev">4. Evidence and citations</h2>
              <p className="muted">Every claim must quote a passage that really exists in its source. Unsupported claims are dropped before the Judge sees them ({report.unsupportedDropped} dropped).</p>
              <div className="scroll">
                <table>
                  <caption className="sr">Claims by agent with source and verification status</caption>
                  <thead><tr><th scope="col">Agent</th><th scope="col">Claim</th><th scope="col">Source</th><th scope="col">Passage</th><th scope="col">Status</th></tr></thead>
                  <tbody>
                    {report.evidence.map((c, i) => (
                      <tr key={i}>
                        <td>{c.agent}</td><td>{c.text}</td><td>{c.sourceId}</td><td><q>{c.passage}</q></td>
                        <td><span className={`badge ${c.status}`}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="mf">
              <h2 id="mf">5. Manipulation filter</h2>
              {data.rejected.length === 0 ? <p>No items rejected.</p> : (
                <ul className="rejected">
                  {data.rejected.map((r) => (
                    <li key={r.id}><strong>{r.title}</strong> ({r.source || "no source"}) was kept out of analysis. Flags: {r.flags.join(", ")}</li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="pf">
              <h2 id="pf">6. Paper portfolio and risk limits</h2>
              <p className="muted">{report.portfolio.note} Limits: max {report.portfolio.limitsConfig.maxPositionPct}% per stock, {report.portfolio.limitsConfig.maxSectorPct}% per sector, {report.portfolio.limitsConfig.maxDrawdownPct}% drawdown. Starting paper cash {inr(report.portfolio.startingCash)}.</p>
              <div className="scroll">
                <table>
                  <caption className="sr">Paper portfolio positions</caption>
                  <thead><tr><th scope="col">Symbol</th><th scope="col">Sector</th><th scope="col">Value</th></tr></thead>
                  <tbody>
                    {report.portfolio.positions.map((p) => (
                      <tr key={p.symbol}><td>{p.symbol}{p.proposed ? " (proposed)" : ""}</td><td>{p.sector}</td><td>{inr(p.value)}</td></tr>
                    ))}
                    <tr><td>Cash</td><td>-</td><td>{inr(report.portfolio.cash)}</td></tr>
                  </tbody>
                </table>
              </div>
              <p>{report.portfolio.violations.length === 0 ? "All position and sector limits respected." : `Limit violations: ${report.portfolio.violations.map((v) => `${v.type} ${v.symbol || v.sector} ${v.pct}%`).join(", ")}`}</p>
              <h3>Stress tests</h3>
              <ul>
                {report.portfolio.stress.map((s) => (
                  <li key={s.name}>{s.name}: {s.changePct}% — {s.breachesDrawdown ? "breaches drawdown limit" : "within drawdown limit"}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="jc">
              <h2 id="jc">7. Judge console: add a feed item and re-run</h2>
              <div className="row wrap">
                {demoItems.map((d) => (
                  <button key={d.label} type="button" className="ghost" disabled={running} onClick={() => submitItem(d)}>{d.label}</button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); submitItem(item); }} className="stack">
                <label htmlFor="it-title">Headline</label>
                <input id="it-title" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} />
                <label htmlFor="it-src">Source (publisher or document)</label>
                <input id="it-src" value={item.source} onChange={(e) => setItem({ ...item, source: e.target.value })} />
                <label htmlFor="it-text">Text</label>
                <textarea id="it-text" rows="3" value={item.text} onChange={(e) => setItem({ ...item, text: e.target.value })} required />
                <button type="submit" disabled={running || !item.text.trim()}>Add item and re-run analysis</button>
              </form>
              {data.versions.length > 1 && (
                <>
                  <h3>Research history</h3>
                  <ol>
                    {data.versions.map((v, i) => (
                      <li key={i}>{new Date(v.at).toLocaleTimeString()}: {v.trigger}: {v.forecast.direction} {Math.round(v.forecast.probability * 100)}%</li>
                    ))}
                  </ol>
                </>
              )}
            </section>

            <section aria-labelledby="ch">
              <h2 id="ch">8. Ask the Judge</h2>
              <div className="chat" aria-live="polite">
                {chat.map((m, i) => <p key={i} className={m.role}><strong>{m.role === "user" ? "You" : "Judge"}:</strong> {m.text}</p>)}
              </div>
              <form onSubmit={sendChat} className="row">
                <label htmlFor="q">Question</label>
                <input id="q" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} placeholder="Why is this risky?" />
                <button type="submit" disabled={chatBusy}>Ask</button>
              </form>
            </section>
          </>
        )}
      </main>

      <footer>
        <p>SignalDesk is for research and education only. Not investment advice. Paper trading only. Sample documents are synthetic demo data; market prices come from Yahoo Finance.</p>
      </footer>
    </>
  );
}

function List({ title, items }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {items?.length ? <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="muted">None reported.</p>}
    </div>
  );
}
