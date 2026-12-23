import { useEffect } from 'react'
import { X } from 'lucide-react'
import { ContactCollaborateContent } from './ContactCollaborateContent'

interface ContactModalProps {
  open: boolean
  onClose: () => void
}

export function ContactModal({ open, onClose }: ContactModalProps) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-[820px] overflow-y-auto rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF]"
      >
        {/* Top Forest Green accent bar */}
        <div className="h-[3px] w-full bg-[#1B4332]" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE7E1] px-6 py-4 sm:px-7">
          <h2
            id="contact-modal-title"
            className="font-editorial text-[22px] font-semibold text-[#111111]"
          >
            Contact &amp; Collaborate
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#6E6B64] transition-colors hover:bg-[#F9F8F4] hover:text-[#111111]"
          >
            <X className="h-4 w-4" strokeWidth={1.85} />
          </button>
        </div>

        {/* Shared 2-column content */}
        <div className="p-6 sm:p-7">
          <ContactCollaborateContent />
        </div>
      </div>
    </div>
  )
}
