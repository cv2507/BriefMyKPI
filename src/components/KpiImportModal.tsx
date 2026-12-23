import { useMemo, useState } from 'react'
import { FileSpreadsheet, X } from 'lucide-react'
import type { KpiMetric } from '../types/kpi'
import { formatMetricValue, parseSpreadsheetRows } from '../utils/kpiMath'

interface KpiImportModalProps {
  open: boolean
  onClose: () => void
  onImport: (rows: KpiMetric[]) => void
}

const SAMPLE_PASTE = `Metric, Actual, Target, Prior, Note
Net Revenue Retention, 117.2%, 115.0%, 114.6%, Strong enterprise expansion
Gross Margin, 79.4%, 80.0%, 78.9%, Temporary cloud migration costs
Support First Response, 2.4h, 2.0h, 2.8h, Improving week-over-week`

export function KpiImportModal({ open, onClose, onImport }: KpiImportModalProps) {
  const [rawText, setRawText] = useState('')

  const parsedRows = useMemo(() => parseSpreadsheetRows(rawText), [rawText])

  if (!open) return null

  const handleConfirm = () => {
    if (parsedRows.length === 0) return
    onImport(parsedRows)
    setRawText('')
    onClose()
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="editorial-card flex max-h-[88vh] w-full max-w-[640px] flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#D6D3CD] px-5 py-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#1B4332]" strokeWidth={1.75} />
            <h2
              id="import-modal-title"
              className="font-editorial text-[19px] font-semibold text-[#111111]"
            >
              Paste Spreadsheet Rows
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import dialog"
            className="cursor-pointer rounded-[4px] p-1 text-[#6E6B64] hover:bg-[#F9F8F4] hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <p className="text-[13px] leading-relaxed text-[#4A4843]">
            Paste CSV or tab-separated rows directly from Excel or Google Sheets.
            Expected column order:{' '}
            <span className="font-medium text-[#111111]">
              Metric, Actual, Target, Prior, Note (optional)
            </span>
            .
          </p>

          <div className="mt-3 flex items-center justify-between">
            <label
              htmlFor="csv-import-input"
              className="text-[11px] font-semibold tracking-[0.06em] text-[#6E6B64] uppercase"
            >
              Raw Rows
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_PASTE)}
              className="cursor-pointer text-[12px] font-medium text-[#1B4332] hover:underline"
            >
              Insert example rows
            </button>
          </div>

          <textarea
            id="csv-import-input"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={6}
            placeholder={SAMPLE_PASTE}
            className="mt-1.5 w-full rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] p-3 font-mono text-[12.5px] leading-relaxed text-[#111111] placeholder:text-[#9C9890]"
          />

          {parsedRows.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-[#1B4332] uppercase">
                Preview: {parsedRows.length} row{parsedRows.length === 1 ? '' : 's'} detected
              </div>
              <div className="overflow-x-auto rounded-[6px] border border-[#D6D3CD]">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#D6D3CD] bg-[#F9F8F4] text-[10.5px] font-semibold text-[#6E6B64] uppercase">
                      <th className="px-3 py-2">Metric</th>
                      <th className="px-2.5 py-2 text-right">Actual</th>
                      <th className="px-2.5 py-2 text-right">Target</th>
                      <th className="px-2.5 py-2 text-right">Prior</th>
                      <th className="px-3 py-2">Direction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.map((row) => (
                      <tr key={row.id} className="border-b border-[#ECEAE4] last:border-none">
                        <td className="px-3 py-2 font-medium text-[#111111]">
                          {row.name}
                        </td>
                        <td className="tabular px-2.5 py-2 text-right">
                          {formatMetricValue(row.actual, row.unit)}
                        </td>
                        <td className="tabular px-2.5 py-2 text-right text-[#4A4843]">
                          {formatMetricValue(row.target, row.unit)}
                        </td>
                        <td className="tabular px-2.5 py-2 text-right text-[#6E6B64]">
                          {formatMetricValue(row.prior, row.unit)}
                        </td>
                        <td className="px-3 py-2 text-[11.5px] text-[#6E6B64]">
                          {row.direction === 'lower' ? 'Lower better' : 'Higher better'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#D6D3CD] bg-[#F9F8F4] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[6px] border border-[#D6D3CD] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-medium text-[#4A4843] hover:text-[#111111]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={parsedRows.length === 0}
            className="cursor-pointer rounded-[6px] border border-[#1B4332] bg-[#1B4332] px-4 py-2 text-[13px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Append {parsedRows.length > 0 ? parsedRows.length : ''} Row
            {parsedRows.length === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </div>
  )
}
