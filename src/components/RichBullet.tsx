import React from 'react'

/**
 * Safely strips **bold** markers for plain-text clipboard export.
 */
export function stripBoldMarkers(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1')
}

interface RichBulletProps {
  text: string
  className?: string
}

/**
 * Minimal, XSS-safe inline parser for **bold text** spans inside brief bullets.
 * Renders matched segments as crisp ink-black <strong> without raw asterisks or highlighter backgrounds.
 */
export function RichBullet({ text, className = '' }: RichBulletProps) {
  const segments = text.split(/(\*\*[^*]+\*\*)/g)

  return (
    <span className={className}>
      {segments.map((segment, idx) => {
        if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
          return (
            <strong
              key={idx}
              className="font-semibold text-[#111111]"
            >
              {segment.slice(2, -2)}
            </strong>
          )
        }
        return <React.Fragment key={idx}>{segment}</React.Fragment>
      })}
    </span>
  )
}
