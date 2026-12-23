import type {
  BriefDocument,
  EvaluatedMetric,
  KpiMetric,
  MetricStatus,
  MetricUnit,
} from '../types/kpi'

export const UNIT_LABELS: Record<MetricUnit, string> = {
  currency: '$ (exact)',
  currency_k: '$K',
  currency_m: '$M',
  percent: '%',
  number: 'Count',
  days: 'Days',
  multiple: 'x',
}

export const STATUS_LABELS: Record<MetricStatus, string> = {
  on_track: 'On Track',
  watch: 'Watch',
  off_track: 'Off Track',
}

export function createId(prefix = 'kpi'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function formatMetricValue(value: number, unit: MetricUnit): string {
  if (!Number.isFinite(value)) return 'N/A'
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''

  switch (unit) {
    case 'currency':
      return `${sign}$${abs.toLocaleString('en-US', {
        minimumFractionDigits: abs < 100 && !Number.isInteger(abs) ? 2 : 0,
        maximumFractionDigits: abs < 100 ? 2 : 0,
      })}`
    case 'currency_k':
      return `${sign}$${abs.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      })}K`
    case 'currency_m':
      return `${sign}$${abs.toLocaleString('en-US', {
        minimumFractionDigits: abs < 10 ? 2 : 1,
        maximumFractionDigits: 2,
      })}M`
    case 'percent':
      return `${sign}${abs.toLocaleString('en-US', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })}%`
    case 'days':
      return `${sign}${abs.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(abs) ? 0 : 1,
        maximumFractionDigits: 1,
      })}d`
    case 'multiple':
      return `${sign}${abs.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}x`
    case 'number':
    default:
      return `${sign}${abs.toLocaleString('en-US', {
        minimumFractionDigits: Number.isInteger(abs) ? 0 : 1,
        maximumFractionDigits: 1,
      })}`
  }
}

export function formatDelta(
  actual: number,
  baseline: number,
  unit: MetricUnit
): string {
  if (!Number.isFinite(actual) || !Number.isFinite(baseline)) return 'N/A'
  const diff = actual - baseline
  if (Math.abs(diff) < 1e-9) return '0.0'
  const prefix = diff > 0 ? '+' : '−'
  const absDiff = Math.abs(diff)

  if (unit === 'percent') {
    return `${prefix}${absDiff.toFixed(1)} pp`
  }
  if (unit === 'days') {
    return `${prefix}${absDiff.toFixed(Number.isInteger(absDiff) ? 0 : 1)}d`
  }
  if (unit === 'multiple') {
    return `${prefix}${absDiff.toFixed(2)}x`
  }
  if (unit === 'currency_m') {
    return `${prefix}$${absDiff.toFixed(2)}M`
  }
  if (unit === 'currency_k') {
    return `${prefix}$${absDiff.toFixed(1)}K`
  }
  if (unit === 'currency') {
    return `${prefix}$${absDiff.toLocaleString('en-US', {
      maximumFractionDigits: absDiff < 100 ? 2 : 0,
    })}`
  }
  if (baseline !== 0) {
    const pct = (diff / Math.abs(baseline)) * 100
    return `${prefix}${Math.abs(pct).toFixed(1)}%`
  }
  return `${prefix}${absDiff.toLocaleString('en-US', { maximumFractionDigits: 1 })}`
}

export function formatPct(value: number | null, showSign = true): string {
  if (value === null || !Number.isFinite(value)) return 'N/A'
  if (Math.abs(value) < 0.05) return '0.0%'
  const sign = showSign ? (value > 0 ? '+' : '−') : value < 0 ? '−' : ''
  return `${sign}${Math.abs(value).toFixed(1)}%`
}

export function evaluateMetric(metric: KpiMetric): EvaluatedMetric {
  const { actual, target, prior, direction, statusOverride } = metric

  const varianceAbs = actual - target
  const variancePct =
    target !== 0 ? ((actual - target) / Math.abs(target)) * 100 : null

  const priorDeltaAbs = actual - prior
  const priorDeltaPct =
    prior !== 0 ? ((actual - prior) / Math.abs(prior)) * 100 : null

  let attainmentPct: number | null = null
  if (target !== 0) {
    if (direction === 'higher') {
      attainmentPct = (actual / target) * 100
    } else {
      // Lower is better: meeting target = 100%; lower than target > 100%
      attainmentPct = actual > 0 ? (target / actual) * 100 : 120
    }
  }

  const isFavorableVsTarget =
    direction === 'higher' ? actual >= target : actual <= target
  const isFavorableVsPrior =
    direction === 'higher' ? actual >= prior : actual <= prior

  // Deterministic thresholds:
  // On Track: meets or exceeds target (within 0.2% rounding tolerance)
  // Watch: within 8% unfavorable of target
  // Off Track: more than 8% unfavorable of target
  let computedStatus: MetricStatus = 'on_track'
  if (target !== 0) {
    const gapPct =
      direction === 'higher'
        ? ((target - actual) / Math.abs(target)) * 100
        : ((actual - target) / Math.abs(target)) * 100

    if (gapPct <= 0.2) {
      computedStatus = 'on_track'
    } else if (gapPct <= 8) {
      computedStatus = 'watch'
    } else {
      computedStatus = 'off_track'
    }
  } else {
    computedStatus = isFavorableVsTarget ? 'on_track' : 'off_track'
  }

  const isManualStatus = statusOverride !== 'auto'
  const effectiveStatus = isManualStatus ? statusOverride : computedStatus

  return {
    ...metric,
    computedStatus,
    effectiveStatus,
    varianceAbs,
    variancePct,
    priorDeltaAbs,
    priorDeltaPct,
    attainmentPct,
    isFavorableVsTarget,
    isFavorableVsPrior,
    isManualStatus,
  }
}

export interface BriefSummary {
  total: number
  onTrack: number
  watch: number
  offTrack: number
  avgAttainment: number | null
  headlineLead: string
  exceptionCallout: string
  highlights: EvaluatedMetric[]
  exceptions: EvaluatedMetric[]
}

export function summarizeBrief(
  brief: BriefDocument,
  evaluated: EvaluatedMetric[]
): BriefSummary {
  const total = evaluated.length
  const onTrack = evaluated.filter((m) => m.effectiveStatus === 'on_track').length
  const watch = evaluated.filter((m) => m.effectiveStatus === 'watch').length
  const offTrack = evaluated.filter((m) => m.effectiveStatus === 'off_track').length

  const validAttainments = evaluated
    .map((m) => m.attainmentPct)
    .filter((v): v is number => v !== null && Number.isFinite(v))

  const avgAttainment =
    validAttainments.length > 0
      ? validAttainments.reduce((acc, v) => acc + Math.min(v, 140), 0) /
        validAttainments.length
      : null

  const highlights = evaluated.filter((m) => m.effectiveStatus === 'on_track')
  const exceptions = evaluated.filter(
    (m) => m.effectiveStatus === 'off_track' || m.effectiveStatus === 'watch'
  )

  let headlineLead = 'Add one or more KPI rows to generate a structured briefing summary.'
  if (total > 0) {
    const pctOnTrack = Math.round((onTrack / total) * 100)
    if (offTrack === 0 && watch === 0) {
      headlineLead = `All ${total} tracked KPIs are meeting or exceeding plan for ${brief.period || 'the reporting period'}, indicating disciplined execution across the scorecard.`
    } else if (offTrack === 0) {
      headlineLead = `${onTrack} of ${total} KPIs (${pctOnTrack}%) are on track for ${brief.period || 'this period'}, with ${watch} metric${watch === 1 ? '' : 's'} flagged for watch monitoring and no off-track breaches.`
    } else {
      headlineLead = `${onTrack} of ${total} KPIs (${pctOnTrack}%) are on track for ${brief.period || 'this period'}. ${offTrack} metric${offTrack === 1 ? ' requires' : 's require'} immediate intervention${watch > 0 ? ` alongside ${watch} on watch` : ''}.`
    }
  }

  let exceptionCallout = ''
  if (offTrack > 0) {
    const first = evaluated.find((m) => m.effectiveStatus === 'off_track')
    const names = evaluated
      .filter((m) => m.effectiveStatus === 'off_track')
      .slice(0, 3)
      .map((m) => `${m.name} (${formatDelta(m.actual, m.target, m.unit)} vs. target)`)
      .join('; ')
    exceptionCallout = `Priority variance: ${names}.${first?.note ? ` Driver noted: ${first.note}` : ''}`
  } else if (watch > 0) {
    const names = evaluated
      .filter((m) => m.effectiveStatus === 'watch')
      .slice(0, 3)
      .map((m) => `${m.name} (${formatDelta(m.actual, m.target, m.unit)} vs. target)`)
      .join('; ')
    exceptionCallout = `Watchlist monitoring: ${names} sit within 8% of target and warrant targeted follow-through next cycle.`
  }

  return {
    total,
    onTrack,
    watch,
    offTrack,
    avgAttainment,
    headlineLead,
    exceptionCallout,
    highlights,
    exceptions,
  }
}

export function exportBriefToMarkdown(
  brief: BriefDocument,
  evaluated: EvaluatedMetric[],
  summary: BriefSummary
): string {
  const lines: string[] = []
  lines.push(`# ${brief.title || 'Untitled KPI Brief'}`)
  if (brief.subtitle) lines.push(`*${brief.subtitle}*`)
  lines.push('')
  lines.push(
    `**Period:** ${brief.period || 'N/A'} | **Audience:** ${brief.audience} | **Prepared by:** ${brief.owner || 'N/A'} | **Date:** ${brief.reportDate || 'N/A'}`
  )
  if (brief.organization) lines.push(`**Organization:** ${brief.organization}`)
  lines.push('')
  lines.push(`## Executive Summary`)
  lines.push(summary.headlineLead)
  if (brief.executiveNote.trim()) {
    lines.push('')
    lines.push(brief.executiveNote.trim())
  }
  lines.push('')
  lines.push(
    `Scorecard snapshot: **${summary.onTrack} On Track** · **${summary.watch} Watch** · **${summary.offTrack} Off Track**`
  )
  lines.push('')

  if (summary.exceptionCallout) {
    lines.push(`> **Attention:** ${summary.exceptionCallout}`)
    lines.push('')
  }

  lines.push(`## KPI Scorecard`)
  lines.push('')
  lines.push(`| Metric | Actual | Target | Variance | Prior | Status |`)
  lines.push(`| --- | ---: | ---: | ---: | ---: | --- |`)
  for (const m of evaluated) {
    lines.push(
      `| ${m.name} | ${formatMetricValue(m.actual, m.unit)} | ${formatMetricValue(m.target, m.unit)} | ${formatDelta(m.actual, m.target, m.unit)} | ${formatMetricValue(m.prior, m.unit)} | ${STATUS_LABELS[m.effectiveStatus]} |`
    )
  }

  const notes = evaluated.filter((m) => m.note.trim())
  if (notes.length > 0) {
    lines.push('')
    lines.push(`## Variance Notes`)
    for (const m of notes) {
      lines.push(`- **${m.name}** (${STATUS_LABELS[m.effectiveStatus]}): ${m.note.trim()}`)
    }
  }

  const decisions = brief.decisionsNeeded.filter((d) => d.trim())
  if (decisions.length > 0) {
    lines.push('')
    lines.push(`## Decisions & Next Steps`)
    decisions.forEach((d, idx) => {
      lines.push(`${idx + 1}. ${d.trim()}`)
    })
  }

  lines.push('')
  lines.push(`---`)
  lines.push(`Prepared with BriefMyKPI`)
  return lines.join('\n')
}

export function exportBriefToPlainText(
  brief: BriefDocument,
  evaluated: EvaluatedMetric[],
  summary: BriefSummary
): string {
  const lines: string[] = []
  lines.push((brief.title || 'UNTITLED KPI BRIEF').toUpperCase())
  if (brief.subtitle) lines.push(brief.subtitle)
  lines.push(
    `Period: ${brief.period || 'N/A'} | Audience: ${brief.audience} | Owner: ${brief.owner || 'N/A'} | Date: ${brief.reportDate || 'N/A'}`
  )
  lines.push('')
  lines.push('EXECUTIVE SUMMARY')
  lines.push(summary.headlineLead)
  if (brief.executiveNote.trim()) {
    lines.push(brief.executiveNote.trim())
  }
  lines.push(
    `Status: ${summary.onTrack} On Track | ${summary.watch} Watch | ${summary.offTrack} Off Track`
  )
  lines.push('')

  if (summary.exceptionCallout) {
    lines.push(`ATTENTION: ${summary.exceptionCallout}`)
    lines.push('')
  }

  lines.push('KPI SCORECARD')
  for (const m of evaluated) {
    lines.push(
      `- ${m.name}: ${formatMetricValue(m.actual, m.unit)} (Target ${formatMetricValue(m.target, m.unit)}, ${formatDelta(m.actual, m.target, m.unit)} vs target, Prior ${formatMetricValue(m.prior, m.unit)}) [${STATUS_LABELS[m.effectiveStatus]}]`
    )
    if (m.note.trim()) {
      lines.push(`  Note: ${m.note.trim()}`)
    }
  }

  const decisions = brief.decisionsNeeded.filter((d) => d.trim())
  if (decisions.length > 0) {
    lines.push('')
    lines.push('DECISIONS & NEXT STEPS')
    decisions.forEach((d, idx) => lines.push(`${idx + 1}. ${d.trim()}`))
  }

  return lines.join('\n')
}

function parseLooseNumber(raw: string): number {
  const cleaned = raw
    .trim()
    .replace(/[$,%xXdD\s]/g, '')
    .replace(/[MmKk]$/g, '')
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : 0
}

function inferUnit(rawSample: string): MetricUnit {
  const s = rawSample.trim()
  if (s.includes('%')) return 'percent'
  if (/^\$?\s*-?[\d.,]+\s*[Mm]$/.test(s)) return 'currency_m'
  if (/^\$?\s*-?[\d.,]+\s*[Kk]$/.test(s)) return 'currency_k'
  if (s.includes('$')) return 'currency'
  if (/[xX]$/.test(s)) return 'multiple'
  if (/d(ays?)?$/i.test(s)) return 'days'
  return 'number'
}

export function parseSpreadsheetRows(rawText: string): KpiMetric[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const results: KpiMetric[] = []

  for (const line of lines) {
    const delimiter = line.includes('\t') ? '\t' : ','
    const cells = line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''))
    if (cells.length < 2) continue

    // Skip likely header row
    if (
      /^(metric|kpi|name|indicator)/i.test(cells[0]) &&
      isNaN(parseLooseNumber(cells[1]))
    ) {
      continue
    }

    const name = cells[0] || 'Untitled Metric'
    const actualRaw = cells[1] ?? '0'
    const targetRaw = cells[2] ?? actualRaw
    const priorRaw = cells[3] ?? targetRaw
    const note = cells[4] ?? ''

    const unit = inferUnit(actualRaw)
    const lowerIsBetter = /churn|latency|wait|cost|cac|burn|defect|return|no-show|mttr|ticket/i.test(
      name
    )

    results.push({
      id: createId('kpi'),
      name,
      category: 'Imported',
      actual: parseLooseNumber(actualRaw),
      target: parseLooseNumber(targetRaw),
      prior: parseLooseNumber(priorRaw),
      unit,
      direction: lowerIsBetter ? 'lower' : 'higher',
      statusOverride: 'auto',
      note,
    })
  }

  return results
}
