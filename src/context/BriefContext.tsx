import React, { createContext, useContext, useState } from 'react'
import {
  getPresetById,
  type AudienceTab,
  type Cadence,
  type SummaryKpiRow,
} from '../data/presets'
import {
  synthesizeBriefSet,
  type SynthesizedBriefSet,
} from '../utils/briefSynthesis'
import type { BriefDocument } from '../types/kpi'
import { formatMetricValue } from '../utils/kpiMath'

let rowCounter = 100
function nextRowId(): string {
  rowCounter += 1
  return `row-${rowCounter}`
}

function makePresetRows(presetId: string): SummaryKpiRow[] {
  const preset = getPresetById(presetId)
  return preset.kpis.slice(0, 5).map((item) => ({
    id: nextRowId(),
    label: item.label,
    value: item.value,
  }))
}

function makeBlankRows(): SummaryKpiRow[] {
  return [
    { id: nextRowId(), label: '', value: '' },
    { id: nextRowId(), label: '', value: '' },
    { id: nextRowId(), label: '', value: '' },
  ]
}

const DEFAULT_PRESET_ID = 'fashion-apparel'
const DEFAULT_CADENCE: Cadence = 'Monthly'

const SCENARIO_TO_PRESET: Record<string, string> = {
  'scenario-saas-q4': 'saas-sales',
  'scenario-ecom-peak': 'ecommerce-retail',
  'scenario-reliability': 'operations-queues',
  'scenario-clinic': 'healthcare-clinics',
  'scenario-impact': 'nonprofit-education',
}

interface BriefContextValue {
  cadence: Cadence
  setCadence: (cadence: Cadence) => void
  selectedPresetId: string
  selectPreset: (presetId: string) => void
  kpis: SummaryKpiRow[]
  updateKpi: (id: string, patch: Partial<Pick<SummaryKpiRow, 'label' | 'value'>>) => void
  addKpiRow: () => void
  removeKpiRow: (id: string) => void
  reportingPeriod: string
  setReportingPeriod: (val: string) => void
  contextNote: string
  setContextNote: (val: string) => void
  setKpisDirect: (rows: SummaryKpiRow[]) => void
  audience: AudienceTab
  setAudience: (tab: AudienceTab) => void
  generatedBrief: SynthesizedBriefSet | null
  setGeneratedBriefDirect: (brief: SynthesizedBriefSet | null) => void
  generateBrief: () => void
  resetToNewBrief: () => void
  loadPresetScenario: (presetId: string, targetCadence: Cadence) => void
  loadScenarioBrief: (scenarioBrief: BriefDocument, label?: string) => void
}

const BriefContext = createContext<BriefContextValue | null>(null)

export function BriefProvider({ children }: { children: React.ReactNode }) {
  // Purely in-memory state: zero localStorage, zero persistence
  const initialRows = () => makePresetRows(DEFAULT_PRESET_ID)

  const [cadence, setCadenceState] = useState<Cadence>(DEFAULT_CADENCE)
  const [selectedPresetId, setSelectedPresetId] = useState<string>(DEFAULT_PRESET_ID)
  const [kpis, setKpis] = useState<SummaryKpiRow[]>(initialRows)
  const [reportingPeriod, setReportingPeriodState] = useState<string>('')
  const [contextNote, setContextNote] = useState<string>('')
  const [audience, setAudience] = useState<AudienceTab>('Executive')
  const [generatedBrief, setGeneratedBrief] = useState<SynthesizedBriefSet | null>(
    () =>
      synthesizeBriefSet(
        DEFAULT_CADENCE,
        DEFAULT_PRESET_ID,
        getPresetById(DEFAULT_PRESET_ID).kpis.map((k, idx) => ({
          id: `init-${idx}`,
          label: k.label,
          value: k.value,
        })),
        '',
        ''
      )
  )

  const setReportingPeriod = (val: string) => {
    setReportingPeriodState(val)
    setGeneratedBrief((prev) =>
      prev ? { ...prev, reportingPeriod: val.trim() } : prev
    )
  }

  const setCadence = (next: Cadence) => {
    setCadenceState(next)
    setGeneratedBrief((prev) =>
      prev ? { ...prev, cadence: next } : prev
    )
  }

  const selectPreset = (presetId: string) => {
    const preset = getPresetById(presetId)
    const rows = makePresetRows(presetId)
    setSelectedPresetId(preset.id)
    setKpis(rows)
    setReportingPeriodState('')
    setContextNote('')
    setGeneratedBrief(synthesizeBriefSet(cadence, preset.id, rows, '', ''))
  }

  const updateKpi = (
    id: string,
    patch: Partial<Pick<SummaryKpiRow, 'label' | 'value'>>
  ) => {
    setKpis((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  const addKpiRow = () => {
    setKpis((prev) => {
      if (prev.length >= 5) return prev
      return [...prev, { id: nextRowId(), label: '', value: '' }]
    })
  }

  const removeKpiRow = (id: string) => {
    setKpis((prev) => {
      if (prev.length <= 3) return prev
      return prev.filter((r) => r.id !== id)
    })
  }

  const generateBrief = () => {
    setGeneratedBrief(
      synthesizeBriefSet(
        cadence,
        selectedPresetId,
        kpis,
        contextNote,
        reportingPeriod
      )
    )
  }

  const resetToNewBrief = () => {
    setCadenceState(DEFAULT_CADENCE)
    setSelectedPresetId('custom-other')
    setKpis(makeBlankRows())
    setReportingPeriodState('')
    setContextNote('')
    setAudience('Executive')
    setGeneratedBrief(null)
  }

  const loadPresetScenario = (presetId: string, targetCadence: Cadence) => {
    const preset = getPresetById(presetId)
    const rows = makePresetRows(preset.id)
    setCadenceState(targetCadence)
    setSelectedPresetId(preset.id)
    setKpis(rows)
    setReportingPeriodState('')
    setContextNote('')
    setAudience('Executive')
    setGeneratedBrief(synthesizeBriefSet(targetCadence, preset.id, rows, '', ''))
  }

  const loadScenarioBrief = (scenarioBrief: BriefDocument, label?: string) => {
    const mappedPreset = SCENARIO_TO_PRESET[scenarioBrief.id] ?? 'custom-other'
    const mappedRows: SummaryKpiRow[] = scenarioBrief.metrics
      .slice(0, 5)
      .map((m) => ({
        id: nextRowId(),
        label: m.name,
        value: `${formatMetricValue(m.prior, m.unit)} -> ${formatMetricValue(m.actual, m.unit)}`,
      }))

    while (mappedRows.length < 3) {
      mappedRows.push({ id: nextRowId(), label: '', value: '' })
    }

    const nextCadence: Cadence = /week/i.test(scenarioBrief.period)
      ? 'Weekly'
      : 'Monthly'
    const nextContext = label ? scenarioBrief.subtitle : ''

    setCadenceState(nextCadence)
    setSelectedPresetId(mappedPreset)
    setKpis(mappedRows)
    setReportingPeriodState(scenarioBrief.period || '')
    setContextNote(nextContext)
    setAudience('Executive')
    setGeneratedBrief(
      synthesizeBriefSet(
        nextCadence,
        mappedPreset,
        mappedRows,
        nextContext,
        scenarioBrief.period || ''
      )
    )
  }

  return (
    <BriefContext.Provider
      value={{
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
        setKpisDirect: setKpis,
        audience,
        setAudience,
        generatedBrief,
        setGeneratedBriefDirect: setGeneratedBrief,
        generateBrief,
        resetToNewBrief,
        loadPresetScenario,
        loadScenarioBrief,
      }}
    >
      {children}
    </BriefContext.Provider>
  )
}

export function useBrief(): BriefContextValue {
  const ctx = useContext(BriefContext)
  if (!ctx) {
    throw new Error('useBrief must be used within BriefProvider')
  }
  return ctx
}
