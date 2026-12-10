import type { RejectedItem } from '@/lib/signaldesk/types'

export function QuarantineSection({ items }: { items: RejectedItem[] }) {
  return (
    <section aria-labelledby="quarantine-title" className="space-y-4">
      <div className="space-y-2">
        <h2 id="quarantine-title" className="text-lg font-semibold">
          Quarantine
        </h2>
        <p className="text-sm text-muted-foreground">Flagged items are kept away from every agent and never influence the verdict.</p>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nothing quarantined. Every input passed the integrity checks.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl border border-bear/30 bg-bear/5 p-5">
              <p className="font-semibold leading-relaxed">{item.title}</p>
              {item.source && <p className="mt-1 font-mono text-xs text-muted-foreground">source {item.source}</p>}
              {item.flags.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Flags">
                  {item.flags.map((flag) => (
                    <li key={flag} className="rounded-full border border-bear/50 px-2.5 py-0.5 text-xs font-medium text-bear">
                      {flag}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
