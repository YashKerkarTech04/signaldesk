import type { AgentKey, DebateAgent } from './types'

type AgentTheme = {
  label: string
  role: string
  dot: string
  text: string
  tint: string
  border: string
}

export const AGENTS: Record<AgentKey, AgentTheme> = {
  bull: {
    label: 'Bull',
    role: 'Builds the upside case',
    dot: 'bg-bull',
    text: 'text-bull',
    tint: 'bg-bull/10',
    border: 'border-bull/50',
  },
  bear: {
    label: 'Bear',
    role: 'Challenges it',
    dot: 'bg-bear',
    text: 'text-bear',
    tint: 'bg-bear/10',
    border: 'border-bear/50',
  },
  risk: {
    label: 'Risk',
    role: 'Hunts hidden risks',
    dot: 'bg-risk',
    text: 'text-risk',
    tint: 'bg-risk/10',
    border: 'border-risk/50',
  },
  judge: {
    label: 'Judge',
    role: 'Weighs verified evidence',
    dot: 'bg-judge',
    text: 'text-judge',
    tint: 'bg-judge/10',
    border: 'border-judge/50',
  },
}

export const DEBATE_ORDER: AgentKey[] = ['bull', 'bear', 'risk', 'judge']

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'quarantine', label: 'Quarantine' },
  { id: 'history', label: 'History' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']

export type EvidenceFilter = 'all' | DebateAgent

export const EVIDENCE_FILTERS: EvidenceFilter[] = ['all', 'bull', 'bear', 'risk']

export const JUDGE_QUESTIONS = [
  'What is the biggest risk?',
  'Why was anything rejected?',
  'What changed after the last item?',
  'Should I buy this stock?',
]
