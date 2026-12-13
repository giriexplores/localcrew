import type { ISODate, ISODateTime, TimeOfDay } from '../types'

/* ------------------------------------------------------------------ */
/* Currency                                                            */
/* ------------------------------------------------------------------ */

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** 1500 → "₹1,500" */
export function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}

/* ------------------------------------------------------------------ */
/* Dates & times (local time, no time-zone surprises)                  */
/* ------------------------------------------------------------------ */

/** Date → "YYYY-MM-DD" in the user's local time zone. */
export function toISODateString(date: Date): ISODate {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Date → "HH:mm" (24-hour) in the user's local time zone. */
export function toTimeOfDayString(date: Date): TimeOfDay {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function parseISODate(value: ISODate): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const shortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

/** "2026-12-15" → "Tue, 15 Dec 2026". Returns the input unchanged if it is not a valid date. */
export function formatDate(value: ISODate): string {
  const date = parseISODate(value)
  return date ? dateFormatter.format(date) : value
}

/** "2026-12-15" → "Tue, 15 Dec". Returns the input unchanged if it is not a valid date. */
export function formatShortDate(value: ISODate): string {
  const date = parseISODate(value)
  return date ? shortDateFormatter.format(date) : value
}

/** "14:30" → "2:30 PM". Returns the input unchanged if it is not a valid time. */
export function formatTime(value: TimeOfDay): string {
  const match = /^(\d{2}):(\d{2})/.exec(value)
  if (!match) return value

  const hours = Number(match[1])
  const minutes = match[2]
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHour}:${minutes} ${period}`
}

/** 0.5 → "30 minutes", 1 → "1 hour", 2.5 → "2.5 hours" */
export function formatDuration(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)} minutes`
  if (hours === 1) return '1 hour'
  return `${hours} hours`
}

/* ------------------------------------------------------------------ */
/* Relative time                                                       */
/* ------------------------------------------------------------------ */

const relativeFormatter = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' })

const RELATIVE_UNITS: readonly { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
  { unit: 'year', seconds: 31_536_000 },
  { unit: 'month', seconds: 2_592_000 },
  { unit: 'week', seconds: 604_800 },
  { unit: 'day', seconds: 86_400 },
  { unit: 'hour', seconds: 3_600 },
  { unit: 'minute', seconds: 60 },
]

/** ISO timestamp → "just now", "5 hours ago", "yesterday", "in 2 days" */
export function formatRelativeTime(value: ISODateTime, now: Date = new Date()): string {
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return ''

  const diffSeconds = Math.round((time - now.getTime()) / 1000)
  const absolute = Math.abs(diffSeconds)

  for (const { unit, seconds } of RELATIVE_UNITS) {
    if (absolute >= seconds) {
      return relativeFormatter.format(Math.round(diffSeconds / seconds), unit)
    }
  }
  return 'just now'
}

/* ------------------------------------------------------------------ */
/* Names                                                               */
/* ------------------------------------------------------------------ */

/** "Neha Gupta" → "Neha G." (privacy-friendly display name) */
export function formatShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return fullName
  if (parts.length === 1) return parts[0]

  const first = parts[0]
  const last = parts[parts.length - 1]
  return `${first} ${last.charAt(0).toUpperCase()}.`
}
