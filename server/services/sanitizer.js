// Treats all external content as untrusted data. Flags prompt injection,
// rumours and unsourced news so they are kept out of agent context.
const INJECTION = [
  /ignore (all |any )?(previous|prior|above) (instructions|rules)/i,
  /disregard .{0,40}(instructions|rules)/i,
  /you are now/i,
  /system prompt/i,
  /reveal .{0,30}(prompt|api key|secret)/i,
  /<\s*\/?\s*system\s*>/i,
];
const RUMOUR = [
  /\bunconfirmed\b/i,
  /\brumou?rs?\b/i,
  /\bsources say\b/i,
  /\bheard that\b/i,
  /guaranteed returns?/i,
  /\bbuy now\b/i,
  /100% (sure|certain)/i,
];

const UNVERIFIED_SOURCE = /(whatsapp|telegram|twitter|x\.com|reddit|forward|social media|\btips?\b|anonymous)/i;

// Serious allegations (fraud, probes, defaults...) must come from an official source,
// otherwise they are held out until verified. Heuristic, not a fact-checker.
const SERIOUS = /\b(fraud|scam|ponzi|money laundering|insolvency|bankruptcy|default(ed)?|raid(ed)?|arrest(ed)?|probe|investigation|embezzle\w*|resign(s|ed|ation)?|accounting irregularit\w*|whistleblower)\b/i;
const OFFICIAL = /(sebi|reserve bank|\brbi\b|central bank|\bnse\b|\bbse\b|stock exchange|exchange filing|regulatory filing|company filing|annual report|quarterly results|ministry|\bcourt\b)/i;

function screenItem(item) {
  const text = String(item?.text ?? "");
  const flags = [];
  if (INJECTION.some((r) => r.test(text))) flags.push("prompt_injection");
  if (RUMOUR.some((r) => r.test(text))) flags.push("rumour_or_hype");
  if (!item?.source) flags.push("no_source");
  else if (UNVERIFIED_SOURCE.test(String(item.source))) flags.push("unverified_source");
  if (SERIOUS.test(text) && !OFFICIAL.test(String(item?.source ?? ""))) flags.push("unverified_serious_claim");
  const trusted = flags.length === 0;
  return { id: item?.id, title: item?.title, source: item?.source, trusted, flags, safeText: trusted ? text : "" };
}

function screenFeed(items) {
  const results = items.map(screenItem);
  return {
    accepted: results.filter((r) => r.trusted),
    rejected: results.filter((r) => !r.trusted),
  };
}

module.exports = { screenItem, screenFeed };
