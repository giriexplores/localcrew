import { CalendarDays, CircleCheck, Hash, Info, Mail, MapPin, StickyNote, Timer } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getCategory } from '../../data/categories'
import { formatBookingReference, formatTimestampDate } from '../../utils/activity'
import { formatDate, formatDuration, formatINR, formatRelativeTime, formatTime } from '../../utils/format'
import type { AssistanceRequest, Booking, User, UserRole } from '../../types'
import { Avatar } from './ActivityUI'
import { BookingStatusBadge } from './StatusBadges'
import { successButtonSm } from './styles'

type MetaItem = {
  icon: LucideIcon
  label: string
  value: string
}

type BookingCardProps = {
  booking: Booking
  request: AssistanceRequest | undefined
  /** The other party: the helper for customers, the customer for helpers. */
  counterpart: User | undefined
  perspective: UserRole
  /** Customers only: called when "Mark as completed" is clicked. */
  onMarkComplete?: (bookingId: string) => void
}

export default function BookingCard({
  booking,
  request,
  counterpart,
  perspective,
  onMarkComplete,
}: BookingCardProps) {
  const category = request ? getCategory(request.category) : undefined
  const CategoryIcon = category?.icon
  const isHelperView = perspective === 'helper'
  // Discriminated union: completedAt only exists on completed bookings.
  const completedAt = booking.status === 'completed' ? booking.completedAt : null

  const meta: readonly MetaItem[] = request
    ? [
        { icon: CalendarDays, label: 'Date and time', value: `${formatDate(request.date)} · ${formatTime(request.time)}` },
        { icon: MapPin, label: 'Location', value: request.location },
        { icon: Timer, label: 'Duration', value: formatDuration(request.duration) },
      ]
    : []

  return (
    <article
      className={[
        'overflow-hidden rounded-2xl border bg-white shadow-card',
        booking.status === 'confirmed' ? 'border-brand/25' : 'border-line',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface/70 px-5 py-3 sm:px-6">
        <p className="flex items-center gap-2 text-sm">
          <Hash className="size-4 text-muted" aria-hidden="true" />
          <span className="text-muted">Booking reference</span>
          <span className="font-mono font-semibold tracking-wide text-navy">
            {formatBookingReference(booking.id)}
          </span>
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">Booked {formatRelativeTime(booking.createdAt)}</span>
          <BookingStatusBadge status={booking.status} />
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
            {CategoryIcon && <CategoryIcon className="size-3.5" aria-hidden="true" />}
            {category?.label ?? 'Assistance'}
          </p>
          <h3 className="mt-2 text-lg font-semibold leading-snug text-navy">
            {request?.title ?? 'Request details unavailable'}
          </h3>
          {request && (
            <p
              className={[
                'mt-2 whitespace-pre-line text-sm leading-relaxed text-muted',
                isHelperView ? '' : 'line-clamp-2',
              ].join(' ')}
            >
              {request.description}
            </p>
          )}

          {meta.length > 0 && (
            <dl className="mt-4 grid gap-2.5 text-sm sm:grid-cols-3">
              {meta.map((item) => (
                <div key={item.label} className="flex min-w-0 items-start gap-2 text-ink">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                  <dt className="sr-only">{item.label}</dt>
                  <dd className="min-w-0 break-words">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {isHelperView && request?.additionalInstructions && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="flex items-center gap-1.5 font-semibold">
                <StickyNote className="size-4" aria-hidden="true" />
                Instructions from the customer
              </p>
              <p className="mt-1 whitespace-pre-line leading-relaxed">{request.additionalInstructions}</p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-line p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              {isHelperView ? 'Customer' : 'Your helper'}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar initials={counterpart?.avatar ?? '?'} className={isHelperView ? 'bg-navy' : 'bg-brand'} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">
                  {counterpart?.name ?? (isHelperView ? 'Mobicrew customer' : 'Mobicrew helper')}
                </p>
                <p className="truncate text-xs text-muted">
                  {isHelperView ? 'Customer' : 'Helper'} · {counterpart?.location ?? '—'}
                </p>
              </div>
            </div>
            {counterpart && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{counterpart.email}</span>
              </p>
            )}
          </div>

          <div className="rounded-xl bg-navy p-4 text-white">
            <p className="text-xs font-medium text-blue-100/80">Agreed price</p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight">{formatINR(booking.agreedPrice)}</p>
            {request && (
              <p className="mt-0.5 text-xs text-blue-100/70">Customer budget {formatINR(request.budget)}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {completedAt ? (
          <p className="flex items-center gap-2 text-sm font-medium text-success">
            <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
            Completed on {formatTimestampDate(completedAt)}
          </p>
        ) : (
          <p className="flex items-start gap-2 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {isHelperView
              ? 'The customer will mark this booking as completed once the task is done.'
              : 'Mark this booking as completed once your helper has finished the task.'}
          </p>
        )}

        {booking.status === 'confirmed' && !isHelperView && onMarkComplete && (
          <button type="button" onClick={() => onMarkComplete(booking.id)} className={successButtonSm}>
            <CircleCheck className="size-4" aria-hidden="true" />
            Mark as completed
          </button>
        )}
      </div>
    </article>
  )
}
