import { AGENTS, DEBATE_ORDER } from '@/lib/signaldesk/config'
import type { AgentReport } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

export function AgentBoard({ agents }: { agents: AgentReport[] }) {
  return (
    <section aria-label="Agent verdicts" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {DEBATE_ORDER.map((key) => {
        const theme = AGENTS[key]
        const agent = agents.find((item) => item.name === key)
        const total = agent?.claims.length ?? 0
        const verified = agent?.claims.filter((claim) => claim.status === 'verified').length ?? 0
        const isJudge = key === 'judge'

        return (
          <article
            key={key}
            className="rounded-2xl border border-border bg-card p-5 transition-transform duration-300 hover:-translate-y-0.5"
            style={{ borderTopWidth: 3, borderTopColor: `var(--${key})` }}
          >
            <div className="flex items-center gap-2">
              <span className={cn('size-2.5 rounded-full', theme.dot)} aria-hidden="true" />
              <h3 className="font-semibold">{theme.label} Agent</h3>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{theme.role}</p>
            {agent?.summary && <p className="mt-3 line-clamp-2 text-sm leading-relaxed">{agent.summary}</p>}
            <p className={cn('mt-4 text-sm font-semibold', theme.text)}>
              {isJudge ? 'Verdict delivered' : `${verified}/${total} verified`}
            </p>
          </article>
        )
      })}
    </section>
  )
}
