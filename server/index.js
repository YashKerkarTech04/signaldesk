// SignalDesk backend entry point
const express = require("express");
const cors = require("cors");
const { screenFeed } = require("./services/sanitizer");
const { verifyClaims } = require("./services/citations");
const { checkLimits, stressTest } = require("./services/portfolio");
const { validateForecast } = require("./services/forecast");

const app = express();
app.use(cors());
app.use(express.json());

const DISCLAIMER =
  "Research and education only, not investment advice. Paper trades only. No returns are promised.";

app.get("/api/health", (req, res) => res.json({ status: "ok", disclaimer: DISCLAIMER }));

// Judges can add feed items; untrusted ones are screened out before agents see them.
app.post("/api/feed/screen", (req, res) => res.json({ ...screenFeed(req.body.items || []), disclaimer: DISCLAIMER }));

app.post("/api/citations/verify", (req, res) =>
  res.json({ claims: verifyClaims(req.body.claims || [], req.body.sources || []) })
);

app.post("/api/portfolio/check", (req, res) => {
  const { positions = [], shocks } = req.body;
  res.json({
    limits: checkLimits(positions),
    stress: shocks ? stressTest(positions, shocks) : null,
    disclaimer: DISCLAIMER,
  });
});

app.post("/api/forecast/validate", (req, res) => res.json(validateForecast(req.body)));

// TODO: POST /api/research, /api/research/:id/chat, SSE agent progress, LLM agents

const PORT = process.env.PORT || 5000;
if (require.main === module) app.listen(PORT, () => console.log(`SignalDesk server on ${PORT}`));
module.exports = app;
