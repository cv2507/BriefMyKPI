import type { VercelRequest, VercelResponse } from '@vercel/node'
import { GoogleGenAI, Type } from '@google/genai'

interface IncomingKpi {
  name: string
  value: string
}

interface IncomingBriefRequest {
  cadence: 'Weekly' | 'Monthly'
  industry: string
  period?: string
  context?: string
  kpis: IncomingKpi[]
}

interface AudienceOutput {
  bullets: [string, string, string]
  blindSpot: string
}

interface BriefResponsePayload {
  executive: AudienceOutput
  product: AudienceOutput
  operations: AudienceOutput
}

const SYSTEM_INSTRUCTION = [
  'You are an editorial executive briefing writer for BriefMyKPI.',
  'Write crisp, natural, human prose tailored separately to three audiences:',
  '- Executive: business impact, risk tradeoffs, and strategic decision.',
  '- Product: user or feature drivers, friction points, and roadmap implications.',
  '- Operations: workflow bottlenecks, capacity, staffing, and immediate execution.',
  'Strict rules:',
  '1. Return strictly valid JSON matching the provided schema.',
  '2. Provide exactly 3 concise bullet points per audience (1 to 2 sentences each) and 1 sharp, specific Blind-Spot Check question per audience.',
  '3. Wrap only 1 to 2 high-signal anchors per bullet in **bold** (key numbers or shifts, plus the single core takeaway or recommended action). Keep most of each sentence regular weight.',
  '4. Never use en-dashes or em-dashes anywhere. Use commas, periods, colons, or the word "to".',
  '5. Never use the word "calm" or "calmly".',
  '6. Reference only the provided summary KPIs, cadence, industry, optional reporting period, and optional context. Never invent numbers, percentages, timeframes, or company names.',
].join('\n')

const AUDIENCE_SCHEMA = {
  type: Type.OBJECT,
  required: ['bullets', 'blindSpot'],
  properties: {
    bullets: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      minItems: 3,
      maxItems: 3,
    },
    blindSpot: {
      type: Type.STRING,
    },
  },
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: ['executive', 'product', 'operations'],
  properties: {
    executive: AUDIENCE_SCHEMA,
    product: AUDIENCE_SCHEMA,
    operations: AUDIENCE_SCHEMA,
  },
}

function sanitizeText(raw: string): string {
  return raw
    .replace(/\u2014/g, ', ')
    .replace(/\u2013/g, ' to ')
    .replace(/\bcalmly\b/gi, 'clearly')
    .replace(/\bcalm\b/gi, 'focused')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function normalizeAudience(value: unknown): AudienceOutput | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (!Array.isArray(record.bullets) || record.bullets.length !== 3) return null
  if (typeof record.blindSpot !== 'string') return null

  const cleanedBullets = record.bullets.map((b) =>
    typeof b === 'string' ? sanitizeText(b) : ''
  )
  if (cleanedBullets.some((b) => b.length === 0)) return null

  const cleanedBlindSpot = sanitizeText(record.blindSpot)
  if (!cleanedBlindSpot) return null

  return {
    bullets: [cleanedBullets[0], cleanedBullets[1], cleanedBullets[2]],
    blindSpot: cleanedBlindSpot,
  }
}

function validateRequestBody(body: unknown): IncomingBriefRequest | string {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object.'
  }

  const record = body as Record<string, unknown>
  const cadence = record.cadence
  if (cadence !== 'Weekly' && cadence !== 'Monthly') {
    return 'Field "cadence" must be "Weekly" or "Monthly".'
  }

  if (typeof record.industry !== 'string' || !record.industry.trim()) {
    return 'Field "industry" is required.'
  }

  const period =
    typeof record.period === 'string' ? record.period.trim() : undefined
  const context =
    typeof record.context === 'string' ? record.context.trim() : undefined

  if (!Array.isArray(record.kpis) || record.kpis.length < 3 || record.kpis.length > 5) {
    return 'Field "kpis" must contain 3 to 5 metric objects.'
  }

  const kpis: IncomingKpi[] = []
  for (const item of record.kpis) {
    if (!item || typeof item !== 'object') {
      return 'Each KPI entry must be an object with "name" and "value".'
    }
    const row = item as Record<string, unknown>
    const name = typeof row.name === 'string' ? row.name.trim() : ''
    const value = typeof row.value === 'string' ? row.value.trim() : ''
    if (!name || !value) {
      return 'Each KPI entry must include non-empty "name" and "value" strings.'
    }
    kpis.push({ name, value })
  }

  return {
    cadence,
    industry: record.industry.trim(),
    period,
    context,
    kpis,
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed. Use POST.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: 'GEMINI_API_KEY is not configured on the server.' })
  }

  let parsedBody: unknown = req.body
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody)
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' })
    }
  }

  const validated = validateRequestBody(parsedBody)
  if (typeof validated === 'string') {
    return res.status(400).json({ error: validated })
  }

  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
  const lines = [
    `Cadence: ${validated.cadence}`,
    `Industry: ${validated.industry}`,
  ]
  if (validated.period) {
    lines.push(`Reporting Period: ${validated.period}`)
  }
  if (validated.context) {
    lines.push(`Optional Context: ${validated.context}`)
  }
  lines.push('Summary KPIs:')
  for (const kpi of validated.kpis) {
    lines.push(`- ${kpi.name}: ${kpi.value}`)
  }

  const prompt = [
    'Generate a tailored brief for Executive, Product, and Operations audiences using only the summary inputs below.',
    '',
    ...lines,
  ].join('\n')

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    })

    const rawText = response.text
    if (!rawText) {
      return res
        .status(502)
        .json({ error: 'Gemini returned an empty response.' })
    }

    const json = JSON.parse(rawText) as Record<string, unknown>
    const executive = normalizeAudience(json.executive)
    const product = normalizeAudience(json.product)
    const operations = normalizeAudience(json.operations)

    if (!executive || !product || !operations) {
      return res
        .status(502)
        .json({ error: 'Gemini returned an unexpected brief format.' })
    }

    const payload: BriefResponsePayload = {
      executive,
      product,
      operations,
    }

    return res.status(200).json(payload)
  } catch {
    return res.status(502).json({
      error: 'Unable to generate brief from Gemini right now. Please try again.',
    })
  }
}
