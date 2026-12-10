import { formatINR } from '@/lib/signaldesk/format'
import type { Portfolio, StressResult, Violation } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

export function PortfolioSection({ portfolio }: { portfolio: Portfolio }) {
  const { positions, cash, startingCash, violations, stress, note } = portfolio

  return (
    <section aria-labelledby="portfolio-title" className="space-y-6">
      <div className="space-y-2">
        <h2 id="portfolio-title" className="text-lg font-semibold">
          Paper portfolio
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{note}</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[480px] text-left text-sm">
          <caption className="sr-only">Paper positions and cash</caption>
          <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Symbol</th>
              <th scope="col" className="px-5 py-3 font-semibold">Sector</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Weight</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {positions.map((position) => (
              <tr key={position.symbol} className={cn(position.proposed && 'bg-bull/10 font-semibold text-bull')}>
                <th scope="row" className="px-5 py-3 font-mono font-medium">
                  {position.symbol}
                  {position.proposed && <span className="ml-2 text-xs font-normal">(proposed)</span>}
                </th>
                <td className="px-5 py-3">{position.sector}</td>
                <td className="px-5 py-3 text-right font-mono">{((position.value / startingCash) * 100).toFixed(1)}%</td>
                <td className="px-5 py-3 text-right font-mono">{formatINR(position.value)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="px-5 py-3 font-medium">Cash</th>
              <td className="px-5 py-3">-</td>
              <td className="px-5 py-3 text-right font-mono">{((cash / startingCash) * 100).toFixed(1)}%</td>
              <td className="px-5 py-3 text-right font-mono">{formatINR(cash)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <ViolationStatus violations={violations} />

      <div className="space-y-3">
        <h3 className="font-semibold">Stress tests</h3>
        <ul className="grid gap-4 md:grid-cols-3">
          {stress.map((test) => (
            <StressCard key={test.name} test={test} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function ViolationStatus({ violations }: { violations: Violation[] }) {
  if (violations.length === 0) {
    return <p className="text-sm font-medium text-bull">All position and sector limits respected.</p>
  }
  return (
    <div role="alert" className="rounded-xl border border-bear/40 bg-bear/10 p-4 text-sm">
      <p className="font-semibold text-bear">Limit breaches</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {violations.map((violation) => (
          <li key={`${violation.type}-${violation.symbol ?? violation.sector}`}>
            {violation.type} · {violation.symbol ?? violation.sector} · {violation.pct}%
          </li>
        ))}
      </ul>
    </div>
  )
}

function StressCard({ test }: { test: StressResult }) {
  const sign = test.changePct > 0 ? '+' : ''
  return (
    <li className="rounded-2xl border border-border bg-card p-5">
      <p className="font-semibold">{test.name}</p>
      <p className={cn('mt-2 font-mono text-2xl font-bold', test.changePct < 0 ? 'text-bear' : 'text-bull')}>
        {sign}
        {test.changePct.toFixed(2)}%
      </p>
      <p className={cn('mt-2 text-sm', test.breachesDrawdown ? 'text-bear' : 'text-muted-foreground')}>
        {test.breachesDrawdown ? 'Breaches drawdown limit' : 'Within drawdown limit'}
      </p>
    </li>
  )
}
