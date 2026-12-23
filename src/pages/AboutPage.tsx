import { Lock, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react'
import { ContactCollaborateContent } from '../components/ContactCollaborateContent'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[920px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-7 border-b border-[#D6D3CD] pb-5">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#1B4332] uppercase">
          Product Overview
        </p>
        <h1 className="font-editorial mt-1.5 text-[32px] leading-[1.15] font-semibold text-[#111111] sm:text-[38px]">
          About BriefMyKPI
        </h1>
      </header>

      <div className="space-y-6">
        {/* Card 1: Why BriefMyKPI Exists */}
        <section className="editorial-card p-6 sm:p-7">
          <h2 className="font-editorial text-[22px] font-semibold text-[#111111]">
            Why BriefMyKPI Exists
          </h2>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-[#4A4843]">
            Most recurring updates get stuck between messy spreadsheet dumps and
            vague summaries because teams cannot paste sensitive files into
            generic tools. BriefMyKPI focuses on one small, practical job:
            turning{' '}
            <strong className="font-medium text-[#111111]">
              3 to 5 weekly or monthly summary KPIs
            </strong>{' '}
            into structured, audience-ready briefs for Executive, Product, and
            Operations readers, along with a quick blind-spot prompt, without
            NDA risk.
          </p>
        </section>

        {/* Card 2: Our Privacy-First Philosophy */}
        <section className="editorial-card p-6 sm:p-7">
          <h2 className="font-editorial text-[22px] font-semibold text-[#111111]">
            Our Privacy-First Philosophy
          </h2>
          <ul className="mt-4 space-y-3 text-[14px] leading-[1.6] text-[#4A4843]">
            <li className="flex items-start gap-2.5">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                strokeWidth={1.75}
              />
              <span>
                <strong className="font-medium text-[#111111]">
                  Zero accounts or database:
                </strong>{' '}
                no sign-in, no localStorage retention, and no persistent user
                records.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <SlidersHorizontal
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                strokeWidth={1.75}
              />
              <span>
                <strong className="font-medium text-[#111111]">
                  Summary KPIs only:
                </strong>{' '}
                built for high-level metrics and directional changes rather than
                raw files or company names.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                strokeWidth={1.75}
              />
              <span>
                <strong className="font-medium text-[#111111]">
                  Automatic Privacy Check:
                </strong>{' '}
                emails, phone or ID numbers, company names, and confidential
                tags are flagged and stripped locally in your browser.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Sparkles
                className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]"
                strokeWidth={1.75}
              />
              <span>
                <strong className="font-medium text-[#111111]">
                  Stateless Gemini API inference:
                </strong>{' '}
                summary metrics are passed solely to generate your brief and are
                never stored in any BriefMyKPI database or browser storage.
              </span>
            </li>
          </ul>
        </section>

        {/* Card 3: Built By & Collaborate */}
        <section id="contact" className="editorial-card scroll-mt-24 p-6 sm:p-7">
          <h2 className="font-editorial mb-5 text-[22px] font-semibold text-[#111111]">
            Built By &amp; Collaborate
          </h2>
          <ContactCollaborateContent />
        </section>
      </div>
    </div>
  )
}
