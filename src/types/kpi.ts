export type MetricUnit = 'currency' | 'currency_m' | 'currency_k' | 'percent' | 'number' | 'days' | 'multiple'

export type MetricDirection = 'higher' | 'lower'

export type MetricStatus = 'on_track' | 'watch' | 'off_track'

export type AudienceType =
  | 'Executive Committee'
  | 'Board of Directors'
  | 'Product & Ops'
  | 'Investors'
  | 'Department All-Hands'

export interface KpiMetric {
  id: string
  name: string
  category: string
  actual: number
  target: number
  prior: number
  unit: MetricUnit
  direction: MetricDirection
  statusOverride: MetricStatus | 'auto'
  note: string
}

export interface BriefDocument {
  id: string
  title: string
  subtitle: string
  organization: string
  period: string
  reportDate: string
  audience: AudienceType
  owner: string
  objective: string
  executiveNote: string
  decisionsNeeded: string[]
  metrics: KpiMetric[]
}

export type ScenarioCategory = 'Revenue' | 'Operations' | 'Product' | 'Impact'

export interface BriefScenario {
  id: string
  category: ScenarioCategory
  label: string
  summary: string
  readingTime: string
  brief: BriefDocument
}

export interface EvaluatedMetric extends KpiMetric {
  computedStatus: MetricStatus
  effectiveStatus: MetricStatus
  varianceAbs: number
  variancePct: number | null
  priorDeltaAbs: number
  priorDeltaPct: number | null
  attainmentPct: number | null
  isFavorableVsTarget: boolean
  isFavorableVsPrior: boolean
  isManualStatus: boolean
}
