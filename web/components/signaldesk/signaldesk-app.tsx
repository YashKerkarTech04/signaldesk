'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { errorMessage, fetchJson, postJson } from '@/lib/signaldesk/api'
import type { EvidenceFilter, SectionId } from '@/lib/signaldesk/config'
import type { ChatMessage, Company, DemoItem, FeedDraft } from '@/lib/signaldesk/types'
import { useResearch } from '@/lib/signaldesk/use-research'
import { DisclaimerStrip } from './disclaimer-strip'
import { EmptyState } from './empty-state'
import { FeedPanel } from './feed-panel'
import { JudgeChat } from './judge-chat'
import { ProgressPanel } from './progress-panel'
import { ReportView } from './report-view'
import { SiteHeader } from './site-header'

export function SignalDeskApp() {
  const [selectedTicker, setSelectedTicker] = useState('')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [section, setSection] = useState<SectionId>('overview')
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>('all')
  const [chat, setChat] = useState<ChatMessage[]>([])
  const [asking, setAsking] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  const { data: companies = [], error: companiesError } = useSWR<Company[]>('/api/companies', fetchJson)
  const { data: demoItems = [] } = useSWR<DemoItem[]>('/api/demo-items', fetchJson)
  const ticker = selectedTicker || companies[0]?.ticker || ''

  const { data: research, mutate } = useResearch(sessionId, {
    onSessionLost: () => {
      setSessionId(null)
      setError('Your session expired because the server restarted. Please start a new analysis.')
    },
    onError: setError,
  })

  const report = research?.report
  const running = research?.status === 'running'
  const displayError = error || (companiesError ? errorMessage(companiesError) : '')

  async function startAnalysis() {
    if (!ticker) return
    setError('')
    setStarting(true)
    try {
      const { id } = await postJson<{ id: string }>('/api/research', { ticker })
      setChat([])
      setSection('overview')
      setEvidenceFilter('all')
      setSessionId(id)
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setStarting(false)
    }
  }

  async function addFeedItem(item: FeedDraft | DemoItem) {
    if (!sessionId) return
    setError('')
    try {
      await postJson(`/api/research/${sessionId}/feed`, item)
      await mutate((current) => (current ? { ...current, status: 'running' } : current), { revalidate: true })
    } catch (cause) {
      setError(errorMessage(cause))
    }
  }

  async function askJudge(message: string) {
    if (!sessionId || asking) return
    setError('')
    setAsking(true)
    setChat((messages) => [...messages, { role: 'user', text: message }])
    try {
      const { answer } = await postJson<{ answer: string }>(`/api/research/${sessionId}/chat`, { message })
      setChat((messages) => [...messages, { role: 'judge', text: answer }])
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setAsking(false)
    }
  }

  return (
    <div className="min-h-dvh">
      <SiteHeader
        companies={companies}
        ticker={ticker}
        onTickerChange={setSelectedTicker}
        onStart={startAnalysis}
        starting={starting}
        running={running}
      />
      <DisclaimerStrip />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <main id="main" className="min-w-0 space-y-6">
          {displayError && (
            <p role="alert" className="rounded-xl border border-bear/40 bg-bear/10 px-4 py-3 text-sm text-bear">
              {displayError}
            </p>
          )}

          {!sessionId && (
            <EmptyState onStart={startAnalysis} disabled={!ticker || starting} />
          )}

          {sessionId && !report && <ProgressPanel research={research} />}

          {sessionId && report && research && (
            <ReportView
              report={report}
              rejected={research.rejected}
              versions={research.versions}
              section={section}
              onSectionChange={setSection}
              evidenceFilter={evidenceFilter}
              onEvidenceFilterChange={setEvidenceFilter}
            />
          )}
        </main>

        <aside aria-label="Judge and feed" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <JudgeChat
            messages={chat}
            asking={asking}
            disabled={!report}
            onAsk={askJudge}
          />
          <FeedPanel demoItems={demoItems} disabled={!sessionId || running} onAdd={addFeedItem} />
        </aside>
      </div>
    </div>
  )
}
