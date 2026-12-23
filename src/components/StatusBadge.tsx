import type { MetricStatus } from '../types/kpi'
import { STATUS_LABELS } from '../utils/kpiMath'

interface StatusBadgeProps {
  status: MetricStatus
  compact?: boolean
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const styles: Record<MetricStatus, string> = {
    on_track: 'border-[#B7CEC1] bg-[#EEF4F0] text-[#1B4332]',
    watch: 'border-[#E9CFA0] bg-[#FDF8EC] text-[#B45309]',
    off_track: 'border-[#D9A78C] bg-[#FDF4EE] text-[#9A3412]',
  }

  const dotColors: Record<MetricStatus, string> = {
    on_track: 'bg-[#1B4332]',
    watch: 'bg-[#B45309]',
    off_track: 'bg-[#9A3412]',
  }

  return (
    <span
      className={[
        'inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border font-medium whitespace-nowrap',
        compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[12px]',
        styles[status],
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${dotColors[status]}`}
      />
      {STATUS_LABELS[status]}
    </span>
  )
}
