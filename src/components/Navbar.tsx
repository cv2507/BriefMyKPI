import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Menu, RotateCcw, X } from 'lucide-react'
import { LogoMark } from './Logo'
import { useBrief } from '../context/BriefContext'

const NAV_ITEMS = [
  { to: '/', label: 'Workspace', end: true },
  { to: '/scenarios', label: 'Sample Scenarios', end: false },
  { to: '/how-it-works', label: 'How It Works', end: false },
  { to: '/about', label: 'About', end: false },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { resetToNewBrief } = useBrief()
  const navigate = useNavigate()

  const handleNewBrief = () => {
    resetToNewBrief()
    setMobileOpen(false)
    navigate('/')
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#D6D3CD] bg-[#F9F8F4]">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand: Logo 01A + exact 6px gap + serif wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex shrink-0 items-center gap-[6px] rounded-[4px] py-1 focus-visible:outline-2 focus-visible:outline-[#1B4332]"
          aria-label="BriefMyKPI home"
        >
          <LogoMark />
          <span className="font-editorial text-[21px] font-semibold leading-none tracking-[-0.02em] text-[#111111]">
            BriefMyKPI
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'relative py-5 text-[14px] font-medium transition-colors',
                  isActive
                    ? 'text-[#1B4332]'
                    : 'text-[#4A4843] hover:text-[#111111]',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#1B4332]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Outlined "New Brief" reset button, no login or profile icon */}
        <div className="hidden items-center md:flex">
          <button
            type="button"
            onClick={handleNewBrief}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#1B4332] bg-transparent px-3.5 py-2 text-[13px] font-medium text-[#1B4332] transition-colors hover:bg-[#EEF4F0]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>New Brief</span>
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex cursor-pointer items-center justify-center rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] p-2 text-[#111111] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D6D3CD] bg-[#FFFFFF] px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    'border-b border-[#ECEAE4] py-3 text-[14px] font-medium transition-colors',
                    isActive ? 'text-[#1B4332]' : 'text-[#4A4843]',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 pb-1">
              <button
                type="button"
                onClick={handleNewBrief}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[6px] border border-[#1B4332] bg-transparent px-3.5 py-2.5 text-[13px] font-medium text-[#1B4332] transition-colors hover:bg-[#EEF4F0]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>New Brief</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
