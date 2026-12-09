// A forecast must commit to a direction, a probability and a horizon.
function validateForecast(f) {
  const errors = [];
  if (!["up", "down", "outperform", "underperform"].includes(f?.direction))
    errors.push("direction must be up/down/outperform/underperform");
  if (typeof f?.probability !== "number" || f.probability <= 0 || f.probability >= 1)
    errors.push("probability must be a number between 0 and 1 (exclusive)");
  if (!Number.isInteger(f?.horizonDays) || f.horizonDays <= 0)
    errors.push("horizonDays must be a positive integer");
  return { valid: errors.length === 0, errors };
}

module.exports = { validateForecast };
