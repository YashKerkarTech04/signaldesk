# SignalDesk

**An AI research desk for retail investors that is right, sourced and hard to fool.**

Built for the **Prompt Waves Hackathon** (jsmyn.labs, 9-10 Dec 2026), problem statement: *Signal in the noise*.

> **Disclaimer:** SignalDesk is for research and education only. It is **not investment advice**. All trades are **paper trades**; no real money or brokerage connections are used. Markets involve risk and no returns are promised or implied.

## The Problem

Retail investors in India decide from tips, social media hype and headlines. Most AI "research" hallucinates numbers, gives no sources, makes vague calls with no testable probabilities, and is easy to steer with planted rumours or hidden instructions.

## Our Solution

SignalDesk is a multi-agent research desk. Specialist agents analyse a company independently, a Judge agent weighs the evidence and forms a thesis, and the system commits to a probability-based forecast with every claim tied to a source. Untrusted content is filtered before it reaches any agent. The result is explained in plain language for a first-time investor.

## Agents

| Agent | Role |
|-------|------|
| Bull | Builds the evidence-backed case for upside and growth |
| Bear | Challenges the bull case; finds weaknesses and downside scenarios |
| Risk | Independently assesses financial, operational, regulatory and market risks |
| Judge | Evaluates all arguments and evidence, forms the thesis, writes the report, answers follow-ups |

Only the Judge talks to the user. The other agents run through the backend orchestrator.

## How It Maps to the Handbook Requirements

| # | Requirement | Our approach |
|---|-------------|--------------|
| 1 | Researches | Pulls prices, filings and news; extracts key facts |
| 2 | Debates | Bull, Bear and Risk argue; Judge forms the thesis |
| 3 | Commits to a forecast | Direction plus probability over a stated horizon |
| 4 | Cites everything | Each claim links to a source document and passage; unsourced claims are flagged |
| 5 | Rejects manipulation | Rumour/hype/unverified-news screening; external text treated as data, never instructions |
| 6 | Manages risk | Paper portfolio with position, sector and drawdown limits, plus a stress test |
| 7 | Explains simply | Plain-language summary for first-time investors |
| 8 | Guardrails | Education only, risk disclosures, paper trades only |

Judges can add an item to the feed and re-run the analysis live. Scenario re-evaluation (Market Shock) is supported through the Judge chat.

## Architecture

- **Frontend:** Next.js (React, TypeScript, Tailwind), built as a static export that the Express server serves
- **Backend:** Node.js + Express, Server-Sent Events for live agent progress
- **Storage:** in-memory research sessions (no database needed for the demo)
- **LLM layer:** common model adapter so providers can be swapped
- **Flow:** select company -> collect data -> sanitise inputs -> agents analyse -> debate -> Judge verifies evidence -> forecast + report -> follow-up chat

## Project Structure

```
signaldesk/
├── web/               # Next.js frontend (static export in web/out)
├── server/
│   ├── agents/        # bull, bear, risk, judge
│   ├── routes/        # API routes
│   ├── services/      # llm adapter, market data, sanitizer, citations, portfolio
│   ├── data/          # sample filings and news feed
│   └── models/        # MongoDB models
└── docs/
```

## Data Sources

- Yahoo Finance public chart endpoint (unofficial, no API key; NSE tickers end in `.NS`) for live prices, 52-week range and 3-month trend, cached for 5 minutes. Used for education/demo purposes only.
- Synthetic sample documents in `server/data/feed.json` (clearly labelled) for citation and manipulation-testing demos; judges can add their own items live

Each report lists the sources and timestamps it used. Data providers' terms of use are followed.

## Models Used

- Google Gemini free tier (`gemini-3.5-flash-lite` for Bull/Bear/Risk, `gemini-3.5-flash` for the Judge) with automatic failover to Groq (free tier, OpenAI-compatible API) and then to a backup Gemini model, behind one provider adapter (`server/services/llm.js`). If every provider fails, a rule-based fallback keeps the app working and says so on screen.

## AI Tools Disclosure

AI assistants (Claude and ChatGPT) were used for project planning and for help writing code, tests and documentation during the hackathon.

## Status

Working end to end (research -> debate -> verified evidence -> forecast -> paper portfolio -> plain-language report -> Judge chat).

- Bull, Bear and Risk agents run in parallel; a Judge agent weighs only **verified** claims
- Every claim must quote a passage that exists in its source; unsupported claims are dropped
- Manipulation filter keeps rumours, unverified social-media sources, prompt-injection text and serious allegations (fraud, probes, defaults) from non-official sources out of the agents' context. It is a heuristic filter, not a full fact-checker.
- Forecast: direction + probability over 28 days vs the Nifty 50
- Paper portfolio with position, sector and drawdown limits and stress tests
- Judge console: add a feed item and re-run the analysis live; history of versions is kept
- Hindi plain-language summary (bonus), accessible UI (semantic HTML, labels, keyboard and screen-reader friendly)
- Unit and pipeline tests: `cd server && npm test`

**Fallback mode:** if the AI model is unavailable (quota or network), agents fall back to a simple rule-based analysis and the UI says so.

**Data note:** company documents in `server/data/feed.json` are **synthetic sample documents** made for this demo and are labelled as such. They are not real filings. Live prices come from Yahoo Finance.

## Setup

```bash
# 1. backend
cd server
npm install
cp ../.env.example .env      # then add your GEMINI_API_KEY
npm test

# 2. frontend
cd ../web
npm install
npm run build                # creates web/out, which the server serves

# 3. run everything on http://localhost:5000
cd ../server
npm start
```

For frontend development, run `npm run dev` in `web/` (proxies /api to port 5000, open http://localhost:3000).

## Team

Yash Kerkar