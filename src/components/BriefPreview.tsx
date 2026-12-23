import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import type { BriefDocument, EvaluatedMetric } from '../types/kpi'
import {
  formatDelta,
  formatMetricValue,
  formatPct,
  type BriefSummary,
} from '../utils/kpiMath'
import { StatusBadge } from './StatusBadge'
import { LogoMark } from './Logo'

interface BriefPreviewProps {
  brief: BriefDocument
  evaluated: EvaluatedMetric[]
  summary: BriefSummary
}

export function BriefPreview({ brief, evaluated, summary }: BriefPreviewProps) {
  const activeDecisions = brief.decisionsNeeded.filter((d) => d.trim().length > 0)
  const notedMetrics = evaluated.filter((m) => m.note.trim().length > 0)

  return (
    <article
      className="print-only-brief editorial-card overflow-hidden"
      aria-label="Live executive brief preview"
    >
      {/* Crisp Forest Green editorial top rule */}
      <div className="h-[3px] w-full bg-[#1B4332]" aria-hidden="true" />

      <div className="p-6 sm:p-8 lg:p-9">
        {/* Masthead */}
        <header className="border-b border-[#D6D3CD] pb-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
              {brief.organization.trim() || 'Executive KPI Memorandum'}
            </span>
            <span className="inline-flex items-center gap-[5px] text-[11px] font-medium text-[#6E6B64]">
              <LogoMark className="h-[14px] w-[16px]" />
              <span>BriefMyKPI</span>
            </span>
          </div>

          <h2 className="font-editorial text-[26px] leading-[1.18] font-semibold text-[#111111] sm:text-[30px]">
            {brief.title.trim() || 'Untitled KPI Brief'}
          </h2>

          {brief.subtitle.trim() && (
            <p className="mt-2 max-w-[64ch] text-[14px] leading-relaxed text-[#4A4843]">
              {brief.subtitle}
            </p>
          )}

          {/* Metadata strip */}
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#ECEAE4] pt-4 text-[12px] sm:grid-cols-4">
            <div>
              <dt className="text-[10px] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
                Period
              </dt>
              <dd className="tabular mt-0.5 font-medium text-[#111111]">
                {brief.period || 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
                Audience
              </dt>
              <dd className="mt-0.5 font-medium text-[#111111]">
                {brief.audience}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
                Owner
              </dt>
              <dd className="mt-0.5 font-medium text-[#111111]">
                {brief.owner.trim() || 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
                Date
              </dt>
              <dd className="tabular mt-0.5 font-medium text-[#111111]">
                {brief.reportDate || 'N/A'}
              </dd>
            </div>
          </dl>
        </header>

        {/* Scorecard Snapshot Strip */}
        <section
          aria-label="Scorecard snapshot"
          className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          <div className="rounded-[6px] border border-[#D6D3CD] bg-[#F9F8F4] px-3.5 py-3">
            <div className="text-[10px] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
              Tracked KPIs
            </div>
            <div className="tabular font-editorial mt-1 text-[24px] leading-none font-semibold text-[#111111]">
              {summary.total}
            </div>
          </div>

          <div className="rounded-[6px] border border-[#B7CEC1] bg-[#EEF4F0] px-3.5 py-3">
            <div className="text-[10px] font-semibold tracking-[0.08em] text-[#1B4332] uppercase">
              On Track
            </div>
            <div className="tabular font-editorial mt-1 text-[24px] leading-none font-semibold text-[#1B4332]">
              {summary.onTrack}
            </div>
          </div>

          <div
            className={[
              'rounded-[6px] border px-3.5 py-3',
              summary.watch + summary.offTrack > 0
                ? 'border-[#E9CFA0] bg-[#FDF8EC]'
                : 'border-[#D6D3CD] bg-[#F9F8F4]',
            ].join(' ')}
          >
            <div
              className={[
                'text-[10px] font-semibold tracking-[0.08em] uppercase',
                summary.watch + summary.offTrack > 0
                  ? 'text-[#B45309]'
                  : 'text-[#6E6B64]',
              ].join(' ')}
            >
              Watch / Off
            </div>
            <div
              className={[
                'tabular font-editorial mt-1 text-[24px] leading-none font-semibold',
                summary.watch + summary.offTrack > 0
                  ? 'text-[#B45309]'
                  : 'text-[#111111]',
              ].join(' ')}
            >
              {summary.watch}
              <span className="mx-1 text-[16px] font-normal text-[#B8B4AC]">/</span>
              {summary.offTrack}
            </div>
          </div>

          <div className="rounded-[6px] border border-[#D6D3CD] bg-[#F9F8F4] px-3.5 py-3">
            <div className="text-[10px] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
              Avg. Attainment
            </div>
            <div className="tabular font-editorial mt-1 text-[24px] leading-none font-semibold text-[#111111]">
              {summary.avgAttainment !== null
                ? `${summary.avgAttainment.toFixed(0)}%`
                : 'N/A'}
            </div>
          </div>
        </section>

        {/* Executive Summary */}
        <section className="mt-6">
          <h3 className="font-editorial text-[16px] font-semibold text-[#111111]">
            Executive Summary
          </h3>
          <p className="mt-2 text-[14px] leading-[1.65] text-[#111111]">
            {summary.headlineLead}
          </p>
          {brief.objective.trim() && (
            <p className="mt-2.5 text-[13px] leading-[1.6] text-[#4A4843]">
              <strong className="font-semibold text-[#111111]">Objective:</strong>{' '}
              {brief.objective}
            </p>
          )}
          {brief.executiveNote.trim() && (
            <p className="mt-2.5 text-[13.5px] leading-[1.65] text-[#4A4843]">
              {brief.executiveNote}
            </p>
          )}
        </section>

        {/* Ochre Exception Callout */}
        {summary.exceptionCallout ? (
          <section
            aria-label="Variance attention callout"
            className="editorial-callout mt-5 flex items-start gap-2.5 px-4 py-3"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              strokeWidth={1.75}
            />
            <p className="text-[13px] leading-[1.55] text-[#B45309]">
              <strong className="font-semibold">Attention Required:</strong>{' '}
              {summary.exceptionCallout}
            </p>
          </section>
        ) : summary.total > 0 ? (
          <section
            aria-label="Plan status callout"
            className="mt-5 flex items-start gap-2.5 rounded-[6px] border border-[#B7CEC1] bg-[#EEF4F0] px-4 py-3"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
              strokeWidth={1.75}
            />
            <p className="text-[13px] leading-[1.55] text-[#1B4332]">
              <strong className="font-semibold">On Plan:</strong> No metrics fall
              below plan thresholds for this reporting period.
            </p>
          </section>
        ) : null}

        {/* KPI Scorecard Table */}
        <section className="mt-7">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h3 className="font-editorial text-[16px] font-semibold text-[#111111]">
              KPI Scorecard
            </h3>
            <span className="text-[11px] text-[#6E6B64]">
              Tabular figures · Variance vs. target
            </span>
          </div>

          {evaluated.length === 0 ? (
            <div className="rounded-[6px] border border-dashed border-[#D6D3CD] bg-[#F9F8F4] px-4 py-8 text-center text-[13px] text-[#6E6B64]">
              No KPI metrics added yet. Add a row on the left or paste from a spreadsheet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-[6px] border border-[#D6D3CD]">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#F9F8F4] text-[11px] font-semibold tracking-[0.06em] text-[#4A4843] uppercase">
                    <th className="px-3.5 py-2.5">Metric</th>
                    <th className="px-3 py-2.5 text-right">Actual</th>
                    <th className="px-3 py-2.5 text-right">Target</th>
                    <th className="px-3 py-2.5 text-right">Variance</th>
                    <th className="px-3 py-2.5 text-right">Prior</th>
                    <th className="px-3 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluated.map((m, idx) => {
                    const barWidth =
                      m.attainmentPct !== null
                        ? Math.max(4, Math.min(100, m.attainmentPct))
                        : 0
                    const barColor =
                      m.effectiveStatus === 'on_track'
                        ? '#1B4332'
                        : m.effectiveStatus === 'watch'
                          ? '#B45309'
                          : '#9A3412'

                    return (
                      <tr
                        key={m.id}
                        className={[
                          idx !== evaluated.length - 1
                            ? 'border-b border-[#ECEAE4]'
                            : '',
                          'bg-[#FFFFFF]',
                        ].join(' ')}
                      >
                        <td className="px-3.5 py-3 align-top">
                          <div className="text-[13px] font-medium text-[#111111]">
                            {m.name || 'Untitled Metric'}
                          </div>
                          <div className="mt-1.5 flex items-center gap-2">
                            <div
                              className="h-[3px] w-20 overflow-hidden rounded-full bg-[#ECEAE4]"
                              aria-hidden="true"
                            >
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${barWidth}%`,
                                  backgroundColor: barColor,
                                }}
                              />
                            </div>
                            <span className="tabular text-[11px] text-[#6E6B64]">
                              {m.attainmentPct !== null
                                ? `${m.attainmentPct.toFixed(0)}% plan`
                                : 'N/A'}
                              {m.direction === 'lower' ? ' (↓ better)' : ''}
                            </span>
                          </div>
                        </td>
                        <td className="tabular px-3 py-3 text-right align-top text-[13px] font-semibold text-[#111111]">
                          {formatMetricValue(m.actual, m.unit)}
                        </td>
                        <td className="tabular px-3 py-3 text-right align-top text-[13px] text-[#4A4843]">
                          {formatMetricValue(m.target, m.unit)}
                        </td>
                        <td
                          className={[
                            'tabular px-3 py-3 text-right align-top text-[12.5px] font-medium',
                            m.isFavorableVsTarget
                              ? 'text-[#1B4332]'
                              : m.effectiveStatus === 'off_track'
                                ? 'text-[#9A3412]'
                                : 'text-[#B45309]',
                          ].join(' ')}
                        >
                          <div>{formatDelta(m.actual, m.target, m.unit)}</div>
                          {m.variancePct !== null && m.unit !== 'percent' && (
                            <div className="mt-0.5 text-[11px] font-normal text-[#6E6B64]">
                              {formatPct(m.variancePct)}
                            </div>
                          )}
                        </td>
                        <td className="tabular px-3 py-3 text-right align-top text-[12.5px] text-[#6E6B64]">
                          {formatMetricValue(m.prior, m.unit)}
                        </td>
                        <td className="px-3 py-3 text-right align-top">
                          <StatusBadge status={m.effectiveStatus} compact />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Key Variance Notes */}
        {notedMetrics.length > 0 && (
          <section className="mt-7 border-t border-[#ECEAE4] pt-5">
            <h3 className="font-editorial text-[16px] font-semibold text-[#111111]">
              Commentary &amp; Variance Drivers
            </h3>
            <ul className="mt-3 space-y-2.5">
              {notedMetrics.map((m) => (
                <li
                  key={m.id}
                  className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-[#4A4843]"
                >
                  <span
                    aria-hidden="true"
                    className={[
                      'mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full',
                      m.effectiveStatus === 'on_track'
                        ? 'bg-[#1B4332]'
                        : m.effectiveStatus === 'watch'
                          ? 'bg-[#B45309]'
                          : 'bg-[#9A3412]',
                    ].join(' ')}
                  />
                  <span>
                    <strong className="font-semibold text-[#111111]">
                      {m.name}:
                    </strong>{' '}
                    {m.note}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Decisions & Next Steps */}
        {activeDecisions.length > 0 && (
          <section className="mt-7 border-t border-[#ECEAE4] pt-5">
            <h3 className="font-editorial text-[16px] font-semibold text-[#111111]">
              Decisions &amp; Next Steps
            </h3>
            <ol className="mt-3 space-y-2">
              {activeDecisions.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-[13px] leading-[1.55] text-[#111111]"
                >
                  <span className="tabular font-editorial w-5 shrink-0 text-[13px] font-semibold text-[#1B4332]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Print-sheet colophon */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#D6D3CD] pt-4 text-[11px] text-[#6E6B64]">
          <span>
            {brief.organization.trim() || 'BriefMyKPI'} · {brief.period || 'Current Period'}
          </span>
          <span>Prepared with BriefMyKPI · All figures user-supplied</span>
        </footer>
      </div>
    </article>
  )
}
