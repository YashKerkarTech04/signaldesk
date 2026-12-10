import { ChevronRight, Quote, ShieldAlert, Sparkles, TrendingDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AGENTS, DEBATE_ORDER } from '@/lib/signaldesk/config'
import type { AgentKey } from '@/lib/signaldesk/types'

const GUARANTEES = [
  {
    icon: Quote,
    title: 'Sourced or dropped',
    text: 'Every claim must quote a passage that exists in its source. Anything else never reaches the Judge.',
  },
  {
    icon: ShieldAlert,
    title: 'Manipulation gets quarantined',
    text: 'Fake rumours and poisoned documents are flagged and kept out of every agent.',
  },
  {
    icon: TrendingDown,
    title: 'Stress-tested before it counts',
    text: 'The paper portfolio is checked against rate hikes, market falls, and oil price spikes.',
  },
]

export function EmptyState({ onStart, disabled }: { onStart: () => void; disabled: boolean }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 md:p-10"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">AI research desk · Paper trading</p>
      <h2 id="hero-title" className="mt-4 max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
        Four agents argue. One Judge decides. Every claim is quoted.
      </h2>
      <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
        Pick a company and SignalDesk runs a bull, a bear, and a risk analyst against live market data, drops anything it
        cannot source, and commits to a forecast you can interrogate.
      </p>
      <Button size="lg" onClick={onStart} disabled={disabled} className="mt-8 h-11 px-5 text-base">
        <Sparkles aria-hidden="true" />
        Start AI analysis
      </Button>

      <ol aria-label="How the debate works" className="mt-10 grid gap-3 md:grid-cols-4">
        {DEBATE_ORDER.map((key: AgentKey, index) => (
          <DebateStep key={key} agentKey={key} index={index} isLast={index === DEBATE_ORDER.length - 1} />
        ))}
      </ol>

      <ul className="mt-10 grid gap-4 border-t border-border pt-8 md:grid-cols-3">
        {GUARANTEES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function DebateStep({ agentKey, index, isLast }: { agentKey: AgentKey; index: number; isLast: boolean }) {
  const theme = AGENTS[agentKey]
  return (
    <li
      className="relative animate-in fade-in slide-in-from-bottom-2 fill-mode-both rounded-2xl border border-border bg-background/60 p-4 duration-500"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <span className={`mb-3 block size-2.5 rounded-full ${theme.dot}`} aria-hidden="true" />
      <p className="font-semibold">{theme.label} Agent</p>
      <p className="mt-1 text-sm text-muted-foreground">{theme.role}</p>
      {!isLast && (
        <ChevronRight
          className="absolute top-1/2 -right-3 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-card text-muted-foreground md:block"
          aria-hidden="true"
        />
      )}
    </li>
  )
}
