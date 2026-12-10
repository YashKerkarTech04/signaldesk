import { Check, LoaderCircle } from 'lucide-react'
import { AGENTS, DEBATE_ORDER } from '@/lib/signaldesk/config'
import type { Research } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

export function ProgressPanel({ research }: { research?: Research }) {
  const failed = research?.status === 'failed'
  const activity = research?.activity ?? []

  return (
    <section aria-labelledby="progress-title" aria-live="polite" className="rounded-3xl border border-border bg-card p-6 md:p-8">
      <h2 id="progress-title" className="text-2xl font-bold tracking-tight">
        {failed ? 'Analysis failed' : 'Agents are debating'}
      </h2>

      {failed ? (
        <p role="alert" className="mt-3 text-sm text-bear">
          {research?.error || 'Something went wrong while running the analysis. Please start a new one.'}
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Every claim is checked against its source before the Judge sees it.</p>
      )}

      <ol className="mt-6 space-y-3">
        {DEBATE_ORDER.map((key) => {
          const step = activity.filter((entry) => entry.agent === key).at(-1)
          const status = step?.status ?? 'pending'
          const theme = AGENTS[key]

          return (
            <li key={key} className="flex items-center gap-4 rounded-xl border border-border bg-background/50 p-4">
              <span className="grid size-8 shrink-0 place-items-center" aria-hidden="true">
                {status === 'running' && <LoaderCircle className={cn('size-5 animate-spin', theme.text)} />}
                {status === 'done' && <Check className={cn('size-5', theme.text)} />}
                {status === 'pending' && <span className="size-2.5 rounded-full bg-muted-foreground/40" />}
              </span>
              <div className="min-w-0">
                <p className="font-semibold">
                  {theme.label} Agent
                  <span className="sr-only">, {status}</span>
                </p>
                <p className="truncate text-sm text-muted-foreground">{step?.msg ?? theme.role}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
