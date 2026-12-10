import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { toPercent } from '@/lib/signaldesk/format'
import type { Report } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'
import { ForecastDial } from './forecast-dial'

export function VerdictCard({ report, delta }: { report: Report; delta: number | null }) {
  const { forecast, company, marketLive, generatedAt } = report
  const percent = toPercent(forecast.probability)
  const tone = forecast.direction === 'outperform' ? 'bull' : 'bear'

  return (
    <section aria-labelledby="verdict-title" className="flex flex-col gap-8 rounded-3xl border border-border bg-card p-6 md:flex-row md:items-center md:p-8">
      <ForecastDial percent={percent} label={forecast.direction} tone={tone} />

      <div className="min-w-0 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Verdict · {company.name}</p>
        <h2 id="verdict-title" className="text-2xl font-bold tracking-tight md:text-3xl">
          {company.name}
        </h2>
        <p className="text-lg leading-relaxed">
          <span className="font-mono font-bold">{percent}%</span> chance to{' '}
          <strong className={cn(tone === 'bull' ? 'text-bull' : 'text-bear')}>{forecast.direction}</strong> the{' '}
          {forecast.benchmark} in {forecast.horizonDays} days
        </p>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>AI agents · Live data: {marketLive ? 'yes' : 'no'} · {generatedAt}</span>
          {delta !== null && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                delta >= 0 ? 'bg-bull/15 text-bull' : 'bg-bear/15 text-bear',
              )}
            >
              {delta >= 0 ? <ArrowUpRight className="size-3.5" aria-hidden="true" /> : <ArrowDownRight className="size-3.5" aria-hidden="true" />}
              {delta > 0 ? '+' : ''}
              {delta} pts since last item
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
