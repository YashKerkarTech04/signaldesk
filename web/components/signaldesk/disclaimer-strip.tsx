import { TriangleAlert } from 'lucide-react'

export function DisclaimerStrip() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 lg:px-8">
      <p role="note" className="flex gap-3 rounded-xl border border-risk/30 bg-risk/10 px-4 py-3 text-sm leading-relaxed">
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-risk" aria-hidden="true" />
        <span>
          <strong className="font-semibold">Education only, not investment advice.</strong> Paper trades only. No returns
          promised. Investing involves risk, including loss of capital.
        </span>
      </p>
    </div>
  )
}
