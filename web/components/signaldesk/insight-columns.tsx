import { cn } from '@/lib/utils'

type InsightColumnsProps = {
  thesis: string
  whatChanged?: string
  keyRisks: string[]
  uncertainties: string[]
  disagreements: string[]
}

export function InsightColumns({ thesis, whatChanged, keyRisks, uncertainties, disagreements }: InsightColumnsProps) {
  return (
    <div className="space-y-4">
      <section aria-labelledby="thesis-title" className="rounded-2xl border border-border bg-card p-6">
        <h2 id="thesis-title" className="text-lg font-semibold">
          Thesis
        </h2>
        <p className="mt-3 text-pretty leading-relaxed">{thesis}</p>
        {whatChanged && (
          <p className="mt-4 rounded-xl bg-primary/10 px-4 py-3 text-sm leading-relaxed">
            <span className="font-semibold text-primary">What changed: </span>
            {whatChanged}
          </p>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightList title="Key risks" items={keyRisks} tone="text-bear" dot="bg-bear" />
        <InsightList title="Uncertainties" items={uncertainties} tone="text-risk" dot="bg-risk" />
        <InsightList title="Disagreements" items={disagreements} tone="text-judge" dot="bg-judge" />
      </div>
    </div>
  )
}

function InsightList({ title, items, tone, dot }: { title: string; items: string[]; tone: string; dot: string }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className={cn('text-sm font-semibold uppercase tracking-wider', tone)}>{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">None flagged.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li key={item} className="flex gap-3 text-sm leading-relaxed">
              <span className={cn('mt-2 size-1.5 shrink-0 rounded-full', dot)} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
