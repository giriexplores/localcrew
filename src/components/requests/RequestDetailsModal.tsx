import {
  CalendarDays,
  Clock,
  HandHelping,
  Info,
  MapPin,
  MessageSquareText,
  StickyNote,
  Timer,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Modal from '../Modal'
import { getCategory } from '../../data/categories'
import {
  formatDate,
  formatDuration,
  formatINR,
  formatRelativeTime,
  formatShortName,
  formatTime,
} from '../../utils/format'
import { getEligibilityMessage } from '../../utils/offerEligibility'
import type { OfferEligibility } from '../../utils/offerEligibility'
import type { AssistanceRequest, OfferStatus, User } from '../../types'
import OfferAction from './OfferAction'
import RequestStatusBadge from './RequestStatusBadge'

type DetailItem = {
  icon: LucideIcon
  label: string
  value: string
}

const OFFER_STATUS_TEXT: Readonly<Record<OfferStatus, string>> = {
  pending: 'Waiting for the customer to respond',
  accepted: 'Accepted. You are booked for this task.',
  rejected: 'The customer chose another helper',
}

type RequestDetailsModalProps = {
  request: AssistanceRequest
  customer: User | undefined
  offerCount: number
  eligibility: OfferEligibility
  onClose: () => void
  onSubmitOffer: () => void
  onSwitchToHelper: () => void
}

export default function RequestDetailsModal({
  request,
  customer,
  offerCount,
  eligibility,
  onClose,
  onSubmitOffer,
  onSwitchToHelper,
}: RequestDetailsModalProps) {
  const category = getCategory(request.category)
  const CategoryIcon = category?.icon
  const isOwn = eligibility.kind === 'own-request'

  const details: readonly DetailItem[] = [
    { icon: MapPin, label: 'Location', value: request.location },
    { icon: CalendarDays, label: 'Preferred date', value: formatDate(request.date) },
    { icon: Clock, label: 'Preferred time', value: formatTime(request.time) },
    { icon: Timer, label: 'Expected duration', value: formatDuration(request.duration) },
    { icon: Wallet, label: 'Customer budget', value: formatINR(request.budget) },
    {
      icon: MessageSquareText,
      label: 'Offers received',
      value: offerCount === 0 ? 'No offers yet' : `${offerCount} ${offerCount === 1 ? 'offer' : 'offers'}`,
    },
  ]

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={request.title}
      description={`Posted ${formatRelativeTime(request.createdAt)}`}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-surface"
          >
            Close
          </button>
          <OfferAction
            eligibility={eligibility}
            onSubmitOffer={onSubmitOffer}
            onSwitchToHelper={onSwitchToHelper}
            className="sm:min-w-44"
          />
        </div>
      }
    >
      <div className="space-y-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft py-1 pl-1 pr-3 text-xs font-semibold text-navy">
            <span className="grid size-6 place-items-center rounded-full bg-white text-brand">
              {CategoryIcon && <CategoryIcon className="size-3.5" aria-hidden="true" />}
            </span>
            {category?.label ?? 'Other'}
          </span>
          <RequestStatusBadge status={request.status} />
        </div>

        <section>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">About this task</h3>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-ink">{request.description}</p>
        </section>

        <dl className="grid gap-3 sm:grid-cols-2">
          {details.map((item) => (
            <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-card">
                <item.icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted">{item.label}</dt>
                <dd className="mt-0.5 break-words text-sm font-semibold text-ink">{item.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <section>
          <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
            <StickyNote className="size-4" aria-hidden="true" />
            Additional instructions
          </h3>
          <p
            className={[
              'mt-2 whitespace-pre-line rounded-2xl border border-line p-4 text-sm leading-relaxed',
              request.additionalInstructions ? 'bg-white text-ink' : 'bg-surface italic text-muted',
            ].join(' ')}
          >
            {request.additionalInstructions || 'No additional instructions provided.'}
          </p>
        </section>

        <section className="flex items-center gap-4 rounded-2xl bg-surface p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-navy text-sm font-semibold text-white">
            {customer?.avatar ?? '?'}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Posted by</p>
            <p className="truncate font-semibold text-ink">
              {isOwn ? 'You' : customer ? formatShortName(customer.name) : 'Mobicrew customer'}
            </p>
            <p className="truncate text-sm text-muted">Customer · {customer?.location ?? request.location}</p>
          </div>
        </section>

        {eligibility.kind === 'already-offered' && (
          <section className="rounded-2xl border border-brand/15 bg-brand-soft/60 p-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold text-navy">Your offer</h3>
              <span className="text-xl font-bold tracking-tight text-navy">
                {formatINR(eligibility.offer.proposedPrice)}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-brand">
              {OFFER_STATUS_TEXT[eligibility.offer.status]}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink">{eligibility.offer.introduction}</p>
          </section>
        )}

        {(eligibility.kind === 'not-helper' ||
          eligibility.kind === 'own-request' ||
          eligibility.kind === 'not-open') && (
          <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-white p-4 text-sm leading-relaxed text-muted">
            {eligibility.kind === 'not-helper' ? (
              <HandHelping className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
            ) : (
              <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
            )}
            {getEligibilityMessage(eligibility)}
          </p>
        )}
      </div>
    </Modal>
  )
}
