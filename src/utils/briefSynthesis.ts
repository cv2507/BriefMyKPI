import {
  getPresetById,
  type AudienceBriefContent,
  type AudienceTab,
  type Cadence,
  type SummaryKpiRow,
} from '../data/presets'
import { stripBoldMarkers } from '../components/RichBullet'

export interface SynthesizedBriefSet {
  cadence: Cadence
  presetId: string
  presetName: string
  reportingPeriod: string
  contextNote: string
  kpis: SummaryKpiRow[]
  byAudience: Record<AudienceTab, AudienceBriefContent>
}

function normalizeRowsMatchPreset(
  rows: SummaryKpiRow[],
  presetId: string
): boolean {
  const preset = getPresetById(presetId)
  if (rows.length !== preset.kpis.length) return false
  return rows.every((r, idx) => {
    const p = preset.kpis[idx]
    return (
      r.label.trim().toLowerCase() === p.label.trim().toLowerCase() &&
      r.value.trim().toLowerCase() === p.value.trim().toLowerCase()
    )
  })
}

function classifyMetricTone(value: string): 'up' | 'down' | 'shift' | 'neutral' {
  if (/->|→/.test(value)) return 'shift'
  if (/^\s*\+/.test(value)) return 'up'
  if (/^\s*[-−]/.test(value)) return 'down'
  return 'neutral'
}

export function synthesizeBriefSet(
  cadence: Cadence,
  presetId: string,
  kpis: SummaryKpiRow[],
  contextNote: string,
  reportingPeriod = ''
): SynthesizedBriefSet {
  const preset = getPresetById(presetId)
  const cleanRows = kpis.filter(
    (k) => k.label.trim().length > 0 || k.value.trim().length > 0
  )

  // Use curated editorial sample briefs when preset metrics match verbatim
  if (normalizeRowsMatchPreset(kpis, presetId)) {
    return {
      cadence,
      presetId: preset.id,
      presetName: preset.name,
      reportingPeriod: reportingPeriod.trim(),
      contextNote: contextNote.trim(),
      kpis: kpis.map((r) => ({ ...r })),
      byAudience: {
        Executive: {
          bullets: [...preset.sampleBriefs.Executive.bullets] as [string, string, string],
          blindSpot: preset.sampleBriefs.Executive.blindSpot,
        },
        Product: {
          bullets: [...preset.sampleBriefs.Product.bullets] as [string, string, string],
          blindSpot: preset.sampleBriefs.Product.blindSpot,
        },
        Operations: {
          bullets: [...preset.sampleBriefs.Operations.bullets] as [string, string, string],
          blindSpot: preset.sampleBriefs.Operations.blindSpot,
        },
      },
    }
  }

  // Synthesize crisp, human-readable 3-bullet briefs incorporating exact edited KPIs
  const periodWord = cadence.toLowerCase()
  const contextClause = contextNote.trim()
    ? ` for ${contextNote.trim()}`
    : ''

  const r1 = cleanRows[0] ?? { id: '1', label: 'Primary KPI', value: 'N/A' }
  const r2 = cleanRows[1] ?? { id: '2', label: 'Secondary KPI', value: 'N/A' }
  const r3 = cleanRows[2] ?? { id: '3', label: 'Supporting KPI', value: 'N/A' }
  const extras = cleanRows.slice(3)

  const extraText =
    extras.length > 0
      ? ` Supporting readings include ${extras
          .map((e) => `${e.label || 'Metric'} (${e.value || 'N/A'})`)
          .join(' and ')}.`
      : ''

  const shiftRow =
    cleanRows.find((r) => classifyMetricTone(r.value) === 'shift') ?? r2

  return {
    cadence,
    presetId: preset.id,
    presetName: preset.name,
    reportingPeriod: reportingPeriod.trim(),
    contextNote: contextNote.trim(),
    kpis: kpis.map((r) => ({ ...r })),
    byAudience: {
      Executive: {
        bullets: [
          `This ${periodWord} readout${contextClause} opens with ${r1.label} at **${r1.value}**, setting the pace for ${preset.name.toLowerCase()}.`,
          `${r2.label} moved to **${r2.value}** alongside ${r3.label} (**${r3.value}**), showing where growth or margin tradeoffs deserve attention.${extraText}`,
          `Next step: **assign one clear owner** to the biggest ${periodWord} shift (${shiftRow.label}: **${shiftRow.value}**) before locking next cycle priorities.`,
        ],
        blindSpot: `Check whether ${r1.label} (${r1.value}) and ${r2.label} (${r2.value}) reflect a real trend or a short-term ${periodWord} timing blip before changing targets.`,
      },
      Product: {
        bullets: [
          `User-facing signal${contextClause}: ${r1.label} sits at **${r1.value}**, paired with ${r3.label} at **${r3.value}**.`,
          `The move in ${shiftRow.label} (**${shiftRow.value}**) hints at friction in the core flow that is **worth breaking down by cohort**.${extraText}`,
          `**Run one focused ${periodWord} experiment** aimed directly at ${r2.label} before expanding roadmap scope.`,
        ],
        blindSpot: `Blended ${periodWord} numbers can hide differences between segments. Check how new and returning users compare on ${shiftRow.label} (${shiftRow.value}).`,
      },
      Operations: {
        bullets: [
          `Operational pace${contextClause} held ${r1.label} at **${r1.value}** and ${r3.label} at **${r3.value}** across this ${periodWord} window.`,
          `Watch ${shiftRow.label} (**${shiftRow.value}**) closely for **queue buildup, rework, or capacity strain** heading into next cycle.${extraText}`,
          `Keep **staffing and escalation plans anchored** around ${r2.label} until day-to-day variance settles back down.`,
        ],
        blindSpot: `Look past the ${periodWord} average on ${r1.label} (${r1.value}). Peak-hour backlogs or manual rework often stay hidden inside smooth totals.`,
      },
    },
  }
}

export function formatBriefPlainText(
  brief: SynthesizedBriefSet,
  audience: AudienceTab
): string {
  const content = brief.byAudience[audience]
  const activeKpis = brief.kpis.filter(
    (k) => k.label.trim().length > 0 || k.value.trim().length > 0
  )
  const kpiLine = activeKpis
    .map((k) => `${k.label.trim() || 'Metric'} (${k.value.trim() || 'N/A'})`)
    .join(' | ')

  const headerLines = [
    `${brief.cadence} ${audience} Brief: ${brief.presetName}`,
  ]
  if (brief.reportingPeriod.trim()) {
    headerLines.push(`Period: ${brief.reportingPeriod.trim()}`)
  }
  if (brief.contextNote.trim()) {
    headerLines.push(`Context: ${brief.contextNote.trim()}`)
  }
  if (kpiLine) {
    headerLines.push(`Summary KPIs: ${kpiLine}`)
  }

  return [
    headerLines.join('\n'),
    '',
    'Key Findings & Recommendations:',
    ...content.bullets.map((b) => `• ${stripBoldMarkers(b)}`),
    '',
    `Blind-Spot Check: ${content.blindSpot}`,
  ].join('\n')
}

export function formatBriefMarkdown(
  brief: SynthesizedBriefSet,
  audience: AudienceTab
): string {
  const content = brief.byAudience[audience]
  const activeKpis = brief.kpis.filter(
    (k) => k.label.trim().length > 0 || k.value.trim().length > 0
  )
  const kpiLine = activeKpis
    .map((k) => `${k.label.trim() || 'Metric'} (${k.value.trim() || 'N/A'})`)
    .join(' | ')

  const headerLines = [
    `### ${brief.cadence} ${audience} Brief: ${brief.presetName}`,
  ]
  if (brief.reportingPeriod.trim()) {
    headerLines.push(`**Period:** ${brief.reportingPeriod.trim()}`)
  }
  if (brief.contextNote.trim()) {
    headerLines.push(`**Context:** ${brief.contextNote.trim()}`)
  }
  if (kpiLine) {
    headerLines.push(`**Summary KPIs:** ${kpiLine}`)
  }

  return [
    headerLines.join('\n'),
    '',
    '**Key Findings & Recommendations:**',
    ...content.bullets.map((b) => `- ${b}`),
    '',
    `> **Blind-Spot Check:** ${content.blindSpot}`,
  ].join('\n')
}
