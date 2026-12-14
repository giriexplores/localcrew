import type { CategoryId } from '../data/categories'

/* ------------------------------------------------------------------ */
/* Primitive aliases (all strings at runtime; they document intent)    */
/* ------------------------------------------------------------------ */

export type EntityId = string
/** ISO 8601 timestamp, e.g. "2026-12-13T08:51:19.000Z" */
export type ISODateTime = string
/** Calendar date, "YYYY-MM-DD" */
export type ISODate = string
/** 24-hour time, "HH:mm" */
export type TimeOfDay = string

/* ------------------------------------------------------------------ */
/* Roles & statuses: runtime lists are the single source of truth      */
/* ------------------------------------------------------------------ */

export const USER_ROLES = ['customer', 'helper'] as const
export type UserRole = (typeof USER_ROLES)[number]

/** open → booked (offer accepted) → completed (booking completed) */
export const REQUEST_STATUSES = ['open', 'booked', 'completed'] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

/** pending → accepted | rejected */
export const OFFER_STATUSES = ['pending', 'accepted', 'rejected'] as const
export type OfferStatus = (typeof OFFER_STATUSES)[number]

/** confirmed → completed */
export const BOOKING_STATUSES = ['confirmed', 'completed'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

export interface User {
  id: EntityId
  name: string
  email: string
  role: UserRole
  /** Initials shown in the avatar circle (no image hosting in this demo). */
  avatar: string
  location: string
}

/**
 * Static, illustrative profile details for sample helpers.
 * Kept separate from `User` so persisted data stays compatible; not stored in localStorage.
 */
export interface HelperProfile {
  userId: EntityId
  introduction: string
  experience: string
  skills: readonly string[]
  languages: readonly string[]
  /** Illustrative demo rating out of 5. Not real review data. */
  rating: number
  /** Illustrative number of demo reviews. */
  reviewCount: number
}

export interface AssistanceRequest {
  id: EntityId
  customerId: EntityId
  title: string
  description: string
  category: CategoryId
  location: string
  date: ISODate
  time: TimeOfDay
  /** Expected duration in hours, e.g. 1.5 */
  duration: number
  /** Customer budget in INR */
  budget: number
  /** Optional notes. Empty string when not provided. */
  additionalInstructions: string
  status: RequestStatus
  createdAt: ISODateTime
}

export interface Offer {
  id: EntityId
  requestId: EntityId
  helperId: EntityId
  /** Helper's price in INR */
  proposedPrice: number
  introduction: string
  experience: string
  status: OfferStatus
  createdAt: ISODateTime
}

interface BookingBase {
  id: EntityId
  requestId: EntityId
  customerId: EntityId
  helperId: EntityId
  offerId: EntityId
  /** Final price in INR (copied from the accepted offer) */
  agreedPrice: number
  createdAt: ISODateTime
}

export interface ConfirmedBooking extends BookingBase {
  status: Extract<BookingStatus, 'confirmed'>
}

export interface CompletedBooking extends BookingBase {
  status: Extract<BookingStatus, 'completed'>
  completedAt: ISODateTime
}

/** Discriminated union: `completedAt` only exists once a booking is completed. */
export type Booking = ConfirmedBooking | CompletedBooking

/* ------------------------------------------------------------------ */
/* Action inputs                                                       */
/* ------------------------------------------------------------------ */

/** What the "Post a Request" form provides. IDs, owner, status and timestamps are set by the context. */
export type NewRequestInput = Omit<AssistanceRequest, 'id' | 'customerId' | 'status' | 'createdAt'>

/** What the "Make an Offer" form provides. */
export type NewOfferInput = Pick<Offer, 'requestId' | 'proposedPrice' | 'introduction' | 'experience'>

/* ------------------------------------------------------------------ */
/* Persisted application state                                         */
/* ------------------------------------------------------------------ */

/** Bump when the stored shape changes; old data then falls back to demo defaults. */
export const APP_DATA_VERSION = 1

export interface AppData {
  version: typeof APP_DATA_VERSION
  role: UserRole
  users: readonly User[]
  requests: readonly AssistanceRequest[]
  offers: readonly Offer[]
  bookings: readonly Booking[]
}

/* ------------------------------------------------------------------ */
/* Action results                                                      */
/* ------------------------------------------------------------------ */

export type ActionErrorCode =
  | 'WRONG_ROLE'
  | 'INVALID_INPUT'
  | 'REQUEST_NOT_FOUND'
  | 'OWN_REQUEST'
  | 'REQUEST_NOT_OPEN'
  | 'DUPLICATE_OFFER'
  | 'OFFER_NOT_FOUND'
  | 'OFFER_NOT_PENDING'
  | 'NOT_REQUEST_OWNER'
  | 'ALREADY_BOOKED'
  | 'BOOKING_NOT_FOUND'
  | 'BOOKING_NOT_ACTIVE'
  | 'NOT_BOOKING_CUSTOMER'

export interface ActionSuccess<T> {
  ok: true
  data: T
}

export interface ActionFailure {
  ok: false
  code: ActionErrorCode
  /** Human-readable message, safe to show in the UI. */
  message: string
}

export type ActionResult<T> = ActionSuccess<T> | ActionFailure
