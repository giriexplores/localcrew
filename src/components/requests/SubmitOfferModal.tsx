import { useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { CalendarDays, CircleAlert, Info, MapPin, Timer } from 'lucide-react'
import Modal from '../Modal'
import { useAppContext } from '../../hooks/useAppContext'
import {
  formatDuration,
  formatINR,
  formatShortDate,
  formatShortName,
  formatTime,
} from '../../utils/format'
import { getEligibilityMessage } from '../../utils/offerEligibility'
import type { OfferEligibility } from '../../utils/offerEligibility'
import type { AssistanceRequest, NewOfferInput, Offer, User } from '../../types'

/* ------------------------------------------------------------------ */
/* Form model                                                          */
/* ------------------------------------------------------------------ */

type OfferFormValues = {
  proposedPrice: string
  introduction: string
  experience: string
}

type OfferField = keyof OfferFormValues
type OfferErrors = Partial<Record<OfferField, string>>

const OFFER_LIMITS = {
  priceMin: 100,
  priceMax: 50000,
  introductionMin: 20,
  introductionMax: 500,
  experienceMin: 10,
  experienceMax: 300,
} as const

const FIELD_ORDER: readonly OfferField[] = ['proposedPrice', 'introduction', 'experience']

const FIELD_IDS: Readonly<Record<OfferField, string>> = {
  proposedPrice: 'offer-price',
  introduction: 'offer-introduction',
  experience: 'offer-experience',
}

const FORM_ID = 'submit-offer-form'

function validateOffer(values: OfferFormValues): OfferErrors {
  const errors: OfferErrors = {}

  if (!values.proposedPrice) {
    errors.proposedPrice = 'Enter your price in rupees.'
  } else {
    const price = Number(values.proposedPrice)
    if (!Number.isInteger(price)) {
      errors.proposedPrice = 'Enter a whole rupee amount.'
    } else if (price < OFFER_LIMITS.priceMin) {
      errors.proposedPrice = `The minimum offer is ${formatINR(OFFER_LIMITS.priceMin)}.`
    } else if (price > OFFER_LIMITS.priceMax) {
      errors.proposedPrice = `The maximum offer is ${formatINR(OFFER_LIMITS.priceMax)}.`
    }
  }

  const introduction = values.introduction.trim()
  if (!introduction) {
    errors.introduction = 'Introduce yourself to the customer.'
  } else if (introduction.length < OFFER_LIMITS.introductionMin) {
    errors.introduction = `Write at least ${OFFER_LIMITS.introductionMin} characters.`
  } else if (introduction.length > OFFER_LIMITS.introductionMax) {
    errors.introduction = `Keep it under ${OFFER_LIMITS.introductionMax} characters.`
  }

  const experience = values.experience.trim()
  if (!experience) {
    errors.experience = 'Share relevant experience, even if it is informal.'
  } else if (experience.length < OFFER_LIMITS.experienceMin) {
    errors.experience = `Write at least ${OFFER_LIMITS.experienceMin} characters.`
  } else if (experience.length > OFFER_LIMITS.experienceMax) {
    errors.experience = `Keep it under ${OFFER_LIMITS.experienceMax} characters.`
  }

  return errors
}

function roundToNearest10(amount: number): number {
  return Math.round(amount / 10) * 10
}

function clampPrice(amount: number): number {
  return Math.min(OFFER_LIMITS.priceMax, Math.max(OFFER_LIMITS.priceMin, amount))
}

function controlClass(hasError: boolean): string {
  return [
    'block w-full rounded-xl border bg-white text-[15px] text-ink transition duration-200 placeholder:text-slate-400 focus:outline-none focus:ring-4',
    hasError
      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10'
      : 'border-line hover:border-slate-300 focus:border-brand focus:ring-brand/10',
  ].join(' ')
}

function describedBy(id: string, hasHint: boolean, error: string | undefined): string | undefined {
  const ids: string[] = []
  if (hasHint) ids.push(`${id}-hint`)
  if (error) ids.push(`${id}-error`)
  return ids.length > 0 ? ids.join(' ') : undefined
}

/* ------------------------------------------------------------------ */
/* Field                                                               */
/* ------------------------------------------------------------------ */

type FieldProps = {
  id: string
  label: string
  hint?: string
  error?: string
  count?: number
  maxCount?: number
  children: ReactNode
}

function Field({ id, label, hint, error, count, maxCount, children }: FieldProps) {
  const showCounter = count !== undefined && maxCount !== undefined

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          <span className="ml-0.5 text-brand" aria-hidden="true">
            *
          </span>
        </label>
        {showCounter && (
          <span
            aria-hidden="true"
            className={['text-xs tabular-nums', count > maxCount ? 'font-semibold text-red-600' : 'text-muted'].join(' ')}
          >
            {count}/{maxCount}
          </span>
        )}
      </div>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm text-red-600">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

type SubmitOfferModalProps = {
  request: AssistanceRequest
  customer: User | undefined
  eligibility: OfferEligibility
  onClose: () => void
  onSubmitted: (offer: Offer) => void
}

export default function SubmitOfferModal({
  request,
  customer,
  eligibility,
  onClose,
  onSubmitted,
}: SubmitOfferModalProps) {
  const { currentUser, submitOffer } = useAppContext()

  const [values, setValues] = useState<OfferFormValues>({
    proposedPrice: String(request.budget),
    introduction: '',
    experience: '',
  })
  const [touched, setTouched] = useState<Partial<Record<OfferField, boolean>>>({})
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false)
  const [formError, setFormError] = useState<string | null>(null)

  const errors = useMemo<OfferErrors>(() => validateOffer(values), [values])
  const canOffer = eligibility.kind === 'can-offer'

  const visibleError = (field: OfferField): string | undefined =>
    hasSubmitted || touched[field] ? errors[field] : undefined

  const updateField = (field: OfferField, value: string): void => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setFormError(null)
  }

  const handleBlur = (field: OfferField) => (): void => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }))
  }

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>): void => {
    updateField('proposedPrice', event.target.value.replace(/\D/g, '').slice(0, 6))
  }

  const handleTextChange =
    (field: Exclude<OfferField, 'proposedPrice'>) =>
    (event: ChangeEvent<HTMLTextAreaElement>): void => {
      updateField(field, event.target.value)
    }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    setHasSubmitted(true)
    setFormError(null)

    const currentErrors = validateOffer(values)
    const firstInvalid = FIELD_ORDER.find((field) => currentErrors[field])
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus()
      return
    }

    const input: NewOfferInput = {
      requestId: request.id,
      proposedPrice: Number(values.proposedPrice),
      introduction: values.introduction.trim(),
      experience: values.experience.trim(),
    }

    // AppContext enforces every business rule again and persists the offer.
    const result = submitOffer(input)
    if (!result.ok) {
      setFormError(result.message)
      return
    }

    onSubmitted(result.data)
  }

  /* ----- Price guidance ----- */

  const price = Number(values.proposedPrice)
  const hasValidPrice = values.proposedPrice !== '' && !errors.proposedPrice
  const difference = hasValidPrice ? price - request.budget : null

  const quickPrices: readonly { label: string; value: number }[] = [
    { label: 'Match budget', value: request.budget },
    { label: '−10%', value: clampPrice(roundToNearest10(request.budget * 0.9)) },
    { label: '+10%', value: clampPrice(roundToNearest10(request.budget * 1.1)) },
  ]

  const priceError = visibleError('proposedPrice')
  const introductionError = visibleError('introduction')
  const experienceError = visibleError('experience')
  const customerName = customer ? formatShortName(customer.name) : 'the customer'

  return (
    <Modal
      open
      onClose={onClose}
      title="Submit an offer"
      description={`Introduce yourself to ${customerName} and propose a fair price.`}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-surface"
          >
            {canOffer ? 'Cancel' : 'Close'}
          </button>
          {canOffer && (
            <button
              type="submit"
              form={FORM_ID}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]"
            >
              Send offer
              {hasValidPrice && <span className="text-blue-100">· {formatINR(price)}</span>}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Request summary */}
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">You are offering on</p>
          <p className="mt-1 font-semibold leading-snug text-navy">{request.title}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {request.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden="true" />
              {formatShortDate(request.date)} · {formatTime(request.time)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Timer className="size-4" aria-hidden="true" />
              {formatDuration(request.duration)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-sm text-muted">Customer budget</span>
            <span className="text-lg font-bold tracking-tight text-navy">{formatINR(request.budget)}</span>
          </div>
        </div>

        {!canOffer ? (
          <p
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800"
          >
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {getEligibilityMessage(eligibility)}
          </p>
        ) : (
          <form id={FORM_ID} noValidate onSubmit={handleSubmit} className="space-y-6">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {formError}
              </div>
            )}

            <Field
              id={FIELD_IDS.proposedPrice}
              label="Proposed price (INR)"
              hint="This is the total price for the task."
              error={priceError}
            >
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 grid w-12 place-items-center border-r border-line text-base font-semibold text-muted"
                >
                  ₹
                </span>
                <input
                  id={FIELD_IDS.proposedPrice}
                  data-autofocus
                  type="text"
                  inputMode="numeric"
                  value={values.proposedPrice}
                  onChange={handlePriceChange}
                  onBlur={handleBlur('proposedPrice')}
                  required
                  aria-invalid={Boolean(priceError)}
                  aria-describedby={describedBy(FIELD_IDS.proposedPrice, true, priceError)}
                  className={`${controlClass(Boolean(priceError))} h-12 pl-16 pr-14 text-lg font-semibold tabular-nums`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted"
                >
                  INR
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {quickPrices.map((option) => {
                  const isActive = values.proposedPrice === String(option.value)
                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => updateField('proposedPrice', String(option.value))}
                      aria-pressed={isActive}
                      className={[
                        'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                        isActive
                          ? 'border-brand/30 bg-brand-soft text-navy'
                          : 'border-line bg-white text-muted hover:border-slate-300 hover:text-ink',
                      ].join(' ')}
                    >
                      {option.label} · {formatINR(option.value)}
                    </button>
                  )
                })}
              </div>

              {difference !== null && (
                <p
                  className={[
                    'mt-3 text-sm font-medium',
                    difference > 0 ? 'text-amber-700' : 'text-success',
                  ].join(' ')}
                >
                  {difference === 0 && "Matches the customer's budget."}
                  {difference < 0 && `${formatINR(-difference)} below the customer's budget.`}
                  {difference > 0 &&
                    `${formatINR(difference)} above the customer's budget. Explain why in your introduction.`}
                </p>
              )}
            </Field>

            <Field
              id={FIELD_IDS.introduction}
              label="Introduction"
              hint="Say hello, confirm your availability and explain how you will help."
              error={introductionError}
              count={values.introduction.trim().length}
              maxCount={OFFER_LIMITS.introductionMax}
            >
              <textarea
                id={FIELD_IDS.introduction}
                rows={4}
                value={values.introduction}
                onChange={handleTextChange('introduction')}
                onBlur={handleBlur('introduction')}
                maxLength={OFFER_LIMITS.introductionMax}
                placeholder="e.g. Namaste! I am available at the requested time and live nearby. I will…"
                required
                aria-invalid={Boolean(introductionError)}
                aria-describedby={describedBy(FIELD_IDS.introduction, true, introductionError)}
                className={`${controlClass(Boolean(introductionError))} resize-y px-4 py-3 leading-relaxed`}
              />
            </Field>

            <Field
              id={FIELD_IDS.experience}
              label="Relevant experience"
              hint="Similar tasks, certifications, languages you speak, or local knowledge."
              error={experienceError}
              count={values.experience.trim().length}
              maxCount={OFFER_LIMITS.experienceMax}
            >
              <textarea
                id={FIELD_IDS.experience}
                rows={3}
                value={values.experience}
                onChange={handleTextChange('experience')}
                onBlur={handleBlur('experience')}
                maxLength={OFFER_LIMITS.experienceMax}
                placeholder="e.g. 2 years helping seniors with hospital visits. First-aid certified."
                required
                aria-invalid={Boolean(experienceError)}
                aria-describedby={describedBy(FIELD_IDS.experience, true, experienceError)}
                className={`${controlClass(Boolean(experienceError))} resize-y px-4 py-3 leading-relaxed`}
              />
            </Field>

            <div className="flex items-center gap-3 rounded-2xl bg-surface p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white">
                {currentUser.avatar}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">Offering as {currentUser.name}</p>
                <p className="truncate text-xs text-muted">Helper · {currentUser.location}</p>
              </div>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}
