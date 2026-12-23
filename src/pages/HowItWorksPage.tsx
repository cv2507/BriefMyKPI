import { Link } from 'react-router-dom'
import { ArrowRight, Lock, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react'

const STEPS = [
  {
    number: '01',
    title: 'Enter 3 to 5 Summary KPIs',
    body: 'Start from an industry preset or type three to five headline metrics and directional changes (such as 78%, 11% -> 14%, or +16%). Optional context adds helpful framing without naming companies or pasting raw spreadsheets.',
  },
  {
    number: '02',
    title: 'Choose Cadence & Audience',
    body: 'Switch between Weekly and Monthly cadence on the left, then toggle Executive, Product, and Operations on the right so the same numbers read clearly for leadership, builders, or frontline teams.',
  },
  {
    number: '03',
    title: 'Copy Brief & Catch Blind Spots',
    body: 'Review three crisp takeaways alongside the ochre Blind-Spot Check callout so you can spot hidden risks before sharing. Copy the brief as plain text, copy Markdown, or print directly to PDF.',
  },
]

const PRIVACY_PILLARS = [
  {
    icon: Lock,
    title: 'Zero Login or Database',
    body: 'No accounts, no cookies, no localStorage, and no backend database. Everything stays in tab memory for your current session and clears immediately when you click New Brief.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Summary KPIs Only',
    body: 'Built strictly for 3 to 5 aggregated headline numbers, never raw CSV files, customer records, internal screenshots, or company names.',
  },
  {
    icon: ShieldCheck,
    title: 'Automatic Privacy Check',
    body: 'Before you generate a brief, a local browser check scans your inputs for emails, phone or ID numbers, company names, and confidential tags so you can clear them in one click.',
  },
  {
    icon: Sparkles,
    title: 'Stateless AI Generation',
    body: 'When AI synthesis runs, summary metrics are sent only to generate your brief and are never stored in any BriefMyKPI database or browser storage.',
  },
]

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Masthead */}
      <header className="border-b border-[#D6D3CD] pb-7">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
          Workflow &amp; Privacy
        </p>
        <h1 className="font-editorial mt-2 text-[34px] leading-[1.12] font-semibold text-[#111111] sm:text-[40px]">
          How It Works
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15.5px] leading-relaxed text-[#4A4843]">
          Turn a handful of weekly or monthly KPIs into a clear, audience-ready
          leadership brief in under a minute, without risking confidential
          spreadsheets.
        </p>
      </header>

      {/* 3 Clean Numbered Step Cards */}
      <section className="mt-9" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="sr-only">
          Three-step briefing workflow
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <article key={step.number} className="editorial-card flex flex-col p-6">
              <span className="tabular font-editorial text-[28px] leading-none font-semibold text-[#1B4332]">
                {step.number}
              </span>
              <h3 className="font-editorial mt-4 text-[19px] leading-[1.25] font-semibold text-[#111111]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.65] text-[#4A4843]">
                {step.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Privacy-First by Design */}
      <section className="mt-10" aria-labelledby="privacy-heading">
        <div className="editorial-card p-6 sm:p-8">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
            Privacy Architecture
          </p>
          <h2
            id="privacy-heading"
            className="font-editorial mt-1.5 text-[24px] font-semibold text-[#111111]"
          >
            Privacy-First by Design
          </h2>
          <p className="mt-2 max-w-[65ch] text-[14px] leading-relaxed text-[#4A4843]">
            BriefMyKPI stays intentionally narrow so teams can prepare clear
            executive updates while keeping raw operational data off the wire.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PRIVACY_PILLARS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="rounded-[6px] border border-[#ECEAE4] bg-[#F9F8F4] p-4"
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className="h-4 w-4 shrink-0 text-[#1B4332]"
                      strokeWidth={1.75}
                    />
                    <h3 className="text-[14px] font-semibold text-[#111111]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-[1.6] text-[#4A4843]">
                    {item.body}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Forest Green CTA */}
      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#D6D3CD] border-l-4 border-l-[#1B4332] bg-[#FFFFFF] px-6 py-5">
        <div>
          <p className="font-editorial text-[19px] font-semibold text-[#111111]">
            Ready to write your next update?
          </p>
          <p className="mt-0.5 text-[13.5px] text-[#4A4A4A]">
            Start with three summary metrics and switch smoothly between
            Executive, Product, and Operations views.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border border-[#1B4332] bg-[#1B4332] px-5 py-2.5 text-[13.5px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#143326]"
        >
          <span>Try the Workspace</span>
          <ArrowRight className="h-4 w-4" strokeWidth={1.85} />
        </Link>
      </div>
    </div>
  )
}
