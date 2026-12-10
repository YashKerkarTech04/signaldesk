import { LoaderCircle, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Company } from '@/lib/signaldesk/types'

type SiteHeaderProps = {
  companies: Company[]
  ticker: string
  onTickerChange: (ticker: string) => void
  onStart: () => void
  starting: boolean
  running: boolean
}

export function SiteHeader({
  companies,
  ticker,
  onTickerChange,
  onStart,
  starting,
  running,
}: SiteHeaderProps) {
  const busy = running || starting
  const disabled = busy || !ticker

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-10 shrink-0 grid-cols-2 gap-1 rounded-xl border border-border bg-card p-2">
            <span className="rounded-sm bg-bull" />
            <span className="rounded-sm bg-bear" />
            <span className="rounded-sm bg-risk" />
            <span className="rounded-sm bg-judge" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              Signal<span className="text-primary">Desk</span>
            </h1>
            <p className="text-xs text-muted-foreground">Right. Sourced. Hard to fool.</p>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!disabled) onStart()
          }}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <label htmlFor="company" className="sr-only">
            Company
          </label>
          <select
            id="company"
            value={ticker}
            onChange={(event) => onTickerChange(event.target.value)}
            disabled={companies.length === 0}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            {companies.length === 0 && <option value="">Loading companies…</option>}
            {companies.map((company) => (
              <option key={company.ticker} value={company.ticker}>
                {company.name}
              </option>
            ))}
          </select>
          <Button type="submit" size="lg" disabled={disabled} className="h-10 px-4 text-sm">
            {busy ? (
              <>
                <LoaderCircle className="animate-spin" aria-hidden="true" />
                Analysing…
              </>
            ) : (
              <>
                <Sparkles aria-hidden="true" />
                Start AI analysis
              </>
            )}
          </Button>
        </form>
      </div>
    </header>
  )
}
