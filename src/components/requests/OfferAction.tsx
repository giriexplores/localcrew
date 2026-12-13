import { BadgeCheck, CircleCheck, CircleX, HandHelping, Lock, Send, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { OfferStatus } from '../../types'
import type { OfferEligibility } from '../../utils/offerEligibility'

type StaticEligibility = Exclude<OfferEligibility, { kind: 'can-offer' | 'not-helper' }>

type StaticState = {
  label: string
  title: string
  icon: LucideIcon
  className: string
}

const OFFER_STATES: Readonly<Record<OfferStatus, StaticState>> = {
  pending: {
    label: 'Offer sent',
    title: 'Your offer is waiting for the customer',
    icon: CircleCheck,
    className: 'border-success/20 bg-success-soft text-success',
  },
  accepted: {
    label: 'Offer accepted',
    title: 'The customer accepted your offer',
    icon: BadgeCheck,
    className: 'border-brand/20 bg-brand-soft text-brand',
  },
  rejected: {
    label: 'Not selected',
    title: 'The customer chose another helper',
    icon: CircleX,
    className: 'border-line bg-surface text-muted',
  },
}

function getStaticState(eligibility: StaticEligibility): StaticState {
  switch (eligibility.kind) {
    case 'own-request':
      return {
        label: 'Your request',
        title: 'You cannot make an offer on your own request',
        icon: UserRound,
        className: 'border-line bg-surface text-muted',
      }
    case 'already-offered':
      return OFFER_STATES[eligibility.offer.status]
    case 'not-open':
      return {
        label: eligibility.status === 'booked' ? 'Booked' : 'Completed',
        title: 'This request is no longer accepting offers',
        icon: Lock,
        className: 'border-line bg-surface text-muted',
      }
  }
}

const BASE_CLASS =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap'

type OfferActionProps = {
  eligibility: OfferEligibility
  onSubmitOffer: () => void
  onSwitchToHelper: () => void
  className?: string
}

export default function OfferAction({
  eligibility,
  onSubmitOffer,
  onSwitchToHelper,
  className = '',
}: OfferActionProps) {
  if (eligibility.kind === 'can-offer') {
    return (
      <button
        type="button"
        onClick={onSubmitOffer}
        className={`${BASE_CLASS} group bg-brand text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98] ${className}`}
      >
        <Send
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
        Submit Offer
      </button>
    )
  }

  if (eligibility.kind === 'not-helper') {
    return (
      <button
        type="button"
        onClick={onSwitchToHelper}
        title="Only helpers can submit offers"
        className={`${BASE_CLASS} border border-brand/25 bg-brand-soft text-brand transition-colors duration-200 hover:bg-brand hover:text-white ${className}`}
      >
        <HandHelping className="size-4" aria-hidden="true" />
        Switch to Helper
      </button>
    )
  }

  const state = getStaticState(eligibility)
  const Icon = state.icon

  return (
    <span title={state.title} className={`${BASE_CLASS} border ${state.className} ${className}`}>
      <Icon className="size-4" aria-hidden="true" />
      {state.label}
    </span>
  )
}
