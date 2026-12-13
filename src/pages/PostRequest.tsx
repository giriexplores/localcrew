import { useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock,
  HandHelping,
  Info,
  Lightbulb,
  LocateFixed,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
  Timer,
  UserRound,
} from 'lucide-react'
import { REQUEST_CATEGORIES, getCategory, isCategoryId } from '../data/categories'
import type { CategoryId } from '../data/categories'
import { DEMO_ACCOUNTS } from '../data/mockData'
import { useAppContext } from '../hooks/useAppContext'
import { useToast } from '../hooks/useToast'
import { BROWSE_PARAMS } from '../lib/search-params'
import {
  formatDate,
  formatDuration,
  formatINR,
  formatTime,
  toISODateString,
  toTimeOfDayString,
} from '../utils/format'
import type { NewRequestInput, User } from '../types'

/* ------------------------------------------------------------------ */
/* Form model                                                          */
/* ------------------------------------------------------------------ */

/** Raw form state. Everything is a string while editing and parsed on submit. */
type FormValues = {
  title: string
  description: string
  category: CategoryId | ''
  location: string
  date: string
  time: string
  duration: string
  budget: string
  additionalInstructions: string
}

type FieldName = keyof FormValues
type TextFieldName = Exclude<FieldName, 'category'>
type FormErrors = Partial<Record<FieldName, string>>
type TouchedFields = Partial<Record<FieldName, boolean>>

const LIMITS = {
  titleMin: 10,
  titleMax: 80,
  descriptionMin: 30,
  descriptionMax: 1000,
  locationMin: 3,
  instructionsMax: 500,
  budgetMin: 100,
  budgetMax: 50000,
} as const

/** Illustrative hourly guidance for the budget hint (demo only). */
const SUGGESTED_HOURLY_RATE = { min: 200, max: 300 } as const

const DURATION_OPTIONS = [
  { value: '0.5', label: '30 minutes' },
  { value: '1', label: '1 hour' },
  { value: '1.5', label: '1.5 hours' },
  { value: '2', label: '2 hours' },
  { value: '3', label: '3 hours' },
  { value: '4', label: '4 hours' },
  { value: '6', label: '6 hours' },
  { value: '8', label: 'Full day (8 hours)' },
] as const satisfies readonly { value: string; label: string }[]

/** Order used to focus the first invalid field on submit. */
const FIELD_ORDER: readonly FieldName[] = [
  'title',
  'description',
  'category',
  'location',
  'date',
  'time',
  'duration',
  'budget',
  'additionalInstructions',
]

const FIELD_IDS: Readonly<Record<FieldName, string>> = {
  title: 'request-title',
  description: 'request-description',
  category: `request-category-${REQUEST_CATEGORIES[0].id}`,
  location: 'request-location',
  date: 'request-date',
  time: 'request-time',
  duration: 'request-duration',
  budget: 'request-budget',
  additionalInstructions: 'request-instructions',
}

const TIPS: readonly string[] = [
  'Use a specific title, e.g. "Accompany my father to a hospital check-up".',
  'Mention anything a helper must know: language, accessibility, items to bring.',
  'A fair budget attracts more and better offers.',
  'Never share OTPs, passwords or bank details in your request.',
]

const NEXT_STEPS: readonly { title: string; description: string }[] = [
  { title: 'Helpers see your request', description: 'It appears in Browse Requests straight away.' },
  { title: 'Compare offers', description: 'Review prices and introductions in My Activity.' },
  { title: 'Accept the best fit', description: 'Accepting an offer confirms the booking.' },
]

/* ------------------------------------------------------------------ */
/* Pure helpers                                                        */
/* ------------------------------------------------------------------ */

function createInitialValues(category: CategoryId | ''): FormValues {
  return {
    title: '',
    description: '',
    category,
    location: '',
    date: '',
    time: '',
    duration: '',
    budget: '',
    additionalInstructions: '',
  }
}

function isDurationValue(value: string): boolean {
  return DURATION_OPTIONS.some((option) => option.value === value)
}

function roundToNearest50(amount: number): number {
  return Math.round(amount / 50) * 50
}

function validate(values: FormValues, now: Date): FormErrors {
  const errors: FormErrors = {}

  const title = values.title.trim()
  if (!title) {
    errors.title = 'Give your request a short title.'
  } else if (title.length < LIMITS.titleMin) {
    errors.title = `Use at least ${LIMITS.titleMin} characters so helpers understand the task.`
  } else if (title.length > LIMITS.titleMax) {
    errors.title = `Keep the title under ${LIMITS.titleMax} characters.`
  }

  const description = values.description.trim()
  if (!description) {
    errors.description = 'Describe what you need help with.'
  } else if (description.length < LIMITS.descriptionMin) {
    errors.description = `Add a little more detail (at least ${LIMITS.descriptionMin} characters).`
  } else if (description.length > LIMITS.descriptionMax) {
    errors.description = `Keep the description under ${LIMITS.descriptionMax} characters.`
  }

  if (!values.category) {
    errors.category = 'Choose the category that best fits your request.'
  }

  const location = values.location.trim()
  if (!location) {
    errors.location = 'Enter the area or address where help is needed.'
  } else if (location.length < LIMITS.locationMin) {
    errors.location = 'Enter a more specific location.'
  }

  const today = toISODateString(now)
  if (!values.date) {
    errors.date = 'Choose a preferred date.'
  } else if (values.date < today) {
    errors.date = 'The date cannot be in the past.'
  }

  if (!values.time) {
    errors.time = 'Choose a preferred time.'
  } else if (values.date === today && values.time <= toTimeOfDayString(now)) {
    errors.time = 'For today, choose a time later than now.'
  }

  if (!values.duration) {
    errors.duration = 'Choose how long you expect the task to take.'
  } else if (!isDurationValue(values.duration)) {
    errors.duration = 'Choose a duration from the list.'
  }

  if (!values.budget) {
    errors.budget = 'Enter your budget in rupees.'
  } else {
    const budget = Number(values.budget)
    if (!Number.isInteger(budget)) {
      errors.budget = 'Enter a whole rupee amount.'
    } else if (budget < LIMITS.budgetMin) {
      errors.budget = `The minimum budget is ${formatINR(LIMITS.budgetMin)}.`
    } else if (budget > LIMITS.budgetMax) {
      errors.budget = `The maximum budget is ${formatINR(LIMITS.budgetMax)}.`
    }
  }

  if (values.additionalInstructions.trim().length > LIMITS.instructionsMax) {
    errors.additionalInstructions = `Keep instructions under ${LIMITS.instructionsMax} characters.`
  }

  return errors
}

/** Converts validated form values into the context's input type. */
function toRequestInput(values: FormValues): NewRequestInput | null {
  if (values.category === '') return null

  const duration = Number(values.duration)
  const budget = Number(values.budget)
  if (!Number.isFinite(duration) || !Number.isFinite(budget)) return null

  return {
    title: values.title.trim(),
    description: values.description.trim(),
    category: values.category,
    location: values.location.trim(),
    date: values.date,
    time: values.time,
    duration,
    budget,
    additionalInstructions: values.additionalInstructions.trim(),
  }
}

function ariaDescribedBy(id: string, hasHint: boolean, error: string | undefined): string | undefined {
  const ids: string[] = []
  if (hasHint) ids.push(`${id}-hint`)
  if (error) ids.push(`${id}-error`)
  return ids.length > 0 ? ids.join(' ') : undefined
}

function controlClass(hasError: boolean): string {
  return [
    'block w-full rounded-xl border bg-white text-[15px] text-ink transition duration-200 placeholder:text-slate-400 focus:outline-none focus:ring-4',
    hasError
      ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10'
      : 'border-line hover:border-slate-300 focus:border-brand focus:ring-brand/10',
  ].join(' ')
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

type FormSectionProps = {
  step: number
  title: string
  description: string
  children: ReactNode
}

function FormSection({ step, title, description, children }: FormSectionProps) {
  const headingId = `post-request-section-${step}`

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8"
    >
      <div className="flex items-start gap-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
          {step}
        </span>
        <div>
          <h2 id={headingId} className="text-lg font-semibold text-navy">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      <div className="mt-7 space-y-6">{children}</div>
    </section>
  )
}

type FieldErrorProps = {
  id: string
  message: string | undefined
}

function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null
  return (
    <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm text-red-600">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  )
}

type FieldProps = {
  id: string
  label: string
  optional?: boolean
  hint?: string
  error?: string
  count?: number
  maxCount?: number
  children: ReactNode
}

function Field({ id, label, optional = false, hint, error, count, maxCount, children }: FieldProps) {
  const showCounter = count !== undefined && maxCount !== undefined

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          {optional ? (
            <span className="ml-1.5 font-normal text-muted">(optional)</span>
          ) : (
            <span className="ml-0.5 text-brand" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {showCounter && (
          <span
            aria-hidden="true"
            className={[
              'text-xs tabular-nums',
              count > maxCount ? 'font-semibold text-red-600' : 'text-muted',
            ].join(' ')}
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
      <FieldError id={id} message={error} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

type RequestPreviewProps = {
  values: FormValues
  user: User
}

function RequestPreview({ values, user }: RequestPreviewProps) {
  const category = values.category ? getCategory(values.category) : undefined
  const CategoryIcon = category?.icon
  const budget = Number(values.budget)

  const rows: readonly { icon: typeof MapPin; label: string; value: string }[] = [
    { icon: MapPin, label: 'Location', value: values.location.trim() || 'Not set' },
    {
      icon: CalendarDays,
      label: 'Date',
      value: values.date
        ? `${formatDate(values.date)}${values.time ? ` · ${formatTime(values.time)}` : ''}`
        : 'Not set',
    },
    {
      icon: Timer,
      label: 'Duration',
      value: isDurationValue(values.duration) ? formatDuration(Number(values.duration)) : 'Not set',
    },
  ]

  return (
    <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Live preview</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          Will be open
        </span>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm text-muted">
        {CategoryIcon ? (
          <>
            <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-brand">
              <CategoryIcon className="size-4" aria-hidden="true" />
            </span>
            <span className="truncate font-medium text-ink">{category.label}</span>
          </>
        ) : (
          <span className="italic">No category selected</span>
        )}
      </div>

      <p
        className={[
          'mt-3 break-words text-lg font-semibold leading-snug',
          values.title.trim() ? 'text-navy' : 'italic text-slate-400',
        ].join(' ')}
      >
        {values.title.trim() || 'Your request title'}
      </p>

      <dl className="mt-5 space-y-3 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start gap-3">
            <row.icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
            <dt className="sr-only">{row.label}</dt>
            <dd className="min-w-0 break-words text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
        <span className="text-sm text-muted">Budget</span>
        <span className="text-xl font-bold tracking-tight text-navy">
          {values.budget && Number.isFinite(budget) ? formatINR(budget) : '₹—'}
        </span>
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-2xl bg-surface p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-sm font-semibold text-white">
          {user.avatar}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">Posting as {user.name}</p>
          <p className="truncate text-xs text-muted">
            Customer · {user.location}
          </p>
        </div>
      </div>
    </div>
  )
}

function Sidebar({ values, user }: RequestPreviewProps) {
  return (
    <aside aria-label="Request guidance" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
      <RequestPreview values={values} user={user} />

      <div className="rounded-3xl border border-line bg-white p-6">
        <h2 className="flex items-center gap-2 font-semibold text-navy">
          <Lightbulb className="size-5 text-amber-500" aria-hidden="true" />
          Tips for a great request
        </h2>
        <ul className="mt-4 space-y-3">
          {TIPS.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl bg-navy p-6 text-white">
        <h2 className="font-semibold">What happens next</h2>
        <ol className="mt-4 space-y-4">
          {NEXT_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold">{step.title}</p>
                <p className="mt-0.5 text-sm text-blue-100/70">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 flex items-start gap-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-blue-100/70">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Demo project: no real helpers are contacted and no payment is taken.
        </p>
      </div>
    </aside>
  )
}

/* ------------------------------------------------------------------ */
/* Helper-mode notice                                                  */
/* ------------------------------------------------------------------ */

function HelperModeNotice() {
  const { currentUser, switchRole } = useAppContext()
  const customer = DEMO_ACCOUNTS.customer

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl animate-fade-up rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
          <HandHelping className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-navy">
          Posting requests is for customers
        </h2>
        <p className="mt-3 leading-relaxed text-muted">
          You are in <span className="font-semibold text-ink">Helper mode</span> as{' '}
          {currentUser.name}. Switch to Customer mode to post as {customer.name}. Switching roles
          never deletes your data.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => switchRole('customer')}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]"
          >
            <UserRound className="size-4" aria-hidden="true" />
            Switch to Customer
          </button>
          <Link
            to="/browse-requests"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-surface"
          >
            Browse open requests
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

function PostRequestForm() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { currentUser, createRequest } = useAppContext()
  const { showToast } = useToast()

  // Allows /post-request?category=digital to preselect a category.
  const [values, setValues] = useState<FormValues>(() => {
    const fromUrl = searchParams.get(BROWSE_PARAMS.category)
    return createInitialValues(isCategoryId(fromUrl) ? fromUrl : '')
  })
  const [touched, setTouched] = useState<TouchedFields>({})
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [formError, setFormError] = useState<string | null>(null)

  const errors = useMemo<FormErrors>(() => validate(values, new Date()), [values])
  const errorCount = FIELD_ORDER.filter((field) => errors[field]).length
  const today = toISODateString(new Date())
  const isDirty = Object.values(values).some((value) => value !== '')

  const visibleError = (field: FieldName): string | undefined =>
    hasSubmitted || touched[field] ? errors[field] : undefined

  /* ----- Field updates ----- */

  const updateField = <K extends FieldName>(field: K, value: FormValues[K]): void => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setFormError(null)
  }

  const handleTextChange =
    (field: TextFieldName) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void => {
      updateField(field, event.target.value)
    }

  const handleBudgetChange = (event: ChangeEvent<HTMLInputElement>): void => {
    // Digits only. Strips "₹", commas, decimals and letters.
    updateField('budget', event.target.value.replace(/\D/g, '').slice(0, 6))
  }

  const handleCategoryChange = (categoryId: CategoryId): void => {
    updateField('category', categoryId)
  }

  const handleBlur = (field: FieldName) => (): void => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }))
  }

  const handleReset = (): void => {
    setValues(createInitialValues(''))
    setTouched({})
    setHasSubmitted(false)
    setFormError(null)
    document.getElementById(FIELD_IDS.title)?.focus()
  }

  /* ----- Budget suggestion (demo guidance) ----- */

  const durationHours = isDurationValue(values.duration) ? Number(values.duration) : null
  const suggestion =
    durationHours === null
      ? null
      : {
          min: roundToNearest50(durationHours * SUGGESTED_HOURLY_RATE.min),
          max: roundToNearest50(durationHours * SUGGESTED_HOURLY_RATE.max),
          mid: roundToNearest50(
            (durationHours * (SUGGESTED_HOURLY_RATE.min + SUGGESTED_HOURLY_RATE.max)) / 2,
          ),
        }

  /* ----- Submit ----- */

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    if (isSubmitting) return

    setHasSubmitted(true)
    setFormError(null)

    const currentErrors = validate(values, new Date())
    const firstInvalid = FIELD_ORDER.find((field) => currentErrors[field])
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus()
      return
    }

    const input = toRequestInput(values)
    if (!input) {
      setFormError('Some details could not be read. Please check the form and try again.')
      return
    }

    setIsSubmitting(true)

    // AppContext generates the ID, attaches the customer ID, sets status "open" and persists.
    const result = createRequest(input)

    if (!result.ok) {
      setIsSubmitting(false)
      setFormError(result.message)
      showToast({ variant: 'error', title: 'Request not posted', description: result.message })
      return
    }

    showToast({
      variant: 'success',
      title: 'Request posted',
      description: `"${result.data.title}" is now open for offers.`,
    })
    navigate('/my-activity')
  }

  /* ----- Render ----- */

  const titleError = visibleError('title')
  const descriptionError = visibleError('description')
  const categoryError = visibleError('category')
  const locationError = visibleError('location')
  const dateError = visibleError('date')
  const timeError = visibleError('time')
  const durationError = visibleError('duration')
  const budgetError = visibleError('budget')
  const instructionsError = visibleError('additionalInstructions')
  const selectedCategory = values.category ? getCategory(values.category) : undefined

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8 lg:py-12">
      <form noValidate onSubmit={handleSubmit} className="min-w-0 space-y-6">
        {(formError || (hasSubmitted && errorCount > 0)) && (
          <div
            role="alert"
            className="flex animate-fade-in items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {formError ??
                  `Please review ${errorCount} ${errorCount === 1 ? 'field' : 'fields'} highlighted below.`}
              </p>
              {!formError && (
                <p className="mt-0.5 text-red-600/80">Required fields are marked with *.</p>
              )}
            </div>
          </div>
        )}

        {/* 1. About the task */}
        <FormSection
          step={1}
          title="About the task"
          description="A clear title and description help the right helpers find your request."
        >
          <Field
            id={FIELD_IDS.title}
            label="Request title"
            hint="Summarise the task in one line."
            error={titleError}
            count={values.title.trim().length}
            maxCount={LIMITS.titleMax}
          >
            <input
              id={FIELD_IDS.title}
              type="text"
              value={values.title}
              onChange={handleTextChange('title')}
              onBlur={handleBlur('title')}
              maxLength={LIMITS.titleMax}
              placeholder="e.g. Accompany my mother to a hospital appointment"
              required
              aria-invalid={Boolean(titleError)}
              aria-describedby={ariaDescribedBy(FIELD_IDS.title, true, titleError)}
              className={`${controlClass(Boolean(titleError))} h-12 px-4`}
            />
          </Field>

          <Field
            id={FIELD_IDS.description}
            label="Detailed description"
            hint="What needs doing, who it is for, and anything that makes the task easier or harder."
            error={descriptionError}
            count={values.description.trim().length}
            maxCount={LIMITS.descriptionMax}
          >
            <textarea
              id={FIELD_IDS.description}
              rows={5}
              value={values.description}
              onChange={handleTextChange('description')}
              onBlur={handleBlur('description')}
              maxLength={LIMITS.descriptionMax}
              placeholder="e.g. My mother (68) has a routine eye check-up. I need someone to accompany her, help with registration and wait until the appointment is over."
              required
              aria-invalid={Boolean(descriptionError)}
              aria-describedby={ariaDescribedBy(FIELD_IDS.description, true, descriptionError)}
              className={`${controlClass(Boolean(descriptionError))} resize-y px-4 py-3 leading-relaxed`}
            />
          </Field>
        </FormSection>

        {/* 2. Category */}
        <FormSection
          step={2}
          title="Category"
          description="Pick the category that best matches your request. Helpers filter by category."
        >
          <fieldset aria-describedby={categoryError ? 'request-category-error' : undefined}>
            <legend className="mb-3 text-sm font-semibold text-ink">
              Select a category
              <span className="ml-0.5 text-brand" aria-hidden="true">
                *
              </span>
            </legend>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {REQUEST_CATEGORIES.map((category) => {
                const inputId = `request-category-${category.id}`
                const isChecked = values.category === category.id

                return (
                  <label
                    key={category.id}
                    htmlFor={inputId}
                    className={[
                      'relative flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-all duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/20',
                      isChecked
                        ? 'border-brand bg-brand-soft/60 shadow-sm'
                        : categoryError
                          ? 'border-red-200 bg-white hover:border-red-300'
                          : 'border-line bg-white hover:border-slate-300 hover:bg-surface',
                    ].join(' ')}
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name="category"
                      value={category.id}
                      checked={isChecked}
                      onChange={() => handleCategoryChange(category.id)}
                      onBlur={handleBlur('category')}
                      required
                      className="sr-only"
                    />
                    <span
                      className={[
                        'grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-200',
                        isChecked ? 'bg-brand text-white' : 'bg-brand-soft text-brand',
                      ].join(' ')}
                    >
                      <category.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="pr-5 text-sm font-semibold leading-snug text-navy">
                      {category.label}
                    </span>
                    {isChecked && (
                      <CircleCheck
                        className="absolute right-3 top-3 size-4 text-brand"
                        aria-hidden="true"
                      />
                    )}
                  </label>
                )
              })}
            </div>

            {selectedCategory && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-surface px-4 py-3 text-sm text-muted">
                <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden="true" />
                {selectedCategory.description}
              </p>
            )}
            <FieldError id="request-category" message={categoryError} />
          </fieldset>
        </FormSection>

        {/* 3. When and where */}
        <FormSection
          step={3}
          title="When and where"
          description="Tell helpers where to go and when you would like the assistance."
        >
          <Field
            id={FIELD_IDS.location}
            label="Location"
            hint="Area, landmark or address. Share exact details only with the helper you accept."
            error={locationError}
          >
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id={FIELD_IDS.location}
                type="text"
                value={values.location}
                onChange={handleTextChange('location')}
                onBlur={handleBlur('location')}
                placeholder="e.g. Model Town, Panipat"
                autoComplete="address-level2"
                required
                aria-invalid={Boolean(locationError)}
                aria-describedby={ariaDescribedBy(FIELD_IDS.location, true, locationError)}
                className={`${controlClass(Boolean(locationError))} h-12 pl-12 pr-4`}
              />
            </div>
            {values.location.trim() !== currentUser.location && (
              <button
                type="button"
                onClick={() => updateField('location', currentUser.location)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-muted transition-colors hover:border-brand/30 hover:text-brand"
              >
                <LocateFixed className="size-3.5" aria-hidden="true" />
                Use my area ({currentUser.location})
              </button>
            )}
          </Field>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <Field id={FIELD_IDS.date} label="Preferred date" error={dateError}>
              <div className="relative">
                <CalendarDays
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id={FIELD_IDS.date}
                  type="date"
                  value={values.date}
                  min={today}
                  onChange={handleTextChange('date')}
                  onBlur={handleBlur('date')}
                  required
                  aria-invalid={Boolean(dateError)}
                  aria-describedby={ariaDescribedBy(FIELD_IDS.date, false, dateError)}
                  className={`${controlClass(Boolean(dateError))} h-12 pl-12 pr-3`}
                />
              </div>
            </Field>

            <Field id={FIELD_IDS.time} label="Preferred time" error={timeError}>
              <div className="relative">
                <Clock
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id={FIELD_IDS.time}
                  type="time"
                  value={values.time}
                  onChange={handleTextChange('time')}
                  onBlur={handleBlur('time')}
                  required
                  aria-invalid={Boolean(timeError)}
                  aria-describedby={ariaDescribedBy(FIELD_IDS.time, false, timeError)}
                  className={`${controlClass(Boolean(timeError))} h-12 pl-12 pr-3`}
                />
              </div>
            </Field>

            <Field id={FIELD_IDS.duration} label="Expected duration" error={durationError}>
              <div className="relative">
                <Timer
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <select
                  id={FIELD_IDS.duration}
                  value={values.duration}
                  onChange={handleTextChange('duration')}
                  onBlur={handleBlur('duration')}
                  required
                  aria-invalid={Boolean(durationError)}
                  aria-describedby={ariaDescribedBy(FIELD_IDS.duration, false, durationError)}
                  className={[
                    controlClass(Boolean(durationError)),
                    'h-12 cursor-pointer appearance-none pl-12 pr-10',
                    values.duration ? '' : 'text-slate-400',
                  ].join(' ')}
                >
                  <option value="" disabled>
                    Select duration
                  </option>
                  {DURATION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="text-ink">
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </Field>
          </div>
        </FormSection>

        {/* 4. Budget and notes */}
        <FormSection
          step={4}
          title="Budget and notes"
          description="Set what you are willing to pay. Helpers can offer at, above or below your budget."
        >
          <Field
            id={FIELD_IDS.budget}
            label="Budget (INR)"
            hint={`Whole rupees between ${formatINR(LIMITS.budgetMin)} and ${formatINR(LIMITS.budgetMax)}.`}
            error={budgetError}
          >
            <div className="relative sm:max-w-xs">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 grid w-12 place-items-center border-r border-line text-base font-semibold text-muted"
              >
                ₹
              </span>
              <input
                id={FIELD_IDS.budget}
                type="text"
                inputMode="numeric"
                value={values.budget}
                onChange={handleBudgetChange}
                onBlur={handleBlur('budget')}
                placeholder="500"
                required
                aria-invalid={Boolean(budgetError)}
                aria-describedby={ariaDescribedBy(FIELD_IDS.budget, true, budgetError)}
                className={`${controlClass(Boolean(budgetError))} h-12 pl-16 pr-14 text-base font-semibold tabular-nums`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted"
              >
                INR
              </span>
            </div>
          </Field>

          {suggestion && durationHours !== null && (
            <div className="flex flex-col gap-3 rounded-2xl border border-brand/15 bg-brand-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink">
                <span className="font-semibold">Suggested for {formatDuration(durationHours)}:</span>{' '}
                {formatINR(suggestion.min)} – {formatINR(suggestion.max)}
                <span className="mt-0.5 block text-xs text-muted">
                  Demo guidance based on {formatINR(SUGGESTED_HOURLY_RATE.min)}–
                  {formatINR(SUGGESTED_HOURLY_RATE.max)} per hour.
                </span>
              </p>
              {values.budget !== String(suggestion.mid) && (
                <button
                  type="button"
                  onClick={() => updateField('budget', String(suggestion.mid))}
                  className="shrink-0 rounded-full border border-brand/20 bg-white px-4 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand/40 hover:bg-brand hover:text-white"
                >
                  Use {formatINR(suggestion.mid)}
                </button>
              )}
            </div>
          )}

          <Field
            id={FIELD_IDS.additionalInstructions}
            label="Additional instructions"
            optional
            hint="Language preferences, accessibility needs, items to bring, or who to ask for on arrival."
            error={instructionsError}
            count={values.additionalInstructions.trim().length}
            maxCount={LIMITS.instructionsMax}
          >
            <textarea
              id={FIELD_IDS.additionalInstructions}
              rows={3}
              value={values.additionalInstructions}
              onChange={handleTextChange('additionalInstructions')}
              onBlur={handleBlur('additionalInstructions')}
              maxLength={LIMITS.instructionsMax}
              placeholder="e.g. She prefers Hindi and walks slowly. Please call when you arrive."
              aria-invalid={Boolean(instructionsError)}
              aria-describedby={ariaDescribedBy(
                FIELD_IDS.additionalInstructions,
                true,
                instructionsError,
              )}
              className={`${controlClass(Boolean(instructionsError))} resize-y px-4 py-3 leading-relaxed`}
            />
          </Field>
        </FormSection>

        {/* Actions */}
        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            Your request will be visible to helpers as soon as you post it.
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              disabled={!isDirty || isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear form
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
              {isSubmitting ? 'Posting…' : 'Post request'}
            </button>
          </div>
        </div>
      </form>

      <Sidebar values={values} user={currentUser} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function PostRequest() {
  const { role } = useAppContext()

  return (
    <>
      <section className="border-b border-line bg-white bg-dots">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand">
            New request
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            Post a request
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
            Tell helpers in your area what you need. The clearer your request, the better the
            offers you will receive.
          </p>
        </div>
      </section>

      {role === 'customer' ? <PostRequestForm /> : <HelperModeNotice />}
    </>
  )
}
