import { cn } from '@/lib/utils'
import { SECTIONS, type SectionId } from '@/lib/signaldesk/config'

type SectionTabsProps = {
  active: SectionId
  onChange: (section: SectionId) => void
  rejectedCount: number
}

export function SectionTabs({ active, onChange, rejectedCount }: SectionTabsProps) {
  return (
    <div role="tablist" aria-label="Report sections" className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-1.5">
      {SECTIONS.map(({ id, label }) => {
        const selected = active === id
        return (
          <button
            key={id}
            id={`tab-${id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={selected ? `panel-${id}` : undefined}
            onClick={() => onChange(id)}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors',
              selected ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {label}
            {id === 'quarantine' && rejectedCount > 0 && (
              <span className="rounded-full bg-bear px-2 py-0.5 text-xs font-bold text-background">{rejectedCount}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
