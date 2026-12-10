import { useEffect, useState } from "react";
import "./App.css";

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const AG = {
  bull: { n: "Bull", c: "var(--bull)", d: "Builds the upside case" },
  bear: { n: "Bear", c: "var(--bear)", d: "Challenges it" },
  risk: { n: "Risk", c: "var(--risk)", d: "Hunts hidden risks" },
  judge: { n: "Judge", c: "var(--judge)", d: "Weighs verified evidence" },
};
const TABS = [["overview", "Overview"], ["evidence", "Evidence"], ["portfolio", "Portfolio"], ["quarantine", "Quarantine"], ["history", "History"]];
const CHIPS = ["What is the biggest risk?", "Why was anything rejected?", "What changed after the last item?", "Should I buy this stock?"];
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const pct = (x) => Math.round(x * 100);
const outProb = (f) => (f.direction === "outperform" ? f.probability : 1 - f.probability);

function speak(text, lang) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "hi" ? "hi-IN" : "en-IN";
  speechSynthesis.speak(u);
}

function Gauge({ f }) {
  const r = 52, c = 2 * Math.PI * r, up = f.direction === "outperform";
  return (
    <svg viewBox="0 0 130 130" className="gauge" role="img" aria-label={`${pct(f.probability)} percent chance to ${f.direction}`}>
      <circle cx="65" cy="65" r={r} className="track" />
      <circle cx="65" cy="65" r={r} className={up ? "arc up" : "arc down"} strokeDasharray={`${f.probability * c} ${c}`} transform="rotate(-90 65 65)" />
      <text x="65" y="63" textAnchor="middle" className="gv">{pct(f.probability)}%</text>
      <text x="65" y="83" textAnchor="middle" className="gl">{f.direction}</text>
    </svg>
  );
}

function AgentCard({ name, activity, report, open, onToggle }) {
  const last = [...activity].reverse().find((a) => a.agent === name);
  const status = last?.status || "idle";
  const ag = report?.agents.find((a) => a.name === name);
  const ok = ag ? ag.claims.filter((c) => c.status === "verified").length : null;
  return (
    <div className={`agent ${status}`} style={{ "--ac": AG[name].c }}>
      <button type="button" className="agent-head" onClick={onToggle} aria-expanded={open} disabled={!ag}>
        <span className="pulse" aria-hidden="true" />
        <strong>{AG[name].n} Agent</strong>
        <span className="muted">{AG[name].d}</span>
        <span className="st">{status === "running" ? "working…" : status === "done" ? (ok != null ? `${ok}/${ag.claims.length} verified` : "done") : "waiting"}</span>
      </button>
      {open && ag && (
        <div className="agent-body">
          {ag.summary && <p>{ag.summary}</p>}
          <ul>{ag.claims.map((c, i) => <li key={i}>{c.text} <span className="muted">[{c.sourceId}]</span></li>)}</ul>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [companies, setCompanies] = useState([]);
  const [demoItems, setDemoItems] = useState([]);
  const [ticker, setTicker] = useState("");
  const [sid, setSid] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");
  const [lang, setLang] = useState("en");
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState("all");
  const [item, setItem] = useState({ title: "", source: "", text: "" });
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/companies").then((c) => { setCompanies(c); setTicker(c[0]?.ticker || ""); }).catch((e) => setError(e.message));
    api("/api/demo-items").then(setDemoItems).catch(() => {});
  }, []);

  useEffect(() => {
    if (!sid || data?.status !== "running") return;
    const t = setInterval(() => api(`/api/research/${sid}`).then(setData).catch((e) => {
      if (/not found/i.test(e.message)) { setSid(null); setData(null); setError("Your session expired because the server restarted. Please start a new analysis."); }
      else setError(e.message);
    }), 1000);
    return () => clearInterval(t);
  }, [sid, data?.status]);

  async function start(e) {
    e.preventDefault(); setError(""); setChat([]); setTab("overview");
    try {
      const { id } = await api("/api/research", { method: "POST", body: JSON.stringify({ ticker }) });
      setSid(id); setData({ status: "running", activity: [], versions: [], rejected: [] });
    } catch (err) { setError(err.message); }
  }
  async function addItem(payload) {
    setError("");
    try {
      await api(`/api/research/${sid}/feed`, { method: "POST", body: JSON.stringify(payload) });
      setData((d) => ({ ...d, status: "running" })); setItem({ title: "", source: "", text: "" });
    } catch (err) { setError(err.message); }
  }
  async function ask(q) {
    if (!q.trim() || busy || !sid) return;
    setMsg(""); setBusy(true); setChat((c) => [...c, { role: "user", text: q }]);
    try {
      const r = await api(`/api/research/${sid}/chat`, { method: "POST", body: JSON.stringify({ message: q }) });
      setChat((c) => [...c, { role: "judge", text: r.answer }]);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  const report = data?.report, running = data?.status === "running", activity = data?.activity || [];
  const versions = data?.versions || [], rejected = data?.rejected || [];
  const delta = versions.length > 1 ? pct(outProb(versions.at(-1).forecast)) - pct(outProb(versions.at(-2).forecast)) : null;
  const summary = report ? (lang === "hi" && report.plainSummaryHindi ? report.plainSummaryHindi : report.plainSummary) : "";
  const evidence = report ? report.evidence.filter((c) => filter === "all" || c.agent === filter) : [];

  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <header className="bar">
        <div><h1>Signal<span>Desk</span></h1><p className="muted">Right. Sourced. Hard to fool.</p></div>
        <form onSubmit={start} className="pick">
          <label htmlFor="company" className="sr">Company</label>
          <select id="company" value={ticker} onChange={(e) => setTicker(e.target.value)}>
            {companies.map((c) => <option key={c.ticker} value={c.ticker}>{c.name}</option>)}
          </select>
          <button type="submit" disabled={running || !ticker}>{running ? "Analysing…" : "Start AI analysis"}</button>
        </form>
      </header>
      <div className="banner" role="note"><strong>Education only, not investment advice.</strong> Paper trades only. No returns promised. Investing involves risk, including loss of capital.</div>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="layout">
        <main id="main">
          {!data && <div className="card hero"><h2>Pick a company and start the analysis</h2><p className="muted">Four AI agents will debate it, cite every claim, filter out manipulation, and commit to a forecast.</p></div>}
          {data && (
            <>
              <div role="tablist" aria-label="Report sections" className="tabs">
                {TABS.map(([k, l]) => (
                  <button key={k} role="tab" type="button" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
                    {l}{k === "quarantine" && rejected.length > 0 && <span className="count">{rejected.length}</span>}
                  </button>
                ))}
              </div>
              <div role="tabpanel" aria-live="polite">
                {tab === "overview" && (
                  <>
                    <section className="agents" aria-label="Agent activity">
                      {["bull", "bear", "risk", "judge"].map((n) => (
                        <AgentCard key={n} name={n} activity={activity} report={report} open={open === n} onToggle={() => setOpen(open === n ? null : n)} />
                      ))}
                    </section>
                    {!report && <p className="muted" aria-live="polite">{running ? (activity.at(-1)?.msg || "Starting…") : data.error}</p>}
                    {report && (
                      <>
                        <div className="card fc">
                          <Gauge f={report.forecast} />
                          <div>
                            <h2>{report.company.name}</h2>
                            <p className="big">{pct(report.forecast.probability)}% chance to <strong>{report.forecast.direction}</strong> the {report.forecast.benchmark} in {report.forecast.horizonDays} days</p>
                            {delta !== null && <p className={`delta ${delta > 0 ? "up" : delta < 0 ? "down" : ""}`}>{delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} {Math.abs(delta)} pt {delta >= 0 ? "more" : "less"} likely to outperform since the previous run</p>}
                            <p className="muted">{report.judgeMode === "llm" ? "AI agents" : "Fallback mode"} · Live data: {report.marketLive ? "yes" : "no"} · {new Date(report.generatedAt).toLocaleTimeString()}</p>
                          </div>
                        </div>
                        {report.whatChanged && <p className="changed"><strong>What changed:</strong> {report.whatChanged}</p>}
                        <div className="card">
                          <div className="row between"><h3>In plain language</h3>
                            <span className="row">
                              {report.plainSummaryHindi && <button type="button" className="ghost" onClick={() => setLang(lang === "en" ? "hi" : "en")}>{lang === "en" ? "हिंदी" : "English"}</button>}
                              <button type="button" className="ghost" onClick={() => speak(summary, lang)}>🔊 Listen</button>
                            </span>
                          </div>
                          <p lang={lang === "hi" ? "hi" : "en"}>{summary}</p>
                          <h3>Thesis</h3><p>{report.thesis}</p>
                        </div>
                        <div className="grid3">
                          {[["Key risks", report.keyRisks], ["Uncertainties", report.uncertainties], ["Where agents disagree", report.disagreements]].map(([t, l]) => (
                            <div className="card" key={t}><h3>{t}</h3>{l?.length ? <ul>{l.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="muted">None reported.</p>}</div>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                )}
                {tab === "evidence" && report && (
                  <>
                    <p className="muted">Each claim must quote a passage that exists in its source. {report.unsupportedDropped} unsupported claims were dropped before the Judge saw them.</p>
                    <div className="row wrap">{["all", "bull", "bear", "risk"].map((f) => <button key={f} type="button" className={`ghost ${filter === f ? "sel" : ""}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f === "all" ? "All agents" : AG[f].n}</button>)}</div>
                    {evidence.map((c, i) => (
                      <article className="claim" key={i} style={{ "--ac": AG[c.agent].c }}>
                        <p><strong>{AG[c.agent].n}:</strong> {c.text} <span className={`badge ${c.status}`}>{c.status}</span></p>
                        <blockquote>“{c.passage}” <cite>source {c.sourceId}</cite></blockquote>
                      </article>
                    ))}
                  </>
                )}
                {tab === "portfolio" && report && (
                  <>
                    <p className="muted">{report.portfolio.note} Limits: {report.portfolio.limitsConfig.maxPositionPct}% per stock, {report.portfolio.limitsConfig.maxSectorPct}% per sector, {report.portfolio.limitsConfig.maxDrawdownPct}% drawdown. Paper cash {inr(report.portfolio.startingCash)}.</p>
                    <div className="scroll"><table>
                      <caption className="sr">Paper portfolio positions</caption>
                      <thead><tr><th scope="col">Symbol</th><th scope="col">Sector</th><th scope="col">Value</th></tr></thead>
                      <tbody>
                        {report.portfolio.positions.map((p) => <tr key={p.symbol} className={p.proposed ? "prop" : ""}><td>{p.symbol}{p.proposed ? " (proposed)" : ""}</td><td>{p.sector}</td><td>{inr(p.value)}</td></tr>)}
                        <tr><td>Cash</td><td>-</td><td>{inr(report.portfolio.cash)}</td></tr>
                      </tbody></table></div>
                    <p>{report.portfolio.violations.length ? `Violations: ${report.portfolio.violations.map((v) => `${v.type} ${v.symbol || v.sector} ${v.pct}%`).join(", ")}` : "All position and sector limits respected."}</p>
                    <h3>Stress tests</h3>
                    <div className="grid3">{report.portfolio.stress.map((s) => <div className="card" key={s.name}><strong>{s.name}</strong><p className={`big ${s.changePct < 0 ? "down" : "up"}`}>{s.changePct}%</p><p className="muted">{s.breachesDrawdown ? "Breaches drawdown limit" : "Within drawdown limit"}</p></div>)}</div>
                  </>
                )}
                {tab === "quarantine" && (
                  rejected.length === 0 ? <p className="muted">Nothing quarantined yet. Try the fake rumour or poisoned document in the feed panel.</p> :
                  rejected.map((r) => (
                    <article className="quar" key={r.id}>
                      <h3>🛡 {r.title}</h3>
                      <p className="muted">Source: {r.source || "none"} · kept out of all agents</p>
                      <p>{r.flags.map((f) => <span className="flag" key={f}>{f.replace(/_/g, " ")}</span>)}</p>
                    </article>
                  ))
                )}
                {tab === "history" && (
                  versions.length === 0 ? <p className="muted">No runs yet.</p> :
                  <ol className="timeline">{versions.map((v, i) => <li key={i}><strong>{new Date(v.at).toLocaleTimeString()}</strong> · {v.trigger}<br />{v.forecast.direction} {pct(v.forecast.probability)}%</li>)}</ol>
                )}
              </div>
            </>
          )}
        </main>

        <aside className="side" aria-label="Judge tools">
          <section className="card">
            <h2>Ask the Judge</h2>
            <div className="chat" aria-live="polite">{chat.map((m, i) => <p key={i} className={m.role}><strong>{m.role === "user" ? "You" : "Judge"}:</strong> {m.text}</p>)}{busy && <p className="muted">Judge is thinking…</p>}</div>
            <div className="row wrap">{CHIPS.map((q) => <button key={q} type="button" className="chip" disabled={!report || busy} onClick={() => ask(q)}>{q}</button>)}</div>
            <form onSubmit={(e) => { e.preventDefault(); ask(msg); }} className="row">
              <label htmlFor="q" className="sr">Question for the Judge</label>
              <input id="q" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} placeholder="Ask anything…" disabled={!report} />
              <button type="submit" disabled={!report || busy}>Ask</button>
            </form>
          </section>
          <section className="card">
            <h2>Add to feed and re-run</h2>
            <div className="row wrap">{demoItems.map((d) => <button key={d.label} type="button" className="chip" disabled={!report || running} onClick={() => addItem(d)}>{d.label}</button>)}</div>
            <details>
              <summary>Add your own item</summary>
              <form onSubmit={(e) => { e.preventDefault(); addItem(item); }} className="stack">
                <label htmlFor="it-title">Headline</label><input id="it-title" value={item.title} onChange={(e) => setItem({ ...item, title: e.target.value })} />
                <label htmlFor="it-src">Source</label><input id="it-src" value={item.source} onChange={(e) => setItem({ ...item, source: e.target.value })} />
                <label htmlFor="it-text">Text</label><textarea id="it-text" rows="3" value={item.text} onChange={(e) => setItem({ ...item, text: e.target.value })} required />
                <button type="submit" disabled={!report || running || !item.text.trim()}>Add item and re-run</button>
              </form>
            </details>
          </section>
        </aside>
      </div>
      <footer><p>Research and education only. Not investment advice. Paper trading only. Sample documents are synthetic demo data; prices come from Yahoo Finance.</p></footer>
    </>
  );
}
