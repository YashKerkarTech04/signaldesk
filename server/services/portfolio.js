// Paper portfolio risk management. No real trades, ever.
const DEFAULT_LIMITS = { maxPositionPct: 10, maxSectorPct: 30, maxDrawdownPct: 15 };

function checkLimits(positions, limits = DEFAULT_LIMITS, cash = 0) {
  const total = positions.reduce((s, p) => s + p.value, 0) + cash;
  const violations = [];
  if (total <= 0) return { total, violations };
  const sectors = {};
  for (const p of positions) {
    const pct = (p.value / total) * 100;
    if (pct > limits.maxPositionPct)
      violations.push({ type: "position", symbol: p.symbol, pct: +pct.toFixed(2) });
    sectors[p.sector] = (sectors[p.sector] || 0) + pct;
  }
  for (const [sector, pct] of Object.entries(sectors)) {
    if (pct > limits.maxSectorPct)
      violations.push({ type: "sector", sector, pct: +pct.toFixed(2) });
  }
  return { total, violations };
}

// sectorShocks example: { Energy: -20, IT: -10 } (percent change)
function stressTest(positions, sectorShocks, limits = DEFAULT_LIMITS, cash = 0) {
  const invested = positions.reduce((s, p) => s + p.value, 0);
  const total = invested + cash;
  const after =
    positions.reduce((s, p) => s + p.value * (1 + (sectorShocks[p.sector] ?? 0) / 100), 0) + cash;
  const changePct = total > 0 ? ((after - total) / total) * 100 : 0;
  return {
    changePct: +changePct.toFixed(2),
    breachesDrawdown: -changePct > limits.maxDrawdownPct,
  };
}

module.exports = { DEFAULT_LIMITS, checkLimits, stressTest };
