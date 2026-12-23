import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  FileCode2,
  Lock,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { useBrief } from '../context/BriefContext'
import {
  DROPDOWN_GROUPS,
  PRIMARY_PRESET_IDS,
  getPresetById,
  type AudienceTab,
  type Cadence,
} from '../data/presets'
import {
  formatBriefMarkdown,
  formatBriefPlainText,
} from '../utils/briefSynthesis'
import { scanTextsForPii, stripPiiFromText } from '../utils/piiScanner'
import { RichBullet } from '../components/RichBullet'
import { PrintExecutiveMemo } from '../components/PrintExecutiveMemo'

const AUDIENCE_TABS: AudienceTab[] = ['Executive', 'Product', 'Operations']
const CADENCE_OPTIONS: Cadence[] = ['Weekly', 'Monthly']

export function WorkspacePage() {
  const {
    cadence,
    setCadence,
    selectedPresetId,
    selectPreset,
    kpis,
    updateKpi,
    addKpiRow,
    removeKpiRow,
    reportingPeriod,
    setReportingPeriod,
    contextNote,
    setContextNote,
    setKpisDirect,
    audience,
    setAudience,
    generatedBrief,
    setGeneratedBriefDirect,
    generateBrief,
  } = useBrief()

  const [menuOpen, setMenuOpen] = useState(false)
  const [isSynthesizing, setIsSynthesizing] = useState(false)
  const [apiNotice, setApiNotice] = useState<string | null>(null)
  const [copyState, setCopyState] = useState<'none' | 'brief' | 'md'>('none')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const copyTimerRef = useRef<number | null>(null)

  const selectedPreset = useMemo(
    () => getPresetById(selectedPresetId),
    [selectedPresetId]
  )

  const isDropdownPresetActive = !PRIMARY_PRESET_IDS.includes(
    selectedPresetId as (typeof PRIMARY_PRESET_IDS)[number]
  )

  // Live client-side Automatic Privacy Check across reporting period, context, and KPI inputs
  const piiResult = useMemo(() => {
    const texts = [
      reportingPeriod,
      contextNote,
      ...kpis.map((k) => k.label),
      ...kpis.map((k) => k.value),
    ]
    return scanTextsForPii(texts)
  }, [reportingPeriod, contextNote, kpis])

  const handleStripPii = () => {
    setReportingPeriod(stripPiiFromText(reportingPeriod))
    setContextNote(stripPiiFromText(contextNote))
    setKpisDirect(
      kpis.map((row) => ({
        ...row,
        label: stripPiiFromText(row.label),
        value: stripPiiFromText(row.value),
      }))
    )
    setApiNotice(null)
  }

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return
    const handlePointer = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const filledKpis = useMemo(
    () =>
      kpis.filter(
        (k) => k.label.trim().length > 0 && k.value.trim().length > 0
      ),
    [kpis]
  )

  const hasAnyKpiInput = kpis.some(
    (k) => k.label.trim().length > 0 || k.value.trim().length > 0
  )

  const handleGenerate = async () => {
    // Run client-side Automatic Privacy Check first and block submission if sensitive text is present
    if (piiResult.hasPii) {
      setApiNotice(
        'Please clear the flagged private details above before generating a brief.'
      )
      return
    }

    if (filledKpis.length < 3) {
      setApiNotice(
        'Enter both a label and value for at least 3 KPIs before calling live AI generation.'
      )
      generateBrief()
      return
    }

    setApiNotice(null)
    setIsSynthesizing(true)

    try {
      const response = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cadence,
          industry: selectedPreset.name,
          period: reportingPeriod.trim() || undefined,
          context: contextNote.trim() || undefined,
          kpis: filledKpis.slice(0, 5).map((row) => ({
            name: row.label.trim(),
            value: row.value.trim(),
          })),
        }),
      })

      const contentType = response.headers.get('content-type') || ''
      const data = contentType.includes('application/json')
        ? ((await response.json()) as {
            error?: string
            executive?: { bullets: [string, string, string]; blindSpot: string }
            product?: { bullets: [string, string, string]; blindSpot: string }
            operations?: { bullets: [string, string, string]; blindSpot: string }
          })
        : null

      if (!response.ok || !data?.executive || !data?.product || !data?.operations) {
        // Keep preset/local brief working smoothly when /api/brief is unavailable (e.g., plain Vite dev 404)
        generateBrief()
        if (response.status === 404) {
          setApiNotice(
            'Live AI endpoint (/api/brief) is not running in plain local Vite dev. Showing the built-in preview brief.'
          )
        } else {
          setApiNotice(
            data?.error ||
              'Live AI generation is unavailable right now. Showing the built-in preview brief.'
          )
        }
        return
      }

      setGeneratedBriefDirect({
        cadence,
        presetId: selectedPreset.id,
        presetName: selectedPreset.name,
        reportingPeriod: reportingPeriod.trim(),
        contextNote: contextNote.trim(),
        kpis: kpis.map((r) => ({ ...r })),
        byAudience: {
          Executive: data.executive,
          Product: data.product,
          Operations: data.operations,
        },
      })
    } catch {
      generateBrief()
      setApiNotice(
        'Could not reach /api/brief. Showing the built-in preview brief instead.'
      )
    } finally {
      setIsSynthesizing(false)
    }
  }

  const handleCopyBrief = async (kind: 'brief' | 'md') => {
    if (!generatedBrief) return
    const payload =
      kind === 'brief'
        ? formatBriefPlainText(generatedBrief, audience)
        : formatBriefMarkdown(generatedBrief, audience)
    try {
      await navigator.clipboard.writeText(payload)
    } catch {
      // Fallback copy for restricted contexts
      const ta = document.createElement('textarea')
      ta.value = payload
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        // Ignore
      }
      document.body.removeChild(ta)
    }
    setCopyState(kind)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopyState('none'), 2000)
  }

  const activeAudienceContent = generatedBrief?.byAudience[audience] ?? null

  return (
    <div className="print-container mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Dedicated one-page Swiss Editorial Executive Memo for Print / PDF */}
      <PrintExecutiveMemo brief={generatedBrief} audience={audience} />

      {/* Clean 2-column layout (50/50 desktop, stacked mobile) directly below navbar */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 print:hidden">
        {/* LEFT CARD: 1. Enter Summary KPIs */}
        <section
          aria-labelledby="input-card-title"
          className="no-print editorial-card p-5 sm:p-6"
        >
          {/* Card Header + Compact Weekly | Monthly segmented toggle */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEAE4] pb-4">
            <div className="min-w-0">
              <h1
                id="input-card-title"
                className="font-editorial text-[22px] leading-[1.2] font-semibold text-[#111111]"
              >
                1. Enter Summary KPIs
              </h1>
              <p className="mt-1 text-[13px] text-[#6E6B64]">
                Configure your metrics to tailor the briefing synthesis
              </p>
            </div>

            {/* Compact Weekly | Monthly Toggle */}
            <div
              role="group"
              aria-label="Reporting cadence"
              className="inline-flex shrink-0 rounded-[6px] border border-[#D6D3CD] bg-[#F9F8F4] p-0.5"
            >
              {CADENCE_OPTIONS.map((opt) => {
                const active = cadence === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCadence(opt)}
                    className={[
                      'cursor-pointer rounded-[4px] px-3 py-1.5 text-[12px] font-medium transition-colors',
                      active
                        ? 'bg-[#1B4332] text-[#FFFFFF]'
                        : 'text-[#4A4843] hover:text-[#111111]',
                    ].join(' ')}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Preset Pills Row */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2">
              {PRIMARY_PRESET_IDS.map((id) => {
                const preset = getPresetById(id)
                const active = selectedPresetId === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      selectPreset(id)
                      setMenuOpen(false)
                    }}
                    className={[
                      'cursor-pointer rounded-[6px] border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                      active
                        ? 'border-[#1B4332] bg-[#EEF4F0] text-[#1B4332]'
                        : 'border-[#D6D3CD] bg-[#FFFFFF] text-[#4A4843] hover:border-[#1B4332] hover:text-[#111111]',
                    ].join(' ')}
                  >
                    {preset.name}
                  </button>
                )
              })}

              {/* 4th Pill: More Industries ▾ */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className={[
                    'inline-flex cursor-pointer items-center gap-1 rounded-[6px] border px-3 py-1.5 text-[12.5px] font-medium transition-colors',
                    isDropdownPresetActive || menuOpen
                      ? 'border-[#1B4332] bg-[#EEF4F0] text-[#1B4332]'
                      : 'border-[#D6D3CD] bg-[#FFFFFF] text-[#4A4843] hover:border-[#1B4332] hover:text-[#111111]',
                  ].join(' ')}
                >
                  <span>More Industries</span>
                  <ChevronDown
                    className={[
                      'h-3.5 w-3.5 transition-transform',
                      menuOpen ? 'rotate-180' : '',
                    ].join(' ')}
                    strokeWidth={1.75}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    aria-label="More industry presets"
                    className="absolute right-0 left-0 z-40 mt-1.5 max-h-[360px] w-[260px] overflow-y-auto rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] py-1.5 sm:left-auto"
                  >
                    {DROPDOWN_GROUPS.map((group) => (
                      <div key={group.heading} className="mb-1 last:mb-0">
                        <div className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-[0.09em] text-[#6E6B64] uppercase">
                          {group.heading}
                        </div>
                        {group.ids.map((id) => {
                          const preset = getPresetById(id)
                          const active = selectedPresetId === id
                          return (
                            <button
                              key={id}
                              role="menuitem"
                              type="button"
                              onClick={() => {
                                selectPreset(id)
                                setMenuOpen(false)
                              }}
                              className={[
                                'flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left text-[13px] transition-colors',
                                active
                                  ? 'bg-[#EEF4F0] font-medium text-[#1B4332]'
                                  : 'text-[#111111] hover:bg-[#F9F8F4]',
                              ].join(' ')}
                            >
                              <span>{preset.name}</span>
                              {active && (
                                <Check
                                  className="h-3.5 w-3.5 text-[#1B4332]"
                                  strokeWidth={2}
                                />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    ))}

                    <div className="my-1 border-t border-[#ECEAE4]" />

                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        selectPreset('custom-other')
                        setMenuOpen(false)
                      }}
                      className={[
                        'flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-[13px] font-medium transition-colors',
                        selectedPresetId === 'custom-other'
                          ? 'bg-[#EEF4F0] text-[#1B4332]'
                          : 'text-[#1B4332] hover:bg-[#F9F8F4]',
                      ].join(' ')}
                    >
                      <span>+ Custom / Other</span>
                      {selectedPresetId === 'custom-other' && (
                        <Check
                          className="h-3.5 w-3.5 text-[#1B4332]"
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {isDropdownPresetActive && (
              <p className="mt-2 text-[12px] text-[#6E6B64]">
                Active preset:{' '}
                <span className="font-medium text-[#1B4332]">
                  {selectedPreset.name}
                </span>
              </p>
            )}
          </div>

          {/* 3 to 5 Editable KPI Rows */}
          <div className="mt-5">
            <div className="mb-1.5 grid grid-cols-[1fr_140px_32px] items-center gap-2 px-0.5 text-[10.5px] font-semibold tracking-[0.07em] text-[#6E6B64] uppercase sm:grid-cols-[1fr_170px_34px]">
              <span>KPI Metric</span>
              <span>Value / Change</span>
              <span className="sr-only">Remove</span>
            </div>

            <div className="space-y-2">
              {kpis.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1fr_140px_32px] items-center gap-2 sm:grid-cols-[1fr_170px_34px]"
                >
                  <input
                    type="text"
                    aria-label={`KPI ${idx + 1} label`}
                    value={row.label}
                    onChange={(e) =>
                      updateKpi(row.id, { label: e.target.value })
                    }
                    placeholder={
                      idx === 0
                        ? 'e.g., Monthly Sell-Through'
                        : idx === 1
                          ? 'e.g., Return Rate'
                          : 'e.g., Repeat Buyers'
                    }
                    className="w-full rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3 py-2 text-[13.5px] text-[#111111] placeholder:text-[#9C9890]"
                  />
                  <input
                    type="text"
                    aria-label={`KPI ${idx + 1} value`}
                    value={row.value}
                    onChange={(e) =>
                      updateKpi(row.id, { value: e.target.value })
                    }
                    placeholder={
                      idx === 0 ? '78%' : idx === 1 ? '11% -> 14%' : '+16%'
                    }
                    className="tabular w-full rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3 py-2 text-[13.5px] font-medium text-[#111111] placeholder:font-normal placeholder:text-[#9C9890]"
                  />
                  <button
                    type="button"
                    onClick={() => removeKpiRow(row.id)}
                    disabled={kpis.length <= 3}
                    aria-label={`Remove KPI row ${idx + 1}`}
                    title={
                      kpis.length <= 3
                        ? 'Keep at least 3 KPI rows'
                        : 'Remove row'
                    }
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-transparent text-[#6E6B64] transition-colors hover:border-[#E9CFA0] hover:bg-[#FDF8EC] hover:text-[#B45309] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-transparent disabled:hover:bg-transparent disabled:hover:text-[#6E6B64]"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex items-center justify-between">
              <button
                type="button"
                onClick={addKpiRow}
                disabled={kpis.length >= 5}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-1 text-[12.5px] font-medium text-[#1B4332] transition-colors hover:bg-[#EEF4F0] disabled:cursor-not-allowed disabled:text-[#6E6B64] disabled:hover:bg-transparent"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Add KPI</span>
              </button>
              <span className="tabular text-[11.5px] text-[#6E6B64]">
                {kpis.length} of 5 rows (min 3)
              </span>
            </div>
          </div>

          {/* Optional Reporting Period Input */}
          <div className="mt-5">
            <label
              htmlFor="reporting-period"
              className="block text-[11px] font-semibold tracking-[0.06em] text-[#4A4843] uppercase"
            >
              Reporting Period (Optional)
            </label>
            <input
              id="reporting-period"
              type="text"
              value={reportingPeriod}
              onChange={(e) => setReportingPeriod(e.target.value)}
              placeholder={
                cadence === 'Weekly'
                  ? 'e.g., December 21 to 27, 2026'
                  : 'e.g., January 2026'
              }
              className="tabular mt-1.5 w-full rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3 py-2 text-[12.5px] text-[#111111] placeholder:text-[#9C9890] sm:text-[13px]"
            />
          </div>

          {/* Single-line Optional Context Input */}
          <div className="mt-4">
            <label
              htmlFor="business-context"
              className="block text-[11px] font-semibold tracking-[0.06em] text-[#4A4843] uppercase"
            >
              Business or Product Context (Optional)
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6B64]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id="business-context"
                type="text"
                value={contextNote}
                onChange={(e) => setContextNote(e.target.value)}
                placeholder="e.g., Airport customer desk or mobile checkout (no company names or private data)"
                className="w-full rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] py-2 pr-3 pl-9 text-[12.5px] text-[#111111] placeholder:text-[#9C9890] sm:text-[13px]"
              />
            </div>
          </div>

          {/* Automatic Privacy Check Warning Banner */}
          {piiResult.hasPii && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#E9CFA0] bg-[#FDF8EC] px-3.5 py-2.5 text-[#B45309]"
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                  strokeWidth={1.85}
                />
                <p className="text-[12.5px] leading-snug">
                  <strong className="font-semibold">
                    Possible private details found:
                  </strong>{' '}
                  {piiResult.summaryLabel}. Remove them locally before sharing.
                </p>
              </div>
              <button
                type="button"
                onClick={handleStripPii}
                className="shrink-0 cursor-pointer rounded-[6px] border border-[#B45309] bg-[#FFFFFF] px-2.5 py-1 text-[12px] font-semibold text-[#B45309] transition-colors hover:bg-[#B45309] hover:text-[#FFFFFF]"
              >
                Remove PII
              </button>
            </div>
          )}

          {/* Full-width Forest Green Generate Brief Button */}
          <div className="mt-6">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!hasAnyKpiInput || isSynthesizing}
              className="w-full cursor-pointer rounded-[6px] border border-[#1B4332] bg-[#1B4332] px-4 py-3 text-[14px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSynthesizing ? 'Generating Brief...' : 'Generate Brief'}
            </button>

            {apiNotice && (
              <p
                role="status"
                className="mt-2.5 rounded-[6px] border border-[#D6D3CD] bg-[#F9F8F4] px-3 py-2 text-[12px] leading-snug text-[#4A4843]"
              >
                {apiNotice}
              </p>
            )}

            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[12px] text-[#6E6B64]">
              <Lock className="h-3 w-3 text-[#6E6B64]" strokeWidth={1.75} />
              <span>Zero login · Nothing saved · Summary KPIs only</span>
            </p>
          </div>
        </section>

        {/* RIGHT CARD: 2. Your Weekly / Monthly Brief */}
        <section
          aria-labelledby="brief-card-title"
          className="print-only-brief editorial-card p-5 sm:p-6"
        >
          {/* Card Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEAE4] pb-4">
            <div>
              <h2
                id="brief-card-title"
                className="font-editorial text-[22px] leading-[1.2] font-semibold text-[#111111]"
              >
                {cadence === 'Weekly'
                  ? '2. Your Weekly Brief'
                  : '2. Your Monthly Brief'}
              </h2>
              <p className="mt-1 text-[13px] text-[#6E6B64]">
                Clear summary narrative ready for leadership review
              </p>
              {reportingPeriod.trim() && (
                <p className="tabular mt-1.5 text-[12px] font-medium text-[#1B4332]">
                  Period: {reportingPeriod.trim()}
                </p>
              )}
            </div>

            {generatedBrief && (
              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden rounded-[4px] border border-[#B7CEC1] bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-semibold text-[#1B4332] print:inline-block">
                  {audience}
                </span>
                <span className="no-print rounded-[4px] border border-[#D6D3CD] bg-[#F9F8F4] px-2 py-0.5 text-[11px] font-medium text-[#4A4843]">
                  {generatedBrief.presetName}
                </span>
              </div>
            )}
          </div>

          {/* Segmented Audience Toggle: Executive | Product | Operations */}
          <div className="no-print mt-4">
            <div
              role="tablist"
              aria-label="Brief audience perspective"
              className="grid w-full grid-cols-3 rounded-[6px] border border-[#D6D3CD] bg-[#F9F8F4] p-0.5"
            >
              {AUDIENCE_TABS.map((tab) => {
                const active = audience === tab
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setAudience(tab)}
                    className={[
                      'cursor-pointer rounded-[4px] py-2 text-[13px] font-medium transition-colors',
                      active
                        ? 'bg-[#1B4332] text-[#FFFFFF]'
                        : 'text-[#4A4843] hover:text-[#111111]',
                    ].join(' ')}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </div>

          {activeAudienceContent && generatedBrief ? (
            <>
              {/* Exactly 3 crisp bullet points */}
              <ul
                aria-label={`${audience} brief takeaways`}
                className="mt-6 space-y-4"
              >
                {activeAudienceContent.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-[14.5px] leading-[1.65] text-[#111111]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[9px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#1B4332]"
                    />
                    <RichBullet text={bullet} className="tabular" />
                  </li>
                ))}
              </ul>

              {/* Compact Action Button Row right below bullets */}
              <div className="no-print mt-6 flex flex-wrap items-center gap-2 border-t border-[#ECEAE4] pt-4">
                <button
                  type="button"
                  onClick={() => handleCopyBrief('brief')}
                  className={[
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border px-3.5 py-2 text-[12.5px] font-medium transition-colors',
                    copyState === 'brief'
                      ? 'border-[#1B4332] bg-[#EEF4F0] text-[#1B4332]'
                      : 'border-[#1B4332] bg-[#FFFFFF] text-[#1B4332] hover:bg-[#EEF4F0]',
                  ].join(' ')}
                >
                  {copyState === 'brief' ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Copy Brief</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyBrief('md')}
                  className={[
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border px-3 py-2 text-[12.5px] font-medium transition-colors',
                    copyState === 'md'
                      ? 'border-[#1B4332] bg-[#EEF4F0] text-[#1B4332]'
                      : 'border-[#D6D3CD] bg-[#FFFFFF] text-[#4A4843] hover:border-[#B8B4AC] hover:text-[#111111]',
                  ].join(' ')}
                >
                  {copyState === 'md' ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Markdown</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3 py-2 text-[12.5px] font-medium text-[#4A4843] transition-colors hover:border-[#B8B4AC] hover:text-[#111111]"
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Print / PDF</span>
                </button>
              </div>

              {/* Pale cream (#FDF8EC) Blind-Spot Check callout box */}
              <aside
                aria-label="Blind-Spot Check"
                className="mt-5 rounded-[6px] border border-[#E9CFA0] border-l-[3px] border-l-[#B45309] bg-[#FDF8EC] px-4 py-3.5"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                    strokeWidth={1.85}
                  />
                  <div>
                    <h3 className="text-[12px] font-semibold tracking-[0.06em] text-[#B45309] uppercase">
                      Blind-Spot Check
                    </h3>
                    <p className="tabular mt-1 text-[13.5px] leading-[1.6] text-[#854D0E]">
                      {activeAudienceContent.blindSpot}
                    </p>
                  </div>
                </div>
              </aside>
            </>
          ) : (
            <div className="mt-6 rounded-[6px] border border-dashed border-[#D6D3CD] bg-[#F9F8F4] px-5 py-12 text-center">
              <p className="font-editorial text-[17px] font-semibold text-[#111111]">
                Ready for your next {cadence.toLowerCase()} brief
              </p>
              <p className="mx-auto mt-1.5 max-w-[40ch] text-[13px] leading-relaxed text-[#6E6B64]">
                Pick an industry preset or enter 3 to 5 summary KPIs on the left,
                then click <strong className="text-[#111111]">Generate Brief</strong>.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
