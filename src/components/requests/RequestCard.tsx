import { CalendarDays, MapPin, MessageSquareText, Timer } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getCategory } from '../../data/categories'
import {
  formatDuration,
  formatINR,
  formatRelativeTime,
  formatShortDate,
  formatShortName,
  formatTime,
} from '../../utils/format'
import type { OfferEligibility } from '../../utils/offerEligibility'
import type { AssistanceRequest, User } from '../../types'
import OfferAction from './OfferAction'
import RequestStatusBadge from './RequestStatusBadge'

type RequestCardProps = {
  request: AssistanceRequest
  customer: User | undefined
  offerCount: number
  eligibility: OfferEligibility
  onViewDetails: (requestId: string) => void
  onSubmitOffer: (requestId: string) => void
  onSwitchToHelper: () => void
}

type MetaItem = {
  icon: LucideIcon
  label: string
  value: string
}

export default function RequestCard({
  request,
  customer,
  offerCount,
  eligibility,
  onViewDetails,
  onSubmitOffer,
  onSwitchToHelper,
}: RequestCardProps) {
  const category = getCategory(request.category)
  const CategoryIcon = category?.icon
  const isOwn = eligibility.kind === 'own-request'
  const titleId = `request-${request.id}-title`

  const meta: readonly MetaItem[] = [
    { icon: MapPin, label: 'Location', value: request.location },
    {
      icon: CalendarDays,
      label: 'Date and time',
      value: `${formatShortDate(request.date)} · ${formatTime(request.time)}`,
    },
    { icon: Timer, label: 'Duration', value: formatDuration(request.duration) },
    {
      icon: MessageSquareText,
      label: 'Offers',
      value: offerCount === 0 ? 'No offers yet' : `${offerCount} ${offerCount === 1 ? 'offer' : 'offers'}`,
    },
  ]

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-card-hover sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex min-w-0 items-center gap-2 rounded-full bg-brand-soft py-1 pl-1 pr-3 text-xs font-semibold text-navy">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-brand">
            {CategoryIcon && <CategoryIcon className="size-3.5" aria-hidden="true" />}
          </span>
          <span className="truncate">{category?.label ?? 'Other'}</span>
        </span>
        <RequestStatusBadge status={request.status} />
      </div>

      <h3 id={titleId} className="mt-4 line-clamp-2 text-lg font-semibold leading-snug text-navy">
        <button
          type="button"
          onClick={() => onViewDetails(request.id)}
          className="rounded text-left transition-colors hover:text-brand"
        >
          {request.title}
        </button>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{request.description}</p>

      <dl className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
        {meta.map((item) => (
          <div key={item.label} className="flex min-w-0 items-center gap-2 text-muted">
            <item.icon className="size-4 shrink-0" aria-hidden="true" />
            <dt className="sr-only">{item.label}</dt>
            <dd className="truncate" title={item.value}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto">
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-line pt-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Customer budget</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-navy">
              {formatINR(request.budget)}
            </p>
          </div>
          <div className="flex min-w-0 items-center gap-2.5 text-right">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {isOwn ? 'You' : customer ? formatShortName(customer.name) : 'Customer'}
              </p>
              <p className="text-xs text-muted">{formatRelativeTime(request.createdAt)}</p>
            </div>
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-xs font-semibold text-white"
            >
              {customer?.avatar ?? '?'}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onViewDetails(request.id)}
            className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-surface"
          >
            View Details
          </button>
          <OfferAction
            eligibility={eligibility}
            onSubmitOffer={() => onSubmitOffer(request.id)}
            onSwitchToHelper={onSwitchToHelper}
            className="w-full"
          />
        </div>
      </div>
    </article>
  )
}
