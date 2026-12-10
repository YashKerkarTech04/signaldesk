export type AgentKey = 'bull' | 'bear' | 'risk' | 'judge'
export type DebateAgent = Exclude<AgentKey, 'judge'>
export type ClaimStatus = 'verified' | 'unsupported'
export type Direction = 'outperform' | 'underperform'

export type Company = { ticker: string; name: string }

export type DemoItem = { label: string; title?: string; source?: string; text?: string }
export type FeedDraft = { title: string; source: string; text: string }

export type Forecast = {
  probability: number
  direction: Direction
  benchmark: string
  horizonDays: number
}

export type Activity = { agent: AgentKey; status: 'running' | 'done'; msg?: string }
export type Version = { at: string; trigger: string; forecast: Forecast }
export type RejectedItem = { id: string; title: string; source?: string; flags: string[] }

export type AgentClaim = { text: string; sourceId: string; status: ClaimStatus }
export type AgentReport = { name: AgentKey; summary?: string; claims: AgentClaim[] }
export type EvidenceClaim = AgentClaim & { agent: DebateAgent; passage: string }

export type Position = { symbol: string; sector: string; value: number; proposed?: boolean }
export type Violation = { type: string; symbol?: string; sector?: string; pct: number }
export type StressResult = { name: string; changePct: number; breachesDrawdown: boolean }

export type Portfolio = {
  note: string
  limitsConfig: { maxPositionPct: number; maxSectorPct: number; maxDrawdownPct: number }
  startingCash: number
  cash: number
  positions: Position[]
  violations: Violation[]
  stress: StressResult[]
}

export type Report = {
  company: { name: string }
  forecast: Forecast
  marketLive: boolean
  judgeMode: string
  generatedAt: string
  whatChanged?: string
  plainSummary: string
  plainSummaryHindi?: string
  thesis: string
  keyRisks: string[]
  uncertainties: string[]
  disagreements: string[]
  agents: AgentReport[]
  evidence: EvidenceClaim[]
  unsupportedDropped: number
  portfolio: Portfolio
}

export type Research = {
  status: 'running' | 'done' | 'failed'
  error?: string
  activity: Activity[]
  versions: Version[]
  rejected: RejectedItem[]
  report?: Report
}

export type ChatMessage = { role: 'user' | 'judge'; text: string }
