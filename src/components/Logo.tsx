interface LogoProps {
  className?: string
}

/**
 * Logo 01A:
 * 3 ascending vertical Forest Green bars,
 * a 2px horizontal gap (x: 14.5 → 16.5),
 * and 2 horizontal Forest Green lines.
 * viewBox 0 0 28 24
 */
export function LogoMark({ className = '' }: LogoProps) {
  return (
    <svg
      width="28"
      height="24"
      viewBox="0 0 28 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* 3 ascending vertical Forest Green bars */}
      <rect x="1" y="14" width="3.5" height="8" rx="0.5" fill="#1B4332" />
      <rect x="6" y="9" width="3.5" height="13" rx="0.5" fill="#1B4332" />
      <rect x="11" y="3" width="3.5" height="19" rx="0.5" fill="#1B4332" />
      {/* 2px horizontal gap from x=14.5 to x=16.5 */}
      {/* 2 horizontal Forest Green lines */}
      <rect x="16.5" y="8" width="10.5" height="2.4" rx="0.5" fill="#1B4332" />
      <rect x="16.5" y="14" width="10.5" height="2.4" rx="0.5" fill="#1B4332" />
    </svg>
  )
}
