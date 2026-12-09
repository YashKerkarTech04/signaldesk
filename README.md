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

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express, Server-Sent Events for live agent progress
- **Database:** MongoDB
- **LLM layer:** common model adapter so providers can be swapped
- **Flow:** select company -> collect data -> sanitise inputs -> agents analyse -> debate -> Judge verifies evidence -> forecast + report -> follow-up chat

## Project Structure

```
signaldesk/
├── client/            # React frontend
├── server/
│   ├── agents/        # bull, bear, risk, judge
│   ├── routes/        # API routes
│   ├── services/      # llm adapter, market data, sanitizer, citations, portfolio
│   ├── data/          # sample filings and news feed
│   └── models/        # MongoDB models
└── docs/
```

## Data Sources

- Yahoo Finance via the `yahoo-finance2` npm package (NSE tickers end in `.NS`), for prices and market data
- Sample filings and news items stored in `server/data/` for citation and manipulation-testing demos

Each report lists the sources and timestamps it used. Data providers' terms of use are followed.

## Models Used

- Google Gemini (via a provider adapter), powering all four agents with different system prompts

## AI Tools Disclosure

AI assistants (Claude and ChatGPT) were used for project planning and for help writing code and documentation during the hackathon.

## Status

Work in progress during the hackathon.

Implemented so far (with unit tests, `cd server && npm test`):
- Manipulation screening: prompt-injection, rumour and unsourced-item detection (`services/sanitizer.js`)
- Citation verification: a claim is verified only if its quoted passage exists in the cited source (`services/citations.js`)
- Paper-portfolio risk limits and stress test (`services/portfolio.js`)
- Forecast validation: direction + probability + horizon (`services/forecast.js`)
- Express API exposing these endpoints, each carrying the risk disclaimer

In progress: LLM agents (Bull, Bear, Risk, Judge), market data integration, React UI.

## Setup

```bash
# backend
cd server
npm install
cp ../.env.example .env   # add your keys
npm run dev

# frontend
cd client
npm install
npm run dev
```

## Team

Yash Kerkar
