'use client'

import { useState, type FormEvent } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DemoItem, FeedDraft } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

const EMPTY_DRAFT: FeedDraft = { title: '', source: '', text: '' }

type FeedPanelProps = {
  demoItems: DemoItem[]
  disabled: boolean
  onAdd: (item: FeedDraft | DemoItem) => void
}

export function FeedPanel({ demoItems, disabled, onAdd }: FeedPanelProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const canSubmit = !disabled && draft.title.trim() !== '' && draft.text.trim() !== ''

  function submitDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) return
    onAdd(draft)
    setDraft(EMPTY_DRAFT)
  }

  return (
    <section aria-labelledby="feed-title" className="rounded-2xl border border-border bg-card p-5">
      <h2 id="feed-title" className="text-lg font-semibold">
        Add to feed and re-run
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Inject news to see how the debate and forecast react.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {demoItems.map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={disabled}
            onClick={() => onAdd(item)}
            className="rounded-full border border-primary/40 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
          >
            {item.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="custom-feed-form"
        onClick={() => setOpen((value) => !value)}
        className="mt-4 flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        Add your own item
      </button>

      {open && (
        <form id="custom-feed-form" onSubmit={submitDraft} className="mt-4 space-y-3">
          <Field id="feed-headline" label="Headline">
            <input
              id="feed-headline"
              value={draft.title}
              onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              disabled={disabled}
              className={fieldClass}
            />
          </Field>
          <Field id="feed-source" label="Source">
            <input
              id="feed-source"
              value={draft.source}
              onChange={(event) => setDraft({ ...draft, source: event.target.value })}
              disabled={disabled}
              className={fieldClass}
            />
          </Field>
          <Field id="feed-text" label="Text">
            <textarea
              id="feed-text"
              rows={4}
              value={draft.text}
              onChange={(event) => setDraft({ ...draft, text: event.target.value })}
              disabled={disabled}
              className={cn(fieldClass, 'h-auto py-2')}
            />
          </Field>
          <Button type="submit" variant="secondary" disabled={!canSubmit} className="w-full">
            <Plus aria-hidden="true" />
            Add item and re-run
          </Button>
        </form>
      )}
    </section>
  )
}

const fieldClass =
  'w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60'

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}
