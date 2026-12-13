import { createContext } from 'react'
import type {
  ActionResult,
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

export interface AppContextValue {
  /* Demo identity */
  currentUser: User
  role: UserRole
  switchRole: (role: UserRole) => void
  toggleRole: () => void

  /* Users */
  users: readonly User[]
  getUserById: (id: string) => User | undefined

  /* Requests */
  requests: readonly AssistanceRequest[]
  createRequest: (input: NewRequestInput) => ActionResult<AssistanceRequest>

  /* Offers */
  offers: readonly Offer[]
  submitOffer: (input: NewOfferInput) => ActionResult<Offer>
  acceptOffer: (offerId: string) => ActionResult<ConfirmedBooking>

  /* Bookings */
  bookings: readonly Booking[]
  completeBooking: (bookingId: string) => ActionResult<CompletedBooking>

  /* Demo utilities */
  resetDemoData: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)
