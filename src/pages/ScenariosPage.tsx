import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useBrief } from '../context/BriefContext'
import { getPresetById, type Cadence } from '../data/presets'

interface ScenarioCardItem {
  presetId: string
  displayTitle: string
  cadence: Cadence
  description: string
}

const SCENARIO_CARDS: ScenarioCardItem[] = [
  {
    presetId: 'trust-safety-ops',
    displayTitle: 'Trust & Safety Ops',
    cadence: 'Weekly',
    description:
      'Review moderation SLA stability, false-positive precision, and appeal reversal shifts without exposing case-level data.',
  },
  {
    presetId: 'fintech-payments',
    displayTitle: 'Fintech Payments',
    cadence: 'Weekly',
    description:
      'Balance authorization reliability and instant payout adoption against emerging dispute and chargeback pressure.',
  },
  {
    presetId: 'aviation',
    displayTitle: 'Aviation Operations',
    cadence: 'Monthly',
    description:
      'Summarize on-time departures, gate turnaround creep, and baggage handling gains for station and executive review.',
  },
  {
    presetId: 'fashion-apparel',
    displayTitle: 'Fashion & Apparel',
    cadence: 'Monthly',
    description:
      'Connect full-price sell-through velocity and repeat buyer momentum to rising return rates before the next buy.',
  },
  {
    presetId: 'music-entertainment',
    displayTitle: 'Music & Entertainment',
    cadence: 'Monthly',
    description:
      'Frame album-cycle stream retention, merch attach lift, and presave conversion for label and touring stakeholders.',
  },
  {
    presetId: 'arts-culture',
    displayTitle: 'Arts & Culture',
    cadence: 'Monthly',
    description:
      'Communicate exhibition capacity, member renewal trends, and digital ticketing share ahead of seasonal programming.',
  },
]

export function ScenariosPage() {
  const { loadPresetScenario } = useBrief()
  const navigate = useNavigate()

  const handleLoad = (item: ScenarioCardItem) => {
    loadPresetScenario(item.presetId, item.cadence)
    navigate('/')
  }

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Page Masthead */}
      <header className="border-b border-[#D6D3CD] pb-6">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
          Curated Summary Presets
        </p>
        <h1 className="font-editorial mt-1.5 text-[32px] leading-[1.15] font-semibold text-[#111111] sm:text-[38px]">
          Sample Scenarios
        </h1>
        <p className="mt-2 max-w-[64ch] text-[14.5px] leading-relaxed text-[#4A4843]">
          Pick an industry scenario below to pre-fill the Workspace with three
          realistic summary KPIs and its matching reporting cadence.
        </p>
      </header>

      {/* Clean 3x2 Grid of 6 Flat White Cards */}
      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {SCENARIO_CARDS.map((item) => {
          const preset = getPresetById(item.presetId)
          const kpis = preset.kpis.slice(0, 3)

          return (
            <article
              key={item.presetId}
              className="editorial-card flex flex-col justify-between p-5 sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-[4px] border border-[#B7CEC1] bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#1B4332] uppercase">
                    {item.cadence}
                  </span>
                  <span className="text-[11.5px] text-[#6E6B64]">
                    3 Summary KPIs
                  </span>
                </div>

                <h2 className="font-editorial mt-3.5 text-[21px] leading-[1.22] font-semibold text-[#111111]">
                  {item.displayTitle}
                </h2>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#4A4843]">
                  {item.description}
                </p>

                {/* 3 concise summary KPIs */}
                <ul className="mt-5 divide-y divide-[#ECEAE4] border-y border-[#ECEAE4]">
                  {kpis.map((kpi) => (
                    <li
                      key={kpi.label}
                      className="flex items-baseline justify-between gap-3 py-2.5 text-[13px]"
                    >
                      <span className="text-[#4A4843]">{kpi.label}</span>
                      <span className="tabular shrink-0 font-semibold text-[#111111]">
                        {kpi.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => handleLoad(item)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[6px] border border-[#1B4332] bg-[#1B4332] px-4 py-2.5 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#143326]"
                >
                  <span>Load into Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.85} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
