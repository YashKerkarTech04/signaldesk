import { cn } from '@/lib/utils'

type ForecastDialProps = {
  percent: number
  label: string
  tone: 'bull' | 'bear'
}

const STROKE_CLASS = { bull: 'stroke-bull', bear: 'stroke-bear' } as const

export function ForecastDial({ percent, label, tone }: ForecastDialProps) {
  return (
    <div
      role="img"
      aria-label={`${percent}% chance to ${label}`}
      className="relative grid size-48 shrink-0 place-items-center"
    >
      <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="50" fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${percent} 100`}
          className={cn('transition-[stroke-dasharray] duration-1000 ease-out', STROKE_CLASS[tone])}
        />
      </svg>
      <div className="text-center" aria-hidden="true">
        <p className="font-mono text-4xl font-bold">{percent}%</p>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      </div>
    </div>
  )
}
