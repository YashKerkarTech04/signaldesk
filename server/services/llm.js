try { require("dotenv").config(); } catch {}

async function post(url, headers, body, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 120)}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(model, system, prompt, timeoutMs) {
  const data = await post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { "x-goog-api-key": process.env.GEMINI_API_KEY },
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    },
    timeoutMs
  );
  return data.candidates[0].content.parts[0].text;
}

// Groq exposes an OpenAI-compatible API.
async function callGroq(model, system, prompt, timeoutMs) {
  const data = await post(
    "https://api.groq.com/openai/v1/chat/completions",
    { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    {
      model,
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.2,
    },
    timeoutMs
  );
  return data.choices[0].message.content;
}

// Ordered list of providers/models to try for a role.
function chain(role) {
  const judge = role === "judge";
  const steps = [];
  const gem = judge ? process.env.GEMINI_MODEL_JUDGE : process.env.GEMINI_MODEL_FAST;
  const gemBackup = (judge ? process.env.GEMINI_BACKUP_JUDGE : process.env.GEMINI_BACKUP_FAST) || (judge ? "gemini-flash-latest" : "gemini-flash-lite-latest");
  const groq = (judge && process.env.GROQ_MODEL_JUDGE) || process.env.GROQ_MODEL;
  if (process.env.GEMINI_API_KEY && gem) steps.push({ provider: "gemini", model: gem, call: callGemini });
  if (process.env.GROQ_API_KEY && groq) steps.push({ provider: "groq", model: groq, call: callGroq });
  if (process.env.GEMINI_API_KEY && gemBackup && gemBackup !== gem) steps.push({ provider: "gemini", model: gemBackup, call: callGemini });
  return steps;
}

// Tries each provider in order (Gemini, then Groq, then Gemini backup).
// If all fail, returns the caller's rule-based fallback so the demo never crashes.
async function askJSON(system, prompt, fallback, role = "fast", opts = {}) {
  const timeoutMs = opts.timeoutMs ?? 40000;
  const steps = chain(role);
  let lastErr = new Error("no AI provider configured");
  for (const s of steps) {
    try {
      const text = await s.call(s.model, system, prompt, timeoutMs);
      const out = JSON.parse(text.replace(/^```json|```$/g, "").trim());
      console.log(`LLM ok: ${s.provider}/${s.model}`);
      return out;
    } catch (e) {
      lastErr = e;
      console.warn(`LLM ${s.provider}/${s.model} failed:`, e.name === "AbortError" ? "timed out" : e.message.slice(0, 100));
    }
  }
  console.warn("LLM fallback used:", lastErr.message.slice(0, 100));
  return { ...fallback, __fallback: true };
}

module.exports = { askJSON };
