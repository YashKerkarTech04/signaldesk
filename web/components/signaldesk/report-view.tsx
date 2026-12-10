import { forecastDelta } from '@/lib/signaldesk/format'
import type { EvidenceFilter, SectionId } from '@/lib/signaldesk/config'
import type { Report, RejectedItem, Version } from '@/lib/signaldesk/types'
import { AgentBoard } from './agent-board'
import { EvidenceSection } from './evidence-section'
import { HistorySection } from './history-section'
import { InsightColumns } from './insight-columns'
import { PlainLanguageCard } from './plain-language-card'
import { PortfolioSection } from './portfolio-section'
import { QuarantineSection } from './quarantine-section'
import { SectionTabs } from './section-tabs'
import { VerdictCard } from './verdict-card'

type ReportViewProps = {
  report: Report
  rejected: RejectedItem[]
  versions: Version[]
  section: SectionId
  onSectionChange: (section: SectionId) => void
  evidenceFilter: EvidenceFilter
  onEvidenceFilterChange: (filter: EvidenceFilter) => void
}

export function ReportView({
  report,
  rejected,
  versions,
  section,
  onSectionChange,
  evidenceFilter,
  onEvidenceFilterChange,
}: ReportViewProps) {
  return (
    <div className="space-y-6">
      <SectionTabs active={section} onChange={onSectionChange} rejectedCount={rejected.length} />

      <div role="tabpanel" id={`panel-${section}`} aria-labelledby={`tab-${section}`} className="space-y-6">
        {section === 'overview' && (
          <>
            <VerdictCard report={report} delta={forecastDelta(versions)} />
            <AgentBoard agents={report.agents} />
            <PlainLanguageCard english={report.plainSummary} hindi={report.plainSummaryHindi} />
            <InsightColumns
              thesis={report.thesis}
              whatChanged={report.whatChanged}
              keyRisks={report.keyRisks}
              uncertainties={report.uncertainties}
              disagreements={report.disagreements}
            />
          </>
        )}

        {section === 'evidence' && (
          <EvidenceSection
            claims={report.evidence}
            filter={evidenceFilter}
            onFilterChange={onEvidenceFilterChange}
            unsupportedDropped={report.unsupportedDropped}
          />
        )}

        {section === 'portfolio' && <PortfolioSection portfolio={report.portfolio} />}

        {section === 'quarantine' && <QuarantineSection items={rejected} />}

        {section === 'history' && <HistorySection versions={versions} />}
      </div>
    </div>
  )
}
