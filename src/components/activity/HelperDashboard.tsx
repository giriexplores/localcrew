import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  CircleX,
  Compass,
  Eye,
  Hourglass,
  IndianRupee,
  MapPin,
  Search,
  Send,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import RequestCard from '../requests/RequestCard'
import RequestDetailsModal from '../requests/RequestDetailsModal'
import SubmitOfferModal from '../requests/SubmitOfferModal'
import { getCategory } from '../../data/categories'
import { useAppContext } from '../../hooks/useAppContext'
import { useTabParam } from '../../hooks/useTabParam'
import { useToast } from '../../hooks/useToast'
import { OFFER_STATUSES } from '../../types'
import type { AssistanceRequest, Booking, Offer, OfferStatus, User } from '../../types'
import { compareNewest, compareSchedule, sumAgreedPrice } from '../../utils/activity'
import {
  formatINR,
  formatRelativeTime,
  formatShortDate,
  formatShortName,
  formatTime,
} from '../../utils/format'
import { getOfferEligibility } from '../../utils/offerEligibility'
import type { OfferEligibility } from '../../utils/offerEligibility'
import {
  ActivityTabs,
  EmptyState,
  PanelHeading,
  PriceComparisonText,
  SegmentedFilter,
  StatCard,
  TabPanel,
} from './ActivityUI'
import type { FilterOption, TabItem } from './ActivityUI'
import BookingCard from './BookingCard'
import { OfferStatusBadge } from './StatusBadges'
import { primaryButtonSm, secondaryButtonSm } from './styles'

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const HELPER_TABS = ['opportunities', 'offers', 'bookings'] as const
type HelperTab = (typeof HELPER_TABS)[number]

const TAB_PREFIX = 'helper-activity'

type OfferFilter = 'all' | OfferStatus

type ActiveModal =
  | { kind: 'details'; requestId: string }
  | { kind: 'offer'; requestId: string }
  | null

type OfferStatusCopy = {
  label: string
  note: string
  icon: LucideIcon
  noteClass: string
}

const OFFER_STATUS_COPY: Readonly<Record<OfferStatus, OfferStatusCopy>> = {
  pending: {
    label: 'Pending',
    note: 'Waiting for the customer to review your offer.',
    icon: Hourglass,
    noteClass: 'text-amber-700',
  },
  accepted: {
    label: 'Accepted',
    note: 'Accepted! This task is now in My Bookings.',
    icon: BadgeCheck,
    noteClass: 'text-success',
  },
  rejected: {
    label: 'Rejected',
    note: 'The customer chose another helper for this request.',
    icon: CircleX,
    noteClass: 'text-muted',
  },
}

/* ------------------------------------------------------------------ */
/* Offer card                                                          */
/* ------------------------------------------------------------------ */

type HelperOfferCardProps = {
  offer: Offer
  request: AssistanceRequest | undefined
  customer: User | undefined
  onViewRequest: (requestId: string) => void
  onViewBooking: () => void
}

function HelperOfferCard({ offer, request, customer, onViewRequest, onViewBooking }: HelperOfferCardProps) {
  const copy = OFFER_STATUS_COPY[offer.status]
  const StatusIcon = copy.icon
  const category = request ? getCategory(request.category) : undefined
  const CategoryIcon = category?.icon

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
            {CategoryIcon && <CategoryIcon className="size-3.5" aria-hidden="true" />}
            {category?.label ?? 'Request'}
          </p>
          <h3 className="mt-2 text-lg font-semibold leading-snug text-navy">
            {request?.title ?? 'Request no longer available'}
          </h3>
          {request && (
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden="true" />
                {request.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden="true" />
                {formatShortDate(request.date)} · {formatTime(request.time)}
              </span>
              <span>Customer: {customer ? formatShortName(customer.name) : 'Customer'}</span>
            </p>
          )}
        </div>
        <OfferStatusBadge status={offer.status} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="rounded-xl bg-surface p-4">
          <p className="text-xs font-medium text-muted">Your price</p>
          <p className="text-2xl font-bold tracking-tight text-navy">{formatINR(offer.proposedPrice)}</p>
          {request && (
            <PriceComparisonText price={offer.proposedPrice} budget={request.budget} className="mt-1 block" />
          )}
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Your introduction</h4>
          <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-ink">{offer.introduction}</p>
          <p className="mt-2 text-xs text-muted">Submitted {formatRelativeTime(offer.createdAt)}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className={`flex items-center gap-2 text-sm font-medium ${copy.noteClass}`}>
          <StatusIcon className="size-4 shrink-0" aria-hidden="true" />
          {copy.note}
        </p>
        <div className="flex flex-wrap gap-2">
          {request && (
            <button type="button" onClick={() => onViewRequest(request.id)} className={secondaryButtonSm}>
              <Eye className="size-4" aria-hidden="true" />
              View request
            </button>
          )}
          {offer.status === 'accepted' && (
            <button type="button" onClick={onViewBooking} className={primaryButtonSm}>
              View booking
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export default function HelperDashboard() {
  const { currentUser, requests, offers, bookings, getUserById, switchRole } = useAppContext()
  const { showToast } = useToast()
  const [activeTab, setTab] = useTabParam(HELPER_TABS, 'opportunities')

  const [offerFilter, setOfferFilter] = useState<OfferFilter>('all')
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)

  /* ----- Derived data (all from AppContext) ----- */

  const myOffers = useMemo(
    () => offers.filter((offer) => offer.helperId === currentUser.id).sort(compareNewest),
    [offers, currentUser.id],
  )

  const myOfferByRequest = useMemo(
    () => new Map(myOffers.map((offer) => [offer.requestId, offer] as const)),
    [myOffers],
  )

  const offerCountByRequest = useMemo(() => {
    const counts = new Map<string, number>()
    for (const offer of offers) counts.set(offer.requestId, (counts.get(offer.requestId) ?? 0) + 1)
    return counts
  }, [offers])

  const requestById = useMemo(
    () => new Map(requests.map((request) => [request.id, request] as const)),
    [requests],
  )

  const eligibilityFor = (request: AssistanceRequest): OfferEligibility =>
    getOfferEligibility(request, currentUser, myOfferByRequest.get(request.id))

  /** Open requests from other customers; ones you can still offer on come first, then soonest. */
  const opportunities = useMemo(
    () =>
      requests
        .filter((request) => request.status === 'open' && request.customerId !== currentUser.id)
        .map((request) => ({
          request,
          eligibility: getOfferEligibility(request, currentUser, myOfferByRequest.get(request.id)),
        }))
        .sort(
          (a, b) =>
            Number(b.eligibility.kind === 'can-offer') - Number(a.eligibility.kind === 'can-offer') ||
            compareSchedule(a.request, b.request),
        ),
    [requests, currentUser, myOfferByRequest],
  )

  const myBookings = useMemo(
    () => bookings.filter((booking) => booking.helperId === currentUser.id).sort(compareNewest),
    [bookings, currentUser.id],
  )

  const activeBookings = myBookings.filter((booking) => booking.status === 'confirmed')
  const completedBookings = myBookings.filter((booking) => booking.status === 'completed')
  const canOfferCount = opportunities.filter((item) => item.eligibility.kind === 'can-offer').length
  const pendingOffers = myOffers.filter((offer) => offer.status === 'pending').length
  const earned = sumAgreedPrice(completedBookings)

  const visibleOffers = offerFilter === 'all' ? myOffers : myOffers.filter((offer) => offer.status === offerFilter)

  const offerFilterOptions: readonly FilterOption<OfferFilter>[] = [
    { value: 'all', label: 'All', count: myOffers.length },
    ...OFFER_STATUSES.map((status) => ({
      value: status,
      label: OFFER_STATUS_COPY[status].label,
      count: myOffers.filter((offer) => offer.status === status).length,
    })),
  ]

  const tabs: readonly TabItem<HelperTab>[] = [
    { id: 'opportunities', label: 'Available Opportunities', icon: Compass, count: canOfferCount },
    { id: 'offers', label: 'My Offers', icon: Send, count: pendingOffers },
    { id: 'bookings', label: 'My Bookings', icon: CalendarCheck, count: activeBookings.length },
  ]

  /* ----- Modals (reuse the marketplace components) ----- */

  const activeRequest = activeModal ? requestById.get(activeModal.requestId) : undefined
  const openDetails = (requestId: string): void => setActiveModal({ kind: 'details', requestId })
  const openOffer = (requestId: string): void => setActiveModal({ kind: 'offer', requestId })
  const closeModal = (): void => setActiveModal(null)
  const keepHelperRole = (): void => switchRole('helper')

  const handleOfferSubmitted = (offer: Offer): void => {
    const request = requestById.get(offer.requestId)
    setActiveModal(null)
    showToast({
      variant: 'success',
      title: 'Offer submitted',
      description: request
        ? `Your offer of ${formatINR(offer.proposedPrice)} for "${request.title}" was sent to the customer.`
        : `Your offer of ${formatINR(offer.proposedPrice)} was sent to the customer.`,
    })
  }

  const renderBookings = (list: readonly Booking[]) => (
    <ul className="space-y-4">
      {list.map((booking) => (
        <li key={booking.id} className="animate-fade-up">
          <BookingCard
            booking={booking}
            request={requestById.get(booking.requestId)}
            counterpart={getUserById(booking.customerId)}
            perspective="helper"
          />
        </li>
      ))}
    </ul>
  )

  /* ----- Render ----- */

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Compass} label="New opportunities" value={canOfferCount} hint={`${opportunities.length} open requests`} tone="navy" />
        <StatCard icon={Send} label="Pending offers" value={pendingOffers} hint={`${myOffers.length} submitted in total`} tone="amber" />
        <StatCard icon={CalendarCheck} label="Active bookings" value={activeBookings.length} hint={`${completedBookings.length} completed`} tone="brand" />
        <StatCard icon={IndianRupee} label="Earned" value={formatINR(earned)} hint="From completed bookings" tone="success" />
      </dl>

      <div className="space-y-6">
        <ActivityTabs label="Helper activity" idPrefix={TAB_PREFIX} tabs={tabs} active={activeTab} onChange={(tab) => setTab(tab)} />

        {/* ---------- Available Opportunities ---------- */}
        {activeTab === 'opportunities' && (
          <TabPanel idPrefix={TAB_PREFIX} tabId="opportunities">
            <PanelHeading
              title="Available Opportunities"
              description="Open requests from customers. Ones you can still offer on are shown first, soonest date first."
              action={
                <Link to="/browse-requests" className={secondaryButtonSm}>
                  <Search className="size-4" aria-hidden="true" />
                  Search & filter
                </Link>
              }
            />

            {opportunities.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No open requests right now"
                description="New requests appear here automatically as soon as customers post them."
              />
            ) : (
              <ul className="grid gap-5 md:grid-cols-2">
                {opportunities.map(({ request, eligibility }, index) => (
                  <li
                    key={request.id}
                    className="animate-fade-up"
                    style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                  >
                    <RequestCard
                      request={request}
                      customer={getUserById(request.customerId)}
                      offerCount={offerCountByRequest.get(request.id) ?? 0}
                      eligibility={eligibility}
                      onViewDetails={openDetails}
                      onSubmitOffer={openOffer}
                      onSwitchToHelper={keepHelperRole}
                    />
                  </li>
                ))}
              </ul>
            )}
          </TabPanel>
        )}

        {/* ---------- My Offers ---------- */}
        {activeTab === 'offers' && (
          <TabPanel idPrefix={TAB_PREFIX} tabId="offers">
            <PanelHeading
              title="My Offers"
              description="Every offer you have submitted and where it stands."
            />

            {myOffers.length === 0 ? (
              <EmptyState
                icon={Send}
                title="You haven't made any offers yet"
                description="Find a request that suits your skills and send the customer an offer."
                action={
                  <button type="button" onClick={() => setTab('opportunities')} className={primaryButtonSm}>
                    <Compass className="size-4" aria-hidden="true" />
                    Find opportunities
                  </button>
                }
              />
            ) : (
              <>
                <SegmentedFilter
                  label="Filter offers by status"
                  options={offerFilterOptions}
                  value={offerFilter}
                  onChange={setOfferFilter}
                />
                {visibleOffers.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      compact
                      icon={Send}
                      title="Nothing here"
                      description="You have no offers with this status."
                    />
                  </div>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {visibleOffers.map((offer) => {
                      const request = requestById.get(offer.requestId)
                      return (
                        <li key={offer.id} className="animate-fade-up">
                          <HelperOfferCard
                            offer={offer}
                            request={request}
                            customer={request ? getUserById(request.customerId) : undefined}
                            onViewRequest={openDetails}
                            onViewBooking={() => setTab('bookings')}
                          />
                        </li>
                      )
                    })}
                  </ul>
                )}
              </>
            )}
          </TabPanel>
        )}

        {/* ---------- My Bookings ---------- */}
        {activeTab === 'bookings' && (
          <TabPanel idPrefix={TAB_PREFIX} tabId="bookings">
            <PanelHeading
              title="My Bookings"
              description="Tasks customers have booked you for, with everything you need to know."
            />

            {myBookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No bookings yet"
                description="When a customer accepts one of your offers, the assignment will appear here."
                action={
                  <button type="button" onClick={() => setTab('opportunities')} className={primaryButtonSm}>
                    <Compass className="size-4" aria-hidden="true" />
                    Find opportunities
                  </button>
                }
              />
            ) : (
              <div className="space-y-10">
                <section aria-labelledby="helper-active-bookings">
                  <h3 id="helper-active-bookings" className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">
                    Confirmed assignments · {activeBookings.length}
                  </h3>
                  {activeBookings.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-line bg-white px-4 py-6 text-center text-sm text-muted">
                      No upcoming assignments right now.
                    </p>
                  ) : (
                    renderBookings(activeBookings)
                  )}
                </section>

                {completedBookings.length > 0 && (
                  <section aria-labelledby="helper-completed-bookings">
                    <h3 id="helper-completed-bookings" className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">
                      Completed · {completedBookings.length}
                    </h3>
                    {renderBookings(completedBookings)}
                  </section>
                )}
              </div>
            )}
          </TabPanel>
        )}
      </div>

      {activeModal?.kind === 'details' && activeRequest && (
        <RequestDetailsModal
          request={activeRequest}
          customer={getUserById(activeRequest.customerId)}
          offerCount={offerCountByRequest.get(activeRequest.id) ?? 0}
          eligibility={eligibilityFor(activeRequest)}
          onClose={closeModal}
          onSubmitOffer={() => openOffer(activeRequest.id)}
          onSwitchToHelper={keepHelperRole}
        />
      )}

      {activeModal?.kind === 'offer' && activeRequest && (
        <SubmitOfferModal
          key={activeRequest.id}
          request={activeRequest}
          customer={getUserById(activeRequest.customerId)}
          eligibility={eligibilityFor(activeRequest)}
          onClose={closeModal}
          onSubmitted={handleOfferSubmitted}
        />
      )}
    </div>
  )
}
