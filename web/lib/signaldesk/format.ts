import type { Forecast, Version } from './types'

const inrFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export const formatINR = (amount: number) => `₹${inrFormatter.format(Math.round(amount))}`

export const toPercent = (probability: number) => Math.round(probability * 100)

export const outperformProbability = (forecast: Forecast) =>
  forecast.direction === 'outperform' ? forecast.probability : 1 - forecast.probability

export function forecastDelta(versions: Version[]) {
  if (versions.length < 2) return null
  const latest = versions[versions.length - 1].forecast
  const previous = versions[versions.length - 2].forecast
  return toPercent(outperformProbability(latest)) - toPercent(outperformProbability(previous))
}
