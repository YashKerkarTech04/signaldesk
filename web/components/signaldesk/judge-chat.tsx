'use client'

import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { JUDGE_QUESTIONS } from '@/lib/signaldesk/config'
import type { ChatMessage } from '@/lib/signaldesk/types'
import { cn } from '@/lib/utils'

type JudgeChatProps = {
  messages: ChatMessage[]
  asking: boolean
  disabled: boolean
  onAsk: (question: string) => void
}

export function JudgeChat({ messages, asking, disabled, onAsk }: JudgeChatProps) {
  const [draft, setDraft] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const blocked = disabled || asking

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages.length, asking])

  function submit(question: string) {
    const trimmed = question.trim()
    if (!trimmed || blocked) return
    onAsk(trimmed)
    setDraft('')
  }

  return (
    <section aria-labelledby="judge-title" className="rounded-2xl border border-judge/40 bg-card p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="judge-title" className="text-lg font-semibold">
          Ask the Judge
        </h2>
        <span className="text-xs text-muted-foreground">Grounded in verified evidence</span>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Judge conversation"
        className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1"
      >
        {messages.length === 0 && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {disabled ? 'Start an analysis, then ask the Judge anything about the verdict.' : 'Ask about the verdict, the risks, or what was rejected.'}
          </p>
        )}
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              'rounded-xl px-3 py-2 text-sm leading-relaxed',
              message.role === 'user' ? 'ml-6 bg-muted' : 'mr-3 border-l-2 border-judge bg-judge/10',
            )}
          >
            <span className="font-semibold">{message.role === 'user' ? 'You' : 'Judge'}: </span>
            {message.text}
          </div>
        ))}
        {asking && <p className="text-sm text-muted-foreground">Judge is checking the evidence…</p>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {JUDGE_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            disabled={blocked}
            onClick={() => submit(question)}
            className="rounded-full border border-primary/40 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
          >
            {question}
          </button>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit(draft)
        }}
        className="mt-4 flex gap-2"
      >
        <label htmlFor="judge-question" className="sr-only">
          Ask the Judge a question
        </label>
        <input
          id="judge-question"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          disabled={disabled}
          placeholder="Ask anything…"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
        />
        <Button type="submit" disabled={blocked || !draft.trim()} className="h-10">
          <Send aria-hidden="true" />
          Ask
        </Button>
      </form>
    </section>
  )
}
