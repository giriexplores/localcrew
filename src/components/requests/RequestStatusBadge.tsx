import type { RequestStatus } from '../../types'

type StatusStyle = {
  label: string
  badgeClass: string
  dotClass: string
}

export const REQUEST_STATUS_STYLES: Readonly<Record<RequestStatus, StatusStyle>> = {
  open: { label: 'Open', badgeClass: 'bg-success-soft text-success', dotClass: 'bg-success' },
  booked: { label: 'Booked', badgeClass: 'bg-brand-soft text-brand', dotClass: 'bg-brand' },
  completed: { label: 'Completed', badgeClass: 'bg-slate-100 text-slate-600', dotClass: 'bg-slate-400' },
}

type RequestStatusBadgeProps = {
  status: RequestStatus
}

export default function RequestStatusBadge({ status }: RequestStatusBadgeProps) {
  const style = REQUEST_STATUS_STYLES[status]

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.badgeClass}`}
    >
      <span className={`size-1.5 rounded-full ${style.dotClass}`} aria-hidden="true" />
      {style.label}
    </span>
  )
}
