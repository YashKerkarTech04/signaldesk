import useSWR from 'swr'
import { fetchJson } from './api'
import type { Research } from './types'

type ResearchHandlers = {
  onSessionLost: () => void
  onError: (message: string) => void
}

export function useResearch(sessionId: string | null, { onSessionLost, onError }: ResearchHandlers) {
  return useSWR<Research>(sessionId ? `/api/research/${sessionId}` : null, fetchJson, {
    refreshInterval: (latest) => (latest?.status === 'running' ? 1000 : 0),
    revalidateOnFocus: false,
    onError: (error: Error) => {
      if (/not found/i.test(error.message)) onSessionLost()
      else onError(error.message)
    },
  })
}
