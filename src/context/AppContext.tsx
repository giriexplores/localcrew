import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AppContext } from './app-context'
import type { AppContextValue } from './app-context'
import { DEMO_ACCOUNTS, DEMO_USER_IDS, createSeedData } from '../data/mockData'
import { STORAGE_KEY, loadAppData, saveAppData } from '../utils/storage'
import type {
  ActionErrorCode,
  ActionFailure,
  ActionResult,
  AppData,
  AssistanceRequest,
  Booking,
  CompletedBooking,
  ConfirmedBooking,
  NewOfferInput,
  NewRequestInput,
  Offer,
  User,
  UserRole,
} from '../types'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** A state transition either fails, or succeeds with a result and the next state. */
type Transition<T> = ActionFailure | { ok: true; data: T; next: AppData }

function fail(code: ActionErrorCode, message: string): ActionFailure {
  return { ok: false, code, message }
}

function createId(prefix: string): string {
  // randomUUID is unavailable on non-secure origins (e.g. http://192.168.x.x)
  const unique =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}-${unique}`
}

function getCurrentUser(state: AppData): User {
  return (
    state.users.find((user) => user.id === DEMO_USER_IDS[state.role]) ?? DEMO_ACCOUNTS[state.role]
  )
}

function isPositiveNumber(value: number): boolean {
  return Number.isFinite(value) && value > 0
}

/* ------------------------------------------------------------------ */
/* Business rules — pure functions: (state, input) → result + next state */
/* ------------------------------------------------------------------ */

function createRequestTransition(
  state: AppData,
  input: NewRequestInput,
  now: string,
): Transition<AssistanceRequest> {
  const customer = getCurrentUser(state)

  if (customer.role !== 'customer') {
    return fail('WRONG_ROLE', 'Switch to the customer role to post a request.')
  }

  const title = input.title.trim()
  const description = input.description.trim()
  const location = input.location.trim()

  if (!title || !description || !location || !input.date || !input.time) {
    return fail('INVALID_INPUT', 'Please fill in all required fields.')
  }
  if (!isPositiveNumber(input.duration)) {
    return fail('INVALID_INPUT', 'Duration must be greater than zero.')
  }
  if (!isPositiveNumber(input.budget)) {
    return fail('INVALID_INPUT', 'Budget must be greater than zero.')
  }

  const request: AssistanceRequest = {
    ...input,
    title,
    description,
    location,
    additionalInstructions: input.additionalInstructions.trim(),
    id: createId('req'),
    customerId: customer.id,
    status: 'open',
    createdAt: now,
  }

  return {
    ok: true,
    data: request,
    next: { ...state, requests: [request, ...state.requests] },
  }
}

function submitOfferTransition(
  state: AppData,
  input: NewOfferInput,
  now: string,
): Transition<Offer> {
  const user = getCurrentUser(state)
  const request = state.requests.find((item) => item.id === input.requestId)

  if (!request) {
    return fail('REQUEST_NOT_FOUND', 'This request no longer exists.')
  }
  if (request.customerId === user.id) {
    return fail('OWN_REQUEST', 'You cannot make an offer on your own request.')
  }
  if (user.role !== 'helper') {
    return fail('WRONG_ROLE', 'Switch to the helper role to make offers.')
  }
  if (request.status !== 'open') {
    return fail('REQUEST_NOT_OPEN', 'This request is no longer accepting offers.')
  }

  const alreadyOffered = state.offers.some(
    (offer) => offer.requestId === request.id && offer.helperId === user.id,
  )
  if (alreadyOffered) {
    return fail('DUPLICATE_OFFER', 'You have already made an offer on this request.')
  }

  const introduction = input.introduction.trim()
  if (!introduction) {
    return fail('INVALID_INPUT', 'Please add a short introduction.')
  }
  if (!isPositiveNumber(input.proposedPrice)) {
    return fail('INVALID_INPUT', 'Your price must be greater than zero.')
  }

  const offer: Offer = {
    id: createId('offer'),
    requestId: request.id,
    helperId: user.id,
    proposedPrice: input.proposedPrice,
    introduction,
    experience: input.experience.trim(),
    status: 'pending',
    createdAt: now,
  }

  return {
    ok: true,
    data: offer,
    next: { ...state, offers: [offer, ...state.offers] },
  }
}

function acceptOfferTransition(
  state: AppData,
  offerId: string,
  now: string,
): Transition<ConfirmedBooking> {
  const customer = getCurrentUser(state)

  if (customer.role !== 'customer') {
    return fail('WRONG_ROLE', 'Switch to the customer role to accept offers.')
  }

  const offer = state.offers.find((item) => item.id === offerId)
  if (!offer) {
    return fail('OFFER_NOT_FOUND', 'This offer no longer exists.')
  }

  const request = state.requests.find((item) => item.id === offer.requestId)
  if (!request) {
    return fail('REQUEST_NOT_FOUND', 'The request for this offer no longer exists.')
  }
  if (request.customerId !== customer.id) {
    return fail('NOT_REQUEST_OWNER', 'Only the customer who posted this request can accept offers.')
  }
  if (state.bookings.some((booking) => booking.requestId === request.id)) {
    return fail('ALREADY_BOOKED', 'An offer has already been accepted for this request.')
  }
  if (request.status !== 'open') {
    return fail('REQUEST_NOT_OPEN', 'This request is no longer open.')
  }
  if (offer.status !== 'pending') {
    return fail('OFFER_NOT_PENDING', 'This offer can no longer be accepted.')
  }

  const booking: ConfirmedBooking = {
    id: createId('booking'),
    requestId: request.id,
    customerId: customer.id,
    helperId: offer.helperId,
    offerId: offer.id,
    agreedPrice: offer.proposedPrice,
    status: 'confirmed',
    createdAt: now,
  }

  const offers = state.offers.map((item): Offer => {
    if (item.id === offer.id) return { ...item, status: 'accepted' }
    if (item.requestId === request.id && item.status === 'pending') {
      return { ...item, status: 'rejected' }
    }
    return item
  })

  const requests = state.requests.map(
    (item): AssistanceRequest => (item.id === request.id ? { ...item, status: 'booked' } : item),
  )

  return {
    ok: true,
    data: booking,
    next: { ...state, offers, requests, bookings: [booking, ...state.bookings] },
  }
}

function completeBookingTransition(
  state: AppData,
  bookingId: string,
  now: string,
): Transition<CompletedBooking> {
  const user = getCurrentUser(state)
  const booking = state.bookings.find((item) => item.id === bookingId)

  if (!booking) {
    return fail('BOOKING_NOT_FOUND', 'This booking no longer exists.')
  }
  if (booking.status !== 'confirmed') {
    return fail('BOOKING_NOT_ACTIVE', 'This booking has already been completed.')
  }
  if (user.role !== 'customer' || booking.customerId !== user.id) {
    return fail(
      'NOT_BOOKING_CUSTOMER',
      'Only the customer who made this booking can mark it as complete.',
    )
  }

  const completed: CompletedBooking = { ...booking, status: 'completed', completedAt: now }

  const bookings = state.bookings.map(
    (item): Booking => (item.id === booking.id ? completed : item),
  )
  const requests = state.requests.map(
    (item): AssistanceRequest =>
      item.id === booking.requestId ? { ...item, status: 'completed' } : item,
  )

  return {
    ok: true,
    data: completed,
    next: { ...state, bookings, requests },
  }
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

type AppProviderProps = {
  children: ReactNode
}

export default function AppProvider({ children }: AppProviderProps) {
  const [data, setData] = useState<AppData>(loadAppData)

  /**
   * Always holds the latest state, so two actions fired in the same tick
   * (e.g. a double click) validate against fresh data instead of a stale closure.
   */
  const dataRef = useRef<AppData>(data)

  const commit = useCallback((next: AppData): void => {
    dataRef.current = next
    setData(next)
  }, [])

  // Persist every change.
  useEffect(() => {
    saveAppData(data)
  }, [data])

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== null && event.key !== STORAGE_KEY) return
      commit(loadAppData())
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [commit])

  const run = useCallback(
    <T,>(transition: (state: AppData, now: string) => Transition<T>): ActionResult<T> => {
      const result = transition(dataRef.current, new Date().toISOString())
      if (!result.ok) return result

      commit(result.next)
      return { ok: true, data: result.data }
    },
    [commit],
  )

  /* ----- Role ----- */

  const switchRole = useCallback(
    (role: UserRole): void => {
      const current = dataRef.current
      if (current.role === role) return
      // Only the role changes — requests, offers and bookings are untouched.
      commit({ ...current, role })
    },
    [commit],
  )

  const toggleRole = useCallback((): void => {
    switchRole(dataRef.current.role === 'customer' ? 'helper' : 'customer')
  }, [switchRole])

  /* ----- Actions ----- */

  const createRequest = useCallback(
    (input: NewRequestInput) => run((state, now) => createRequestTransition(state, input, now)),
    [run],
  )

  const submitOffer = useCallback(
    (input: NewOfferInput) => run((state, now) => submitOfferTransition(state, input, now)),
    [run],
  )

  const acceptOffer = useCallback(
    (offerId: string) => run((state, now) => acceptOfferTransition(state, offerId, now)),
    [run],
  )

  const completeBooking = useCallback(
    (bookingId: string) => run((state, now) => completeBookingTransition(state, bookingId, now)),
    [run],
  )

  const resetDemoData = useCallback((): void => {
    // Keep the currently selected role so the UI doesn't jump unexpectedly.
    commit({ ...createSeedData(), role: dataRef.current.role })
  }, [commit])

  /* ----- Derived values ----- */

  const currentUser = useMemo<User>(() => getCurrentUser(data), [data])

  const getUserById = useCallback(
    (id: string): User | undefined => data.users.find((user) => user.id === id),
    [data.users],
  )

  const value = useMemo<AppContextValue>(
    () => ({
      currentUser,
      role: data.role,
      switchRole,
      toggleRole,
      users: data.users,
      getUserById,
      requests: data.requests,
      createRequest,
      offers: data.offers,
      submitOffer,
      acceptOffer,
      bookings: data.bookings,
      completeBooking,
      resetDemoData,
    }),
    [
      data,
      currentUser,
      switchRole,
      toggleRole,
      getUserById,
      createRequest,
      submitOffer,
      acceptOffer,
      completeBooking,
      resetDemoData,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
