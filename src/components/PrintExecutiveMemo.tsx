import { AlertTriangle } from 'lucide-react'
import { LogoMark } from './Logo'
import { RichBullet } from './RichBullet'
import type { AudienceTab } from '../data/presets'
import type { SynthesizedBriefSet } from '../utils/briefSynthesis'

interface PrintExecutiveMemoProps {
  brief: SynthesizedBriefSet | null
  audience: AudienceTab
}

export function PrintExecutiveMemo({ brief, audience }: PrintExecutiveMemoProps) {
  if (!brief) return null

  const content = brief.byAudience[audience]
  const activeKpis = brief.kpis.filter(
    (k) => k.label.trim().length > 0 || k.value.trim().length > 0
  )
  const useThreeColGrid = activeKpis.length === 3
  const periodLabel = brief.reportingPeriod.trim()

  return (
    <article
      aria-label="Printable executive memo"
      className="hidden print:flex print:min-h-[10.85in] print:w-full print:flex-col print:bg-[#FFFFFF] print:p-[0.65in] print:text-[#111111]"
    >
      {/* Top 3px solid Forest Green accent bar */}
      <div className="h-[3px] w-full bg-[#1B4332]" />

      {/* Masthead */}
      <header className="mt-5 flex items-start justify-between gap-6 border-b border-[#D6D3CD] pb-5">
        <div className="inline-flex items-center gap-[6px]">
          <LogoMark />
          <span className="font-editorial text-[22px] leading-none font-semibold tracking-[-0.02em] text-[#111111]">
            BriefMyKPI
          </span>
        </div>

        <dl
          className={[
            'grid gap-x-6 gap-y-1.5 text-right text-[9.5pt] leading-tight',
            periodLabel ? 'grid-cols-2' : 'grid-cols-3',
          ].join(' ')}
        >
          <div>
            <dt className="text-[7.5pt] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
              Cadence
            </dt>
            <dd className="font-medium text-[#111111]">{brief.cadence}</dd>
          </div>
          <div>
            <dt className="text-[7.5pt] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
              Audience
            </dt>
            <dd className="font-medium text-[#111111]">{audience}</dd>
          </div>
          <div>
            <dt className="text-[7.5pt] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
              Industry
            </dt>
            <dd className="font-medium text-[#111111]">{brief.presetName}</dd>
          </div>
          {periodLabel && (
            <div>
              <dt className="text-[7.5pt] font-semibold tracking-[0.08em] text-[#6E6B64] uppercase">
                Period
              </dt>
              <dd className="tabular font-medium text-[#111111]">
                {periodLabel}
              </dd>
            </div>
          )}
        </dl>
      </header>

      {/* Serif Memo Headline (no step number) */}
      <section className="mt-7">
        <h1 className="font-editorial text-[23pt] leading-[1.18] font-semibold tracking-[-0.015em] text-[#111111]">
          {brief.cadence} {audience} Brief: {brief.presetName}
        </h1>
        {brief.contextNote && (
          <p className="mt-2 text-[10.5pt] leading-relaxed text-[#4A4843]">
            Context: {brief.contextNote}
          </p>
        )}
      </section>

      {/* Summary KPIs */}
      {activeKpis.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-2.5 text-[8.5pt] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
            Summary KPIs
          </h2>

          {useThreeColGrid ? (
            <div className="grid grid-cols-3 border-y border-[#D6D3CD]">
              {activeKpis.map((kpi, idx) => (
                <div
                  key={kpi.id}
                  className={[
                    'py-3.5 pr-4',
                    idx > 0 ? 'border-l border-[#D6D3CD] pl-4' : '',
                  ].join(' ')}
                >
                  <div className="text-[9pt] leading-snug text-[#4A4843]">
                    {kpi.label || 'KPI Metric'}
                  </div>
                  <div className="tabular font-editorial mt-1 text-[16pt] leading-tight font-semibold text-[#111111]">
                    {kpi.value || 'N/A'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <table className="w-full border-collapse border-y border-[#D6D3CD]">
              <tbody>
                {activeKpis.map((kpi, idx) => (
                  <tr
                    key={kpi.id}
                    className={
                      idx !== activeKpis.length - 1
                        ? 'border-b border-[#D6D3CD]'
                        : ''
                    }
                  >
                    <td className="py-2.5 pr-4 text-[10.5pt] text-[#4A4843]">
                      {kpi.label || 'KPI Metric'}
                    </td>
                    <td className="tabular font-editorial py-2.5 text-right text-[12pt] font-semibold text-[#111111]">
                      {kpi.value || 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {/* Key Findings & Recommendations */}
      <section className="mt-8">
        <h2 className="mb-3.5 text-[8.5pt] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
          Key Findings &amp; Recommendations
        </h2>
        <ul className="space-y-4">
          {content.bullets.map((bullet, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-[11.5pt] leading-[1.65] text-[#22211E]"
            >
              <span
                aria-hidden="true"
                className="mt-[9px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#1B4332]"
              />
              <RichBullet text={bullet} className="tabular" />
            </li>
          ))}
        </ul>
      </section>

      {/* Muted Ochre Blind-Spot Check */}
      <aside className="mt-8 border-l-4 border-[#B45309] bg-[#FDF8EC] px-5 py-4">
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
            strokeWidth={1.85}
          />
          <div>
            <h2 className="text-[8.5pt] font-semibold tracking-[0.1em] text-[#B45309] uppercase">
              Blind-Spot Check
            </h2>
            <p className="tabular mt-1.5 text-[10.5pt] leading-[1.6] text-[#854D0E]">
              {content.blindSpot}
            </p>
          </div>
        </div>
      </aside>

      {/* Subtle Bottom Hairline Footer pinned to bottom of the single Letter page */}
      <footer className="mt-auto border-t border-[#D6D3CD] pt-3.5 text-[8.5pt] text-[#6E6B64]">
        Prepared with BriefMyKPI · Summary KPIs only · Zero data stored
      </footer>
    </article>
  )
}
