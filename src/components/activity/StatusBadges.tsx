import type { BookingStatus, OfferStatus } from '../../types'

type BadgeStyle = {
  label: string
  badgeClass: string
  dotClass: string
}

const OFFER_STYLES: Readonly<Record<OfferStatus, BadgeStyle>> = {
  pending: { label: 'Pending', badgeClass: 'bg-amber-50 text-amber-700', dotClass: 'bg-amber-500' },
  accepted: { label: 'Accepted', badgeClass: 'bg-success-soft text-success', dotClass: 'bg-success' },
  rejected: { label: 'Rejected', badgeClass: 'bg-slate-100 text-slate-600', dotClass: 'bg-slate-400' },
}

const BOOKING_STYLES: Readonly<Record<BookingStatus, BadgeStyle>> = {
  confirmed: { label: 'Confirmed', badgeClass: 'bg-brand-soft text-brand', dotClass: 'bg-brand' },
  completed: { label: 'Completed', badgeClass: 'bg-success-soft text-success', dotClass: 'bg-success' },
}

function Badge({ label, badgeClass, dotClass }: BadgeStyle) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}
    >
      <span className={`size-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {label}
    </span>
  )
}

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  return <Badge {...OFFER_STYLES[status]} />
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge {...BOOKING_STYLES[status]} />
}
