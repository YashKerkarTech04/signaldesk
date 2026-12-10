try { require("dotenv").config(); } catch {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callGemini(model, system, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    });
    if ((res.status === 429 || res.status === 503) && attempt === 0) {
      await sleep(3000);
      continue;
    }
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  }
}

// role: "fast" (Bull/Bear/Risk) or "judge". Falls back so the demo never crashes.
async function askJSON(system, prompt, fallback, role = "fast") {
  const model = role === "judge" ? process.env.GEMINI_MODEL_JUDGE : process.env.GEMINI_MODEL_FAST;
  try {
    if (!process.env.GEMINI_API_KEY || !model) throw new Error("no key/model configured");
    const text = await callGemini(model, system, prompt);
    return JSON.parse(text.replace(/^```json|```$/g, "").trim());
  } catch (err) {
    console.warn("LLM fallback used:", err.message);
    return { ...fallback, __fallback: true };
  }
}

module.exports = { askJSON };
