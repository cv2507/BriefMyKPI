const LINKEDIN_URL =
  'https://www.linkedin.com/in/chanmoniratana-vornvann-23b8411a0'
const GITHUB_URL = 'https://github.com/cv2507/BriefMyKPI'

interface FooterProps {
  onOpenContact: () => void
}

export function Footer({ onOpenContact }: FooterProps) {
  return (
    <footer className="no-print mt-auto border-t border-[#D6D3CD] bg-[#F9F8F4]">
      <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        <p className="text-center text-[13px] leading-relaxed text-[#4A4843] sm:text-left">
          <span>
            Built by Chanmoniratana Vornvann (Anna / Ratana) • New York, NY
          </span>
          <span className="mx-2 text-[#B8B4AC]">|</span>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B4332] underline-offset-4 transition-colors hover:underline"
          >
            LinkedIn
          </a>
          <span className="mx-1.5 text-[#B8B4AC]">•</span>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B4332] underline-offset-4 transition-colors hover:underline"
          >
            GitHub
          </a>
          <span className="mx-1.5 text-[#B8B4AC]">•</span>
          <button
            type="button"
            onClick={onOpenContact}
            className="cursor-pointer bg-transparent p-0 text-[13px] text-[#1B4332] underline-offset-4 transition-colors hover:underline"
          >
            Contact &amp; Collaborate
          </button>
        </p>
      </div>
    </footer>
  )
}
