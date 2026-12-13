import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  CircleCheck,
  CirclePlus,
  ClipboardList,
  Hourglass,
  IndianRupee,
  Inbox,
  ListFilter,
  MapPin,
  MessageSquareText,
  Timer,
  X,
} from 'lucide-react'
import ConfirmDialog from '../ConfirmDialog'
import RequestStatusBadge, { REQUEST_STATUS_STYLES } from '../requests/RequestStatusBadge'
import { getCategory } from '../../data/categories'
import { useAppContext } from '../../hooks/useAppContext'
import { useTabParam } from '../../hooks/useTabParam'
import { useToast } from '../../hooks/useToast'
import { REQUEST_STATUSES } from '../../types'
import type { AssistanceRequest, Booking, Offer, OfferStatus, RequestStatus, User } from '../../types'
import { compareNewest, formatBookingReference, sumAgreedPrice } from '../../utils/activity'
import { formatDuration, formatINR, formatRelativeTime, formatShortDate, formatTime } from '../../utils/format'
import {
  ActivityTabs,
  Avatar,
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
/* Constants & helpers                                                 */
/* ------------------------------------------------------------------ */

const CUSTOMER_TABS = ['requests', 'offers', 'bookings'] as const
type CustomerTab = (typeof CUSTOMER_TABS)[number]

const TAB_PREFIX = 'customer-activity'
/** Optional ?request=<id> to focus the Received Offers tab on one request. */
const REQUEST_PARAM = 'request'

type RequestStatusFilter = 'all' | RequestStatus

const OFFER_SORT_ORDER: Readonly<Record<OfferStatus, number>> = {
  accepted: 0,
  pending: 1,
  rejected: 2,
}

/** Accepted first, then pending (cheapest first), then rejected. */
function sortOffers(list: readonly Offer[]): Offer[] {
  return [...list].sort(
    (a, b) => OFFER_SORT_ORDER[a.status] - OFFER_SORT_ORDER[b.status] || a.proposedPrice - b.proposedPrice,
  )
}

function countPending(list: readonly Offer[]): number {
  return list.filter((offer) => offer.status === 'pending').length
}

function pluralize(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

/* ------------------------------------------------------------------ */
/* Request row                                                         */
/* ------------------------------------------------------------------ */

type RequestRowProps = {
  request: AssistanceRequest
  offers: readonly Offer[]
  onReviewOffers: (requestId: string) => void
  onViewBookings: () => void
}

function RequestRow({ request, offers, onReviewOffers, onViewBookings }: RequestRowProps) {
  const category = getCategory(request.category)
  const CategoryIcon = category?.icon
  const pending = countPending(offers)

  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
            {CategoryIcon && <CategoryIcon className="size-3.5" aria-hidden="true" />}
            {category?.label ?? 'Other'}
          </p>
          <h3 className="mt-2 text-lg font-semibold leading-snug text-navy">{request.title}</h3>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            <div className="flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <dt className="sr-only">Location</dt>
              <dd>{request.location}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              <dt className="sr-only">Date and time</dt>
              <dd>
                {formatShortDate(request.date)} · {formatTime(request.time)}
              </dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Timer className="size-4 shrink-0" aria-hidden="true" />
              <dt className="sr-only">Duration</dt>
              <dd>{formatDuration(request.duration)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
          <RequestStatusBadge status={request.status} />
          <div className="sm:text-right">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Budget</p>
            <p className="text-xl font-bold tracking-tight text-navy">{formatINR(request.budget)}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <MessageSquareText className="size-4" aria-hidden="true" />
          <span>
            <span className="font-semibold text-ink">{offers.length}</span>{' '}
            {offers.length === 1 ? 'offer' : 'offers'} received
          </span>
          {pending > 0 && request.status === 'open' && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
              {pending} awaiting review
            </span>
          )}
          <span className="text-xs text-slate-400">· Posted {formatRelativeTime(request.createdAt)}</span>
        </div>

        {request.status !== 'open' ? (
          <button type="button" onClick={onViewBookings} className={secondaryButtonSm}>
            View booking
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        ) : offers.length > 0 ? (
          <button type="button" onClick={() => onReviewOffers(request.id)} className={primaryButtonSm}>
            Review offers
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-sm text-muted">
            <Hourglass className="size-4" aria-hidden="true" />
            Waiting for helpers
          </span>
        )}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* Received offer card                                                 */
/* ------------------------------------------------------------------ */

type ReceivedOfferCardProps = {
  offer: Offer
  helper: User | undefined
  budget: number
  canAccept: boolean
  onAccept: (offerId: string) => void
}

function ReceivedOfferCard({ offer, helper, budget, canAccept, onAccept }: ReceivedOfferCardProps) {
  return (
    <article
      className={[
        'flex h-full flex-col rounded-2xl border bg-white p-5 transition-all duration-300',
        offer.status === 'accepted'
          ? 'border-success/40 ring-4 ring-success/10'
          : offer.status === 'rejected'
            ? 'border-line opacity-75'
            : 'border-line shadow-card hover:shadow-card-hover',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar initials={helper?.avatar ?? '?'} className="bg-brand" />
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-semibold text-ink">
              <span className="truncate">{helper?.name ?? 'Mobicrew helper'}</span>
              <BadgeCheck className="size-4 shrink-0 text-brand" aria-hidden="true" />
            </p>
            <p className="truncate text-xs text-muted">
              Helper · {helper?.location ?? '—'} · {formatRelativeTime(offer.createdAt)}
            </p>
          </div>
        </div>
        <OfferStatusBadge status={offer.status} />
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 rounded-xl bg-surface px-4 py-3">
        <div>
          <p className="text-xs font-medium text-muted">Proposed price</p>
          <p className="text-2xl font-bold tracking-tight text-navy">{formatINR(offer.proposedPrice)}</p>
        </div>
        <PriceComparisonText price={offer.proposedPrice} budget={budget} className="pb-1 text-right" />
      </div>

      <div className="mt-4 flex-1 space-y-3">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Introduction</h4>
          <p className="mt-1 text-sm leading-relaxed text-ink">{offer.introduction}</p>
        </div>
        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Award className="size-3.5" aria-hidden="true" />
            Experience
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-ink">{offer.experience || 'Not provided.'}</p>
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        {canAccept ? (
          <button type="button" onClick={() => onAccept(offer.id)} className={`${primaryButtonSm} w-full`}>
            <CircleCheck className="size-4" aria-hidden="true" />
            Accept Offer
          </button>
        ) : offer.status === 'accepted' ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-success">
            <CircleCheck className="size-4" aria-hidden="true" />
            You booked this helper
          </p>
        ) : offer.status === 'rejected' ? (
          <p className="text-sm text-muted">Not selected for this request.</p>
        ) : (
          <p className="text-sm text-muted">This request is no longer accepting offers.</p>
        )}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export default function CustomerDashboard() {
  const { currentUser, requests, offers, bookings, getUserById, acceptOffer, completeBooking } = useAppContext()
  const { showToast } = useToast()
  const [searchParams] = useSearchParams()
  const [activeTab, setTab] = useTabParam(CUSTOMER_TABS, 'requests')

  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>('all')
  const [acceptOfferId, setAcceptOfferId] = useState<string | null>(null)
  const [completeBookingId, setCompleteBookingId] = useState<string | null>(null)

  /* ----- Derived data (all from AppContext) ----- */

  const myRequests = useMemo(
    () => requests.filter((request) => request.customerId === currentUser.id).sort(compareNewest),
    [requests, currentUser.id],
  )

  const requestById = useMemo(
    () => new Map(requests.map((request) => [request.id, request] as const)),
    [requests],
  )

  const offersByRequest = useMemo(() => {
    const map = new Map<string, Offer[]>()
    for (const offer of offers) {
      const list = map.get(offer.requestId)
      if (list) list.push(offer)
      else map.set(offer.requestId, [offer])
    }
    return map
  }, [offers])

  const myBookings = useMemo(
    () => bookings.filter((booking) => booking.customerId === currentUser.id).sort(compareNewest),
    [bookings, currentUser.id],
  )

  const activeBookings = myBookings.filter((booking) => booking.status === 'confirmed')
  const completedBookings = myBookings.filter((booking) => booking.status === 'completed')
  const openRequestCount = myRequests.filter((request) => request.status === 'open').length
  const pendingToReview = myRequests.reduce(
    (total, request) =>
      request.status === 'open' ? total + countPending(offersByRequest.get(request.id) ?? []) : total,
    0,
  )
  const totalSpent = sumAgreedPrice(completedBookings)

  const visibleRequests =
    statusFilter === 'all' ? myRequests : myRequests.filter((request) => request.status === statusFilter)

  const statusOptions: readonly FilterOption<RequestStatusFilter>[] = [
    { value: 'all', label: 'All', count: myRequests.length },
    ...REQUEST_STATUSES.map((status) => ({
      value: status,
      label: REQUEST_STATUS_STYLES[status].label,
      count: myRequests.filter((request) => request.status === status).length,
    })),
  ]

  const requestParam = searchParams.get(REQUEST_PARAM)
  const focusedRequest = myRequests.find((request) => request.id === requestParam)
  const requestsWithOffers = myRequests.filter((request) => (offersByRequest.get(request.id)?.length ?? 0) > 0)

  const offerGroups = (focusedRequest ? [focusedRequest] : myRequests)
    .map((request) => ({ request, offers: sortOffers(offersByRequest.get(request.id) ?? []) }))
    .filter((group) => group.offers.length > 0 || group.request.status === 'open')
    .sort((a, b) => countPending(b.offers) - countPending(a.offers) || compareNewest(a.request, b.request))

  const tabs: readonly TabItem<CustomerTab>[] = [
    { id: 'requests', label: 'My Requests', icon: ClipboardList, count: myRequests.length },
    { id: 'offers', label: 'Received Offers', icon: MessageSquareText, count: pendingToReview },
    { id: 'bookings', label: 'My Bookings', icon: CalendarCheck, count: activeBookings.length },
  ]

  /* ----- Navigation ----- */

  const changeTab = (tab: CustomerTab): void => setTab(tab, { [REQUEST_PARAM]: null })
  const reviewOffers = (requestId: string): void => setTab('offers', { [REQUEST_PARAM]: requestId })

  const handleRequestFilterChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    setTab('offers', { [REQUEST_PARAM]: event.target.value || null })
  }

  /* ----- Accept offer (business rules live in AppContext) ----- */

  const offerToAccept = acceptOfferId ? offers.find((offer) => offer.id === acceptOfferId) : undefined
  const requestToAccept = offerToAccept ? requestById.get(offerToAccept.requestId) : undefined
  const helperToAccept = offerToAccept ? getUserById(offerToAccept.helperId) : undefined
  const competingOffers = offerToAccept
    ? Math.max(0, countPending(offersByRequest.get(offerToAccept.requestId) ?? []) - 1)
    : 0

  const handleConfirmAccept = (): void => {
    if (!acceptOfferId) return
    const result = acceptOffer(acceptOfferId)
    setAcceptOfferId(null)

    if (!result.ok) {
      showToast({ variant: 'error', title: 'Offer not accepted', description: result.message })
      return
    }

    const helper = getUserById(result.data.helperId)
    showToast({
      variant: 'success',
      title: 'Booking confirmed',
      description: `${helper?.name ?? 'Your helper'} is booked for ${formatINR(result.data.agreedPrice)}. Reference ${formatBookingReference(result.data.id)}.`,
    })
    changeTab('bookings')
  }

  /* ----- Complete booking ----- */

  const bookingToComplete = completeBookingId
    ? myBookings.find((booking) => booking.id === completeBookingId)
    : undefined
  const requestToComplete = bookingToComplete ? requestById.get(bookingToComplete.requestId) : undefined
  const helperToComplete = bookingToComplete ? getUserById(bookingToComplete.helperId) : undefined

  const handleConfirmComplete = (): void => {
    if (!completeBookingId) return
    const result = completeBooking(completeBookingId)
    setCompleteBookingId(null)

    if (!result.ok) {
      showToast({ variant: 'error', title: 'Booking not updated', description: result.message })
      return
    }

    showToast({
      variant: 'success',
      title: 'Booking completed',
      description: `${formatBookingReference(result.data.id)} is marked as completed. Thanks for using Mobicrew!`,
    })
  }

  const renderBookings = (list: readonly Booking[]) => (
    <ul className="space-y-4">
      {list.map((booking) => (
        <li key={booking.id} className="animate-fade-up">
          <BookingCard
            booking={booking}
            request={requestById.get(booking.requestId)}
            counterpart={getUserById(booking.helperId)}
            perspective="customer"
            onMarkComplete={setCompleteBookingId}
          />
        </li>
      ))}
    </ul>
  )

  /* ----- Render ----- */

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={ClipboardList} label="My requests" value={myRequests.length} hint={`${openRequestCount} open`} tone="navy" />
        <StatCard icon={MessageSquareText} label="Offers to review" value={pendingToReview} hint="On your open requests" tone="amber" />
        <StatCard icon={CalendarCheck} label="Active bookings" value={activeBookings.length} hint={`${completedBookings.length} completed`} tone="brand" />
        <StatCard icon={IndianRupee} label="Total spent" value={formatINR(totalSpent)} hint="On completed tasks" tone="success" />
      </dl>

      <div className="space-y-6">
        <ActivityTabs label="Customer activity" idPrefix={TAB_PREFIX} tabs={tabs} active={activeTab} onChange={changeTab} />

        {/* ---------- My Requests ---------- */}
        {activeTab === 'requests' && (
          <TabPanel idPrefix={TAB_PREFIX} tabId="requests">
            <PanelHeading
              title="My Requests"
              description="Everything you have posted, newest first."
              action={
                <Link to="/post-request" className={primaryButtonSm}>
                  <CirclePlus className="size-4" aria-hidden="true" />
                  New request
                </Link>
              }
            />

            {myRequests.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="You haven't posted any requests yet"
                description="Describe what you need help with and helpers nearby will send you offers."
                action={
                  <Link to="/post-request" className={primaryButtonSm}>
                    <CirclePlus className="size-4" aria-hidden="true" />
                    Post your first request
                  </Link>
                }
              />
            ) : (
              <>
                <SegmentedFilter
                  label="Filter requests by status"
                  options={statusOptions}
                  value={statusFilter}
                  onChange={setStatusFilter}
                />
                {visibleRequests.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      compact
                      icon={ClipboardList}
                      title="Nothing here"
                      description="You have no requests with this status."
                    />
                  </div>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {visibleRequests.map((request) => (
                      <li key={request.id} className="animate-fade-up">
                        <RequestRow
                          request={request}
                          offers={offersByRequest.get(request.id) ?? []}
                          onReviewOffers={reviewOffers}
                          onViewBookings={() => changeTab('bookings')}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </TabPanel>
        )}

        {/* ---------- Received Offers ---------- */}
        {activeTab === 'offers' && (
          <TabPanel idPrefix={TAB_PREFIX} tabId="offers">
            <PanelHeading
              title="Received Offers"
              description="Compare helpers for each request and accept the one that fits best."
              action={
                requestsWithOffers.length > 0 ? (
                  <div className="relative">
                    <label htmlFor="offers-request-filter" className="sr-only">
                      Show offers for
                    </label>
                    <ListFilter className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                    <select
                      id="offers-request-filter"
                      value={focusedRequest?.id ?? ''}
                      onChange={handleRequestFilterChange}
                      className="h-10 w-full cursor-pointer appearance-none truncate rounded-full border border-line bg-white pl-10 pr-10 text-sm font-medium text-ink transition focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 sm:w-72"
                    >
                      <option value="">All requests</option>
                      {requestsWithOffers.map((request) => (
                        <option key={request.id} value={request.id}>
                          {request.title}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                  </div>
                ) : undefined
              }
            />

            {focusedRequest && (
              <button
                type="button"
                onClick={() => setTab('offers', { [REQUEST_PARAM]: null })}
                className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand-soft px-3 py-1 text-sm font-medium text-navy transition-colors hover:border-brand/40"
              >
                <X className="size-3.5" aria-hidden="true" />
                Show offers for all requests
              </button>
            )}

            {offerGroups.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No offers yet"
                description="When helpers respond to your open requests, their offers will appear here."
                action={
                  <Link to="/post-request" className={primaryButtonSm}>
                    <CirclePlus className="size-4" aria-hidden="true" />
                    Post a request
                  </Link>
                }
              />
            ) : (
              <div className="space-y-6">
                {offerGroups.map(({ request, offers: groupOffers }) => (
                  <section
                    key={request.id}
                    aria-labelledby={`offer-group-${request.id}`}
                    className="animate-fade-up rounded-3xl border border-line bg-white/60 p-4 sm:p-6"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <RequestStatusBadge status={request.status} />
                          <span className="text-xs text-muted">{pluralize(groupOffers.length, 'offer')}</span>
                        </div>
                        <h3 id={`offer-group-${request.id}`} className="mt-2 text-lg font-semibold leading-snug text-navy">
                          {request.title}
                        </h3>
                        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="size-4" aria-hidden="true" />
                            {formatShortDate(request.date)} · {formatTime(request.time)}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="size-4" aria-hidden="true" />
                            {request.location}
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0 sm:text-right">
                        <p className="text-xs font-medium uppercase tracking-wider text-muted">Your budget</p>
                        <p className="text-xl font-bold tracking-tight text-navy">{formatINR(request.budget)}</p>
                      </div>
                    </div>

                    {request.status !== 'open' && (
                      <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-brand-soft px-4 py-2.5 text-sm text-navy">
                        <BadgeCheck className="size-4 text-brand" aria-hidden="true" />
                        You accepted an offer for this request.
                        <button
                          type="button"
                          onClick={() => changeTab('bookings')}
                          className="font-semibold text-brand hover:underline"
                        >
                          View booking
                        </button>
                      </p>
                    )}

                    {groupOffers.length === 0 ? (
                      <p className="mt-5 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-white px-4 py-6 text-sm text-muted">
                        <Hourglass className="size-4" aria-hidden="true" />
                        No offers yet. Helpers can see this request in Browse Requests.
                      </p>
                    ) : (
                      <ul className="mt-5 grid gap-4 md:grid-cols-2">
                        {groupOffers.map((offer) => (
                          <li key={offer.id}>
                            <ReceivedOfferCard
                              offer={offer}
                              helper={getUserById(offer.helperId)}
                              budget={request.budget}
                              canAccept={offer.status === 'pending' && request.status === 'open'}
                              onAccept={setAcceptOfferId}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            )}
          </TabPanel>
        )}

        {/* ---------- My Bookings ---------- */}
        {activeTab === 'bookings' && (
          <TabPanel idPrefix={TAB_PREFIX} tabId="bookings">
            <PanelHeading
              title="My Bookings"
              description="A booking is created when you accept a helper's offer."
            />

            {myBookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No bookings yet"
                description="Accept an offer on one of your requests to create your first booking."
                action={
                  <button type="button" onClick={() => changeTab('offers')} className={primaryButtonSm}>
                    Review offers
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                }
              />
            ) : (
              <div className="space-y-10">
                <section aria-labelledby="customer-active-bookings">
                  <h3 id="customer-active-bookings" className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">
                    Active · {activeBookings.length}
                  </h3>
                  {activeBookings.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-line bg-white px-4 py-6 text-center text-sm text-muted">
                      No active bookings right now.
                    </p>
                  ) : (
                    renderBookings(activeBookings)
                  )}
                </section>

                {completedBookings.length > 0 && (
                  <section aria-labelledby="customer-completed-bookings">
                    <h3 id="customer-completed-bookings" className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">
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

      {/* Accept offer confirmation */}
      <ConfirmDialog
        open={offerToAccept !== undefined}
        onClose={() => setAcceptOfferId(null)}
        onConfirm={handleConfirmAccept}
        title="Accept this offer?"
        description={requestToAccept?.title}
        confirmLabel={offerToAccept ? `Accept · ${formatINR(offerToAccept.proposedPrice)}` : 'Accept'}
        icon={CircleCheck}
      >
        {offerToAccept && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-2xl bg-surface p-4">
              <Avatar initials={helperToAccept?.avatar ?? '?'} className="bg-brand" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{helperToAccept?.name ?? 'Mobicrew helper'}</p>
                <p className="line-clamp-1 text-sm text-muted">{offerToAccept.experience}</p>
              </div>
              <p className="text-xl font-bold tracking-tight text-navy">{formatINR(offerToAccept.proposedPrice)}</p>
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed text-muted">
              <li className="flex items-start gap-2">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                A booking is created and your request is marked as booked.
              </li>
              <li className="flex items-start gap-2">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {competingOffers > 0
                  ? `The other ${pluralize(competingOffers, 'pending offer')} will be declined automatically.`
                  : 'No other offers are pending on this request.'}
              </li>
              <li className="flex items-start gap-2">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                You can accept only one offer per request.
              </li>
            </ul>
          </div>
        )}
      </ConfirmDialog>

      {/* Complete booking confirmation */}
      <ConfirmDialog
        open={bookingToComplete !== undefined}
        onClose={() => setCompleteBookingId(null)}
        onConfirm={handleConfirmComplete}
        title="Mark booking as completed?"
        description={bookingToComplete ? `Reference ${formatBookingReference(bookingToComplete.id)}` : undefined}
        confirmLabel="Mark as completed"
        tone="success"
        icon={CircleCheck}
      >
        {bookingToComplete && (
          <p className="leading-relaxed text-muted">
            Confirm that{' '}
            <span className="font-semibold text-ink">{helperToComplete?.name ?? 'your helper'}</span> has finished{' '}
            <span className="font-semibold text-ink">“{requestToComplete?.title ?? 'this task'}”</span> for{' '}
            <span className="font-semibold text-ink">{formatINR(bookingToComplete.agreedPrice)}</span>. This
            also marks the request as completed.
          </p>
        )}
      </ConfirmDialog>
    </div>
  )
}
