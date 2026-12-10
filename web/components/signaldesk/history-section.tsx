import { outperformProbability, toPercent } from '@/lib/signaldesk/format'
import type { Version } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

export function HistorySection({ versions }: { versions: Version[] }) {
  return (
    <section aria-labelledby="history-title" className="space-y-4">
      <div className="space-y-2">
        <h2 id="history-title" className="text-lg font-semibold">
          Forecast history
        </h2>
        <p className="text-sm text-muted-foreground">Every new item re-runs the debate and records how the forecast moved.</p>
      </div>

      <ol className="relative space-y-4 border-l border-border pl-6">
        {versions.map((version, index) => {
          const previous = versions[index - 1]
          const current = toPercent(outperformProbability(version.forecast))
          const delta = previous ? current - toPercent(outperformProbability(previous.forecast)) : null

          return (
            <li key={`${version.at}-${index}`} className="relative rounded-2xl border border-border bg-card p-5">
              <span className="absolute -left-[31px] top-6 size-3 rounded-full border-2 border-background bg-primary" aria-hidden="true" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{version.trigger}</p>
                <time className="font-mono text-xs text-muted-foreground">{version.at}</time>
              </div>
              <p className="mt-2 text-sm">
                {version.forecast.probability ? toPercent(version.forecast.probability) : 0}% {version.forecast.direction} ·{' '}
                {version.forecast.benchmark} · {version.forecast.horizonDays} days
                {delta !== null && (
                  <span className={cn('ml-2 font-semibold', delta >= 0 ? 'text-bull' : 'text-bear')}>
                    {delta > 0 ? '+' : ''}
                    {delta} pts
                  </span>
                )}
              </p>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
