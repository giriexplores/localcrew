import { formatDate, formatINR, toISODateString } from './format'
import type { ISODate, ISODateTime, TimeOfDay } from '../types'

/** Sort comparator: newest `createdAt` first. */
export function compareNewest(a: { createdAt: ISODateTime }, b: { createdAt: ISODateTime }): number {
  return b.createdAt.localeCompare(a.createdAt)
}

/** Sort comparator: soonest scheduled date and time first. */
export function compareSchedule(
  a: { date: ISODate; time: TimeOfDay },
  b: { date: ISODate; time: TimeOfDay },
): number {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
}

/** Short, human-friendly, deterministic reference, e.g. "MC-4K9Q2Z". */
export function formatBookingReference(bookingId: string): string {
  let hash = 0
  for (const char of bookingId) {
    hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0
  }
  return `MC-${hash.toString(36).toUpperCase().padStart(6, '0').slice(-6)}`
}

/** ISO timestamp → "Tue, 15 Dec 2026" (local time). */
export function formatTimestampDate(value: ISODateTime): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : formatDate(toISODateString(date))
}

export type PriceComparison = {
  tone: 'below' | 'match' | 'above'
  label: string
}

export function comparePriceToBudget(price: number, budget: number): PriceComparison {
  const difference = price - budget
  if (difference === 0) return { tone: 'match', label: 'Matches budget' }
  if (difference < 0) return { tone: 'below', label: `${formatINR(-difference)} below budget` }
  return { tone: 'above', label: `${formatINR(difference)} above budget` }
}

export function sumAgreedPrice(items: readonly { agreedPrice: number }[]): number {
  return items.reduce((total, item) => total + item.agreedPrice, 0)
}
