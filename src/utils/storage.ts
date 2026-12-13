import { isCategoryId } from '../data/categories'
import { DEMO_USER_IDS, createSeedData } from '../data/mockData'
import {
  APP_DATA_VERSION,
  BOOKING_STATUSES,
  OFFER_STATUSES,
  REQUEST_STATUSES,
  USER_ROLES,
} from '../types'
import type { AppData, AssistanceRequest, Booking, Offer, User, UserRole } from '../types'

export const STORAGE_KEY = 'mobicrew-lite:data'
const CORRUPT_BACKUP_KEY = 'mobicrew-lite:data:corrupt-backup'
/** Written by the earlier RoleProvider — migrated once, then removed. */
const LEGACY_ROLE_KEY = 'mobicrew-lite:role'

/* ------------------------------------------------------------------ */
/* Safe localStorage access (storage can throw in private mode, etc.)  */
/* ------------------------------------------------------------------ */

function readItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function removeItem(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore — nothing to clean up if storage is unavailable.
  }
}

function safeParseJson(raw: string): unknown {
  try {
    const parsed: unknown = JSON.parse(raw)
    return parsed
  } catch {
    return undefined
  }
}

/* ------------------------------------------------------------------ */
/* Runtime type guards — stored data is untrusted until validated       */
/* ------------------------------------------------------------------ */

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return options.some((option) => option === value)
}

function isArrayOf<T>(value: unknown, guard: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every((item) => guard(item))
}

export function isUserRole(value: unknown): value is UserRole {
  return isOneOf(USER_ROLES, value)
}

function isUser(value: unknown): value is User {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isString(value.name) &&
    isString(value.email) &&
    isUserRole(value.role) &&
    isString(value.avatar) &&
    isString(value.location)
  )
}

function isAssistanceRequest(value: unknown): value is AssistanceRequest {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.customerId) &&
    isString(value.title) &&
    isString(value.description) &&
    isString(value.category) &&
    isCategoryId(value.category) &&
    isString(value.location) &&
    isString(value.date) &&
    isString(value.time) &&
    isFiniteNumber(value.duration) &&
    isFiniteNumber(value.budget) &&
    isString(value.additionalInstructions) &&
    isOneOf(REQUEST_STATUSES, value.status) &&
    isString(value.createdAt)
  )
}

function isOffer(value: unknown): value is Offer {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.requestId) &&
    isNonEmptyString(value.helperId) &&
    isFiniteNumber(value.proposedPrice) &&
    isString(value.introduction) &&
    isString(value.experience) &&
    isOneOf(OFFER_STATUSES, value.status) &&
    isString(value.createdAt)
  )
}

function isBooking(value: unknown): value is Booking {
  if (!isRecord(value)) return false

  const hasBaseFields =
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.requestId) &&
    isNonEmptyString(value.customerId) &&
    isNonEmptyString(value.helperId) &&
    isNonEmptyString(value.offerId) &&
    isFiniteNumber(value.agreedPrice) &&
    isString(value.createdAt) &&
    isOneOf(BOOKING_STATUSES, value.status)

  if (!hasBaseFields) return false

  // Discriminated union: completed bookings must carry a completion timestamp.
  return value.status === 'completed' ? isString(value.completedAt) : true
}

/** Both demo accounts must exist, otherwise the role switcher has no one to switch to. */
function hasDemoAccounts(users: readonly User[]): boolean {
  return USER_ROLES.every((role) =>
    users.some((user) => user.id === DEMO_USER_IDS[role] && user.role === role),
  )
}

function isAppData(value: unknown): value is AppData {
  if (!isRecord(value)) return false
  if (value.version !== APP_DATA_VERSION || !isUserRole(value.role)) return false

  const { users, requests, offers, bookings } = value

  if (
    !isArrayOf(users, isUser) ||
    !isArrayOf(requests, isAssistanceRequest) ||
    !isArrayOf(offers, isOffer) ||
    !isArrayOf(bookings, isBooking)
  ) {
    return false
  }

  return hasDemoAccounts(users)
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export function saveAppData(data: AppData): boolean {
  return writeItem(STORAGE_KEY, JSON.stringify(data))
}

/**
 * Loads application data.
 * - Nothing stored → seed demo data once and persist it.
 * - Valid data stored → return it untouched (never overwritten).
 * - Invalid data stored → back it up, then fall back to demo defaults.
 */
export function loadAppData(): AppData {
  const raw = readItem(STORAGE_KEY)

  if (raw === null) {
    const seeded = createSeedData()
    const legacyRole = readItem(LEGACY_ROLE_KEY)
    const initial: AppData = isUserRole(legacyRole) ? { ...seeded, role: legacyRole } : seeded

    saveAppData(initial)
    removeItem(LEGACY_ROLE_KEY)
    return initial
  }

  const parsed = safeParseJson(raw)
  if (isAppData(parsed)) {
    return parsed
  }

  console.warn(
    `[Mobicrew] Stored data under "${STORAGE_KEY}" was invalid. ` +
      `A copy was saved to "${CORRUPT_BACKUP_KEY}" and demo data was restored.`,
  )
  writeItem(CORRUPT_BACKUP_KEY, raw)

  const fallback = createSeedData()
  saveAppData(fallback)
  return fallback
}
