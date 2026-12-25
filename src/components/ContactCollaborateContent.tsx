import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react'

const CONTACT_EMAIL = 'ratanavornvann@gmail.com'
const LINKEDIN_URL =
  'https://www.linkedin.com/in/chanmoniratana-vornvann-23b8411a0'
const GITHUB_URL = 'https://github.com/cv2507/BriefMyKPI'

const TOPICS = ['Role / Internship', 'Collaboration', 'Feedback'] as const
type TopicOption = (typeof TOPICS)[number]

export function ContactCollaborateContent() {
  const [emailCopied, setEmailCopied] = useState(false)
  const [topic, setTopic] = useState<TopicOption>('Collaboration')
  const [message, setMessage] = useState('')
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = CONTACT_EMAIL
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
      document.body.removeChild(ta)
    }
    setEmailCopied(true)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setEmailCopied(false), 2000)
  }

  const subjectLine = `BriefMyKPI: ${topic}`
  const bodyText =
    message.trim() ||
    'Hi Chanmoniratana,\n\nI reached out via BriefMyKPI and would love to connect.'

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subjectLine
  )}&body=${encodeURIComponent(bodyText)}`

  return (
    <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-2 md:gap-8">
      {/* Left Column: Creator Profile */}
      <div className="space-y-4">
        <div>
          <p className="font-editorial text-[20px] leading-snug font-semibold text-[#111111] sm:whitespace-nowrap">
            Chanmoniratana Vornvann
          </p>
          <p className="mt-0.5 text-sm font-normal text-[#4A4A4A]">
            Anna / Ratana
          </p>
        </div>

        <div className="space-y-1.5 text-[14px] leading-[1.6] text-[#4A4843]">
          <p>
            MS in Management &amp; Analytics at NYU • Former Trust &amp; Safety
            Associate
          </p>
          <p>
            Based in New York • Open to U.S. internships, full-time roles, and
            collaborations.
          </p>
        </div>

        <div className="border-t border-[#EAE7E1] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className={[
                'inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border px-3.5 py-2 text-[13px] font-medium transition-colors',
                emailCopied
                  ? 'border-[#1B4332] bg-[#EEF4F0] text-[#1B4332]'
                  : 'border-[#D6D3CD] bg-[#FFFFFF] text-[#111111] hover:border-[#1B4332]',
              ].join(' ')}
            >
              {emailCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy
                    className="h-3.5 w-3.5 text-[#4A4843]"
                    strokeWidth={1.75}
                  />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#111111] transition-colors hover:border-[#1B4332]"
            >
              <span>LinkedIn</span>
              <ExternalLink
                className="h-3.5 w-3.5 text-[#6E6B64]"
                strokeWidth={1.75}
              />
            </a>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#111111] transition-colors hover:border-[#1B4332]"
            >
              <span>GitHub</span>
              <ExternalLink
                className="h-3.5 w-3.5 text-[#6E6B64]"
                strokeWidth={1.75}
              />
            </a>
          </div>

          <p className="mt-2.5 text-[12px] text-[#6E6B64]">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[#4A4A4A] underline-offset-4 hover:text-[#1B4332] hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </div>

      {/* Right Column: Compact Start a Conversation Composer */}
      <div className="border-t border-[#EAE7E1] pt-6 md:border-t-0 md:border-l md:border-[#EAE7E1] md:pt-0 md:pl-8">
        <h3 className="font-editorial text-[17px] font-semibold text-[#111111]">
          Start a Conversation
        </h3>

        <div className="mt-3 space-y-3">
          {/* 3 Clickable Topic Pills */}
          <div
            role="group"
            aria-label="Conversation topic"
            className="flex flex-wrap gap-2"
          >
            {TOPICS.map((item) => {
              const active = topic === item
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(item)}
                  className={[
                    'cursor-pointer rounded-[6px] border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                    active
                      ? 'border-[#1B4332] bg-[#EEF4F0] text-[#1B4332]'
                      : 'border-[#D6D3CD] bg-[#FFFFFF] text-[#4A4843] hover:border-[#1B4332] hover:text-[#111111]',
                  ].join(' ')}
                >
                  {item}
                </button>
              )
            })}
          </div>

          {/* Message Textarea (3 rows tall) */}
          <div>
            <label className="sr-only">Message</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a short note about a role, collaboration, or feedback."
              className="w-full rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3 py-2 text-[13px] leading-relaxed text-[#111111] placeholder:text-[#9C9890]"
            />
          </div>

          {/* Forest Green Draft Email CTA */}
          <a
            href={mailtoHref}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-[#1B4332] bg-[#1B4332] px-4 py-2.5 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#143326]"
          >
            <span>Draft Email</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.85} />
          </a>

          <p className="text-center text-[11.5px] text-[#6E6B64]">
            Opens in your email app · Nothing is stored here
          </p>
        </div>
      </div>
    </div>
  )
}
