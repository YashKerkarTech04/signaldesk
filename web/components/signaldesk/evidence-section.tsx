import { AGENTS, EVIDENCE_FILTERS, type EvidenceFilter } from '@/lib/signaldesk/config'
import type { EvidenceClaim } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

type EvidenceSectionProps = {
  claims: EvidenceClaim[]
  filter: EvidenceFilter
  onFilterChange: (filter: EvidenceFilter) => void
  unsupportedDropped: number
}

export function EvidenceSection({ claims, filter, onFilterChange, unsupportedDropped }: EvidenceSectionProps) {
  const visible = filter === 'all' ? claims : claims.filter((claim) => claim.agent === filter)

  return (
    <section aria-labelledby="evidence-title" className="space-y-4">
      <div className="space-y-2">
        <h2 id="evidence-title" className="text-lg font-semibold">
          Evidence
        </h2>
        <p className="text-sm text-muted-foreground">
          Each claim must quote a passage that exists in its source. {unsupportedDropped} unsupported claims were dropped before
          the Judge saw them.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter claims by agent">
        {EVIDENCE_FILTERS.map((option) => {
          const selected = filter === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onFilterChange(option)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
                selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {option === 'all' ? 'All agents' : AGENTS[option].label}
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No claims from this agent survived verification.
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((claim, index) => {
            const theme = AGENTS[claim.agent]
            return (
              <li
                key={`${claim.sourceId}-${index}`}
                className="rounded-2xl border border-border bg-card p-5"
                style={{ borderLeftWidth: 4, borderLeftColor: `var(--${claim.agent})` }}
              >
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-relaxed">
                  <span className={cn('font-semibold', theme.text)}>{theme.label}:</span>
                  <span>{claim.text}</span>
                  {claim.status === 'verified' && (
                    <span className="rounded-full border border-bull/50 px-2 py-0.5 text-xs font-medium text-bull">verified</span>
                  )}
                </p>
                <figure className="mt-3">
                  <blockquote className="rounded-xl bg-background/60 p-4 text-sm italic leading-relaxed text-muted-foreground">
                    “{claim.passage}”
                  </blockquote>
                  <figcaption className="mt-2 font-mono text-xs text-muted-foreground">source {claim.sourceId}</figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
