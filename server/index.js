// SignalDesk backend
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const R = require("./services/research");
const { screenFeed } = require("./services/sanitizer");
const { verifyClaims } = require("./services/citations");
const { checkLimits, stressTest } = require("./services/portfolio");
const { validateForecast } = require("./services/forecast");
const DEMO_ITEMS = require("./data/demoItems.json");

const app = express();
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const get = (req, res) => {
  const s = R.sessions.get(req.params.id);
  if (!s) res.status(404).json({ error: "Research session not found" });
  return s;
};
const start = (s) =>
  R.runAnalysis(s).catch((e) => {
    console.error(e);
    s.status = "failed";
    s.error = e.message;
  });

app.get("/api/health", (req, res) => res.json({ status: "ok", disclaimer: R.DISCLAIMER }));
app.get("/api/companies", (req, res) => res.json(R.COMPANIES));
app.get("/api/demo-items", (req, res) => res.json(DEMO_ITEMS));

app.post("/api/research", (req, res) => {
  const s = R.createSession(req.body?.ticker);
  if (!s) return res.status(400).json({ error: "Unknown company" });
  s.status = "running";
  start(s);
  res.json({ id: s.id });
});
app.get("/api/research/:id", (req, res) => {
  const s = get(req, res);
  if (s) res.json(R.publicView(s));
});
// Judges can add an item to the feed and re-run the analysis live.
app.post("/api/research/:id/feed", (req, res) => {
  const s = get(req, res);
  if (!s) return;
  if (s.status === "running") return res.status(409).json({ error: "Analysis already running" });
  if (!req.body?.text) return res.status(400).json({ error: "text is required" });
  R.addItem(s, req.body);
  s.status = "running";
  start(s);
  res.json({ id: s.id });
});
app.post("/api/research/:id/chat", async (req, res) => {
  const s = get(req, res);
  if (!s) return;
  const message = String(req.body?.message || "").slice(0, 500);
  const reply = await R.chat(s, message);
  s.chat.push({ role: "user", text: message }, { role: "judge", text: reply.answer });
  res.json(reply);
});

// utility endpoints (also covered by unit tests)
app.post("/api/feed/screen", (req, res) => res.json({ ...screenFeed(req.body.items || []), disclaimer: R.DISCLAIMER }));
app.post("/api/citations/verify", (req, res) => res.json({ claims: verifyClaims(req.body.claims || [], req.body.sources || []) }));
app.post("/api/portfolio/check", (req, res) => {
  const { positions = [], shocks, cash = 0 } = req.body;
  res.json({ limits: checkLimits(positions, undefined, cash), stress: shocks ? stressTest(positions, shocks, undefined, cash) : null, disclaimer: R.DISCLAIMER });
});
app.post("/api/forecast/validate", (req, res) => res.json(validateForecast(req.body)));

// Serve the built frontend: web/out (Next.js export) first, then client/dist (old Vite build)
const dist = [path.join(__dirname, "../web/out"), path.join(__dirname, "../client/dist")].find((d) =>
  fs.existsSync(path.join(d, "index.html"))
);
if (dist) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}

const PORT = process.env.PORT || 5000;
if (require.main === module) app.listen(PORT, () => console.log(`SignalDesk server on ${PORT}`));
module.exports = app;
