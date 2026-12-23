export interface PiiFinding {
  type: 'Email' | 'Phone or ID number' | 'Company name' | 'Confidential tag'
  count: number
}

export interface PiiScanResult {
  hasPii: boolean
  findings: PiiFinding[]
  summaryLabel: string
}

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi

// Matches candidate digit sequences of 7 to 15 digits with optional spaces, hyphens, dots, parentheses, or leading "+"
const PHONE_OR_ID_CANDIDATE_RE =
  /(?<!\w)(?:\+\s*)?(?:\(\d[\d\s().-]*\)|\d)[\d\s().-]{5,}\d(?!\w)/g

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// Leading filler words we do not want to treat as part of a company name
const LEADING_STOPWORDS_RE =
  /^(?:(?:call|email|text|contact|meet|meeting|review|brief|update|note|data|info|for|from|with|at|by|to|of|in|on|the|a|an|and|or|via|about|regarding|re)\s+)+/i

// Case-insensitive corporate words and standard abbreviations (longest/compound forms first)
const COMPANY_CI_SUFFIX = [
  // Compound / multi-word legal suffixes
  's\\.a\\.?\\s+de\\s+c\\.v\\.?',
  'sp\\.\\s*z\\s*o\\.o\\.?',
  'sdn\\.?\\s+bhd\\.?',
  'co\\.?\\s*,?\\s*ltd\\.?',
  'pte\\.?\\s*,?\\s*ltd\\.?',
  'pty\\.?\\s*,?\\s*ltd\\.?',
  'pvt\\.?\\s*,?\\s*ltd\\.?',
  // Dotted international forms
  's\\.a\\.r\\.l\\.?',
  'p\\.l\\.l\\.c\\.?',
  'l\\.l\\.c\\.?',
  'l\\.l\\.p\\.?',
  'p\\.l\\.c\\.?',
  's\\.a\\.s\\.?',
  's\\.r\\.l\\.?',
  's\\.p\\.a\\.?',
  's\\.r\\.o\\.?',
  'd\\.o\\.o\\.?',
  // Full corporate name endings
  'conglomerate',
  'incorporat(?:ed)?',
  'corporation',
  'partnership',
  'enterprises',
  'enterprise',
  'associates',
  'industries',
  'companies',
  'syndicate',
  'holdings',
  'holding',
  'partners',
  'ventures',
  'bancorp',
  'company',
  'limited',
  // Standard abbreviations (with or without trailing period)
  'pjsc\\.?',
  'cjsc\\.?',
  'pllc\\.?',
  'lllp\\.?',
  'sarl\\.?',
  'ltda\\.?',
  'gmbh\\.?',
  'co\\.(?=\\s|$|[,;:])',
  'corp\\.?',
  'inc\\.?',
  'llc\\.?',
  'llp\\.?',
  'ltd\\.?',
  'plc\\.?',
  'pte\\.?',
  'pty\\.?',
  'pvt\\.?',
  'bhd\\.?',
  'ulc\\.?',
  'sas\\.?',
  'srl\\.?',
  'spa\\.?',
  'kft\\.?',
  'zrt\\.?',
  'oyj\\.?',
  'pcl\\.?',
  'tbk\\.?',
  'jsc\\.?',
].join('|')

// Short international designators matched CASE-SENSITIVELY:
// either punctuated (S.A., A/S, B.V., L.P., etc.) OR uppercase after a name word (Acme SA, Nordic AB, etc.)
const COMPANY_SHORT_INTL_SUFFIX = [
  // Punctuated forms (dot-delimited or slash)
  'S\\.I\\.A\\.',
  'U\\.A\\.B\\.',
  'A\\/S',
  'S\\.A\\.',
  'A\\.G\\.',
  'B\\.V\\.',
  'N\\.V\\.',
  'S\\.L\\.',
  'L\\.P\\.',
  'P\\.C\\.',
  'P\\.A\\.',
  'A\\.B\\.',
  'K\\.K\\.',
  'G\\.K\\.',
  'O\\.Y\\.',
  // Uppercase-only unpunctuated forms (avoids colliding with lowercase English words like "as", "in", "on")
  'SIA',
  'UAB',
  'SA',
  'AG',
  'BV',
  'NV',
  'SL',
  'LP',
  'PC',
  'PA',
  'AB',
  'KK',
  'GK',
  'OY',
].join('|')

// Preceding 1 to 4 company-name words
const NAME_WORDS_CI = "([A-Za-z0-9&'\\-]+(?:\\s+[A-Za-z0-9&'\\-]+){0,3})"
// Require name words for short intl designators to start with a letter/digit and have at least one real token
const COMPANY_CI_RE = new RegExp(
  `(?<![\\w&])${NAME_WORDS_CI}\\s*,?\\s*(?:${COMPANY_CI_SUFFIX})(?![A-Za-z0-9])`,
  'gi'
)

const COMPANY_SHORT_INTL_RE = new RegExp(
  `(?<![\\w&])${NAME_WORDS_CI}\\s*,?\\s*(?:${COMPANY_SHORT_INTL_SUFFIX})(?![A-Za-z0-9])`,
  'g'
)

// Ensure trailing lookahead doesn't require a word boundary after a period inside dotted abbreviations like "S.A."
const CONFIDENTIAL_RE =
  /\b(?:strictly\s+confidential|confidential|internal\s+only|non-disclosure(?:\s+agreement)?|nda)\b/gi

function isPhoneOrIdMatch(raw: string): boolean {
  const trimmed = raw.trim()
  if (ISO_DATE_RE.test(trimmed)) return false
  const digits = trimmed.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

function findPhoneOrIdMatches(text: string): string[] {
  const matches: string[] = []
  const re = new RegExp(PHONE_OR_ID_CANDIDATE_RE.source, PHONE_OR_ID_CANDIDATE_RE.flags)
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (isPhoneOrIdMatch(m[0])) {
      matches.push(m[0])
    }
  }
  return matches
}

function extractCompanySpan(fullMatch: string): string | null {
  const cleaned = fullMatch.replace(LEADING_STOPWORDS_RE, '').trim()
  const parts = cleaned.split(/\s+/)
  if (parts.length < 2) return null
  return cleaned
}

function findCompanyMatches(text: string): string[] {
  const matches: string[] = []
  let remainder = text

  // 1. Run case-insensitive corporate words & standard abbreviations first
  const ciRe = new RegExp(COMPANY_CI_RE.source, COMPANY_CI_RE.flags)
  remainder = remainder.replace(ciRe, (match) => {
    const span = extractCompanySpan(match)
    if (span) {
      matches.push(span)
      return ' '.repeat(match.length)
    }
    return match
  })

  // 2. Run case-sensitive short international designators on remaining text (prevents double counting)
  const intlRe = new RegExp(COMPANY_SHORT_INTL_RE.source, COMPANY_SHORT_INTL_RE.flags)
  let m: RegExpExecArray | null
  while ((m = intlRe.exec(remainder)) !== null) {
    const span = extractCompanySpan(m[0])
    if (span) matches.push(span)
  }

  return matches
}

function countRegexMatches(text: string, regex: RegExp): number {
  const fresh = new RegExp(regex.source, regex.flags)
  const found = text.match(fresh)
  return found ? found.length : 0
}

export function scanTextsForPii(texts: string[]): PiiScanResult {
  const combined = texts.join('\n')

  const emailCount = countRegexMatches(combined, EMAIL_RE)
  const withoutEmails = combined.replace(EMAIL_RE, ' ')
  const phoneOrIdMatches = findPhoneOrIdMatches(withoutEmails)
  const confCount = countRegexMatches(withoutEmails, CONFIDENTIAL_RE)
  // Strip confidential tags before scanning companies so "Internal only brief for Acme Corp." counts cleanly
  const withoutConf = withoutEmails.replace(CONFIDENTIAL_RE, ' ')
  const companyMatches = findCompanyMatches(withoutConf)

  const findings: PiiFinding[] = []
  if (emailCount > 0) {
    findings.push({ type: 'Email', count: emailCount })
  }
  if (phoneOrIdMatches.length > 0) {
    findings.push({ type: 'Phone or ID number', count: phoneOrIdMatches.length })
  }
  if (companyMatches.length > 0) {
    findings.push({ type: 'Company name', count: companyMatches.length })
  }
  if (confCount > 0) {
    findings.push({ type: 'Confidential tag', count: confCount })
  }

  const summaryLabel = findings
    .map((f) => `${f.type}${f.count > 1 ? ` (${f.count})` : ''}`)
    .join(', ')

  return {
    hasPii: findings.length > 0,
    findings,
    summaryLabel,
  }
}

export function stripPiiFromText(input: string): string {
  const check = scanTextsForPii([input])
  if (!check.hasPii) return input

  let result = input

  // 1. Strip emails
  result = result.replace(EMAIL_RE, '')

  // 2. Strip confidential / NDA / internal-only tags BEFORE company matching
  result = result.replace(CONFIDENTIAL_RE, '')

  // 3. Strip phone and ID numbers (7 to 15 digits)
  result = result.replace(
    new RegExp(PHONE_OR_ID_CANDIDATE_RE.source, PHONE_OR_ID_CANDIDATE_RE.flags),
    (match) => (isPhoneOrIdMatch(match) ? '' : match)
  )

  // 4. Strip case-insensitive company names & full legal words
  result = result.replace(
    new RegExp(COMPANY_CI_RE.source, COMPANY_CI_RE.flags),
    (match) => {
      const span = extractCompanySpan(match)
      if (!span) return match
      const idx = match.lastIndexOf(span)
      if (idx === -1) return ''
      return match.slice(0, idx)
    }
  )

  // 5. Strip short international designators (punctuated or uppercase)
  result = result.replace(
    new RegExp(COMPANY_SHORT_INTL_RE.source, COMPANY_SHORT_INTL_RE.flags),
    (match) => {
      const span = extractCompanySpan(match)
      if (!span) return match
      const idx = match.lastIndexOf(span)
      if (idx === -1) return ''
      return match.slice(0, idx)
    }
  )

  // 6. Tidy leftover punctuation and double spaces without altering clean KPI figures
  return result
    .replace(/\b(?:SSN|ID|Tel|Phone)\s*[:#]?\s*(?=$|[,.;:!?]|\s{2})/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,;:])\s*([,;:])/g, '$1')
    .replace(/^[\s,;:\u2013\u2014]+|[\s,;:\u2013\u2014]+$/g, '')
    .trim()
}
