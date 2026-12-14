import { useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowUpDown,
  ChevronDown,
  CirclePlus,
  ClipboardList,
  HandHelping,
  Inbox,
  LayoutGrid,
  LoaderCircle,
  MapPin,
  Search,
  SearchX,
  SlidersHorizontal,
  TriangleAlert,
  UserRound,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import RequestCard from '../components/requests/RequestCard'
import RequestDetailsModal from '../components/requests/RequestDetailsModal'
import SubmitOfferModal from '../components/requests/SubmitOfferModal'
import { REQUEST_CATEGORIES, getCategory } from '../data/categories'
import type { CategoryId } from '../data/categories'
import { DEMO_ACCOUNTS } from '../data/mockData'
import { useAppContext } from '../hooks/useAppContext'
import { useDebouncedSearchParam } from '../hooks/useDebouncedSearchParam'
import { useToast } from '../hooks/useToast'
import {
  BROWSE_PARAMS,
  SORT_OPTIONS,
  getDefaultSort,
  isSortOption,
  parseBrowseFilters,
} from '../lib/search-params'
import type { BrowseParamName, ParsedBrowseFilters, SortOption, StatusFilter } from '../lib/search-params'
import { formatINR } from '../utils/format'
import { getOfferEligibility } from '../utils/offerEligibility'
import type { OfferEligibility } from '../utils/offerEligibility'
import type { AssistanceRequest, Offer } from '../types'

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */

type ParamUpdates = Partial<Record<BrowseParamName, string | null>>

type ActiveModal =
  | { kind: 'details'; requestId: string }
  | { kind: 'offer'; requestId: string }
  | null

type BudgetPreset = {
  label: string
  min: number | null
  max: number | null
}

type ActiveChip = {
  id: string
  label: string
  onRemove: () => void
}

const BUDGET_PRESETS: readonly BudgetPreset[] = [
  { label: 'Up to ₹400', min: null, max: 400 },
  { label: '₹400 – ₹600', min: 400, max: 600 },
  { label: '₹600+', min: 600, max: null },
]

const STATUS_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'open', label: 'Open only' },
  { value: 'all', label: 'All requests' },
]

/** Common words ignored when matching search terms. */
const STOP_WORDS: ReadonlySet<string> = new Set([
  'a', 'an', 'and', 'the', 'for', 'with', 'to', 'of', 'in', 'on', 'at', 'my', 'me',
  'need', 'needed', 'help', 'helper', 'someone', 'please', 'assistance',
])

const RESULTS_SECTION_ID = 'browse-results'

/* ------------------------------------------------------------------ */
/* Filtering & sorting (pure)                                          */
/* ------------------------------------------------------------------ */

type ScoredRequest = {
  request: AssistanceRequest
  score: number
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function getSearchTokens(query: string): string[] {
  const words = normalize(query).split(' ').filter(Boolean)
  const meaningful = words.filter((word) => word.length > 1 && !STOP_WORDS.has(word))
  return meaningful.length > 0 ? meaningful : words
}

/** Title matches weigh more than description matches. 0 = no match. */
function scoreRequest(request: AssistanceRequest, tokens: readonly string[]): number {
  const title = normalize(request.title)
  const description = normalize(request.description)

  return tokens.reduce((score, token) => {
    if (title.includes(token)) return score + 2
    if (description.includes(token)) return score + 1
    return score
  }, 0)
}

function orderedRange(min: number | null, max: number | null): [number | null, number | null] {
  if (min !== null && max !== null && min > max) return [max, min]
  return [min, max]
}

function compareRequests(a: ScoredRequest, b: ScoredRequest, sort: SortOption): number {
  const newest = b.request.createdAt.localeCompare(a.request.createdAt)

  switch (sort) {
    case 'relevance':
      return b.score - a.score || newest
    case 'newest':
      return newest
    case 'budget-high':
      return b.request.budget - a.request.budget || newest
    case 'budget-low':
      return a.request.budget - b.request.budget || newest
    case 'soonest':
      return (
        `${a.request.date}T${a.request.time}`.localeCompare(`${b.request.date}T${b.request.time}`) || newest
      )
  }
}

function filterAndSortRequests(
  requests: readonly AssistanceRequest[],
  filters: ParsedBrowseFilters,
): AssistanceRequest[] {
  const tokens = filters.query.trim() ? getSearchTokens(filters.query) : []
  const location = normalize(filters.location)
  const [minBudget, maxBudget] = orderedRange(filters.minBudget, filters.maxBudget)

  const matches: ScoredRequest[] = []

  for (const request of requests) {
    if (filters.status === 'open' && request.status !== 'open') continue
    if (filters.category && request.category !== filters.category) continue
    if (location && !normalize(request.location).includes(location)) continue
    if (minBudget !== null && request.budget < minBudget) continue
    if (maxBudget !== null && request.budget > maxBudget) continue

    const score = tokens.length > 0 ? scoreRequest(request, tokens) : 0
    if (tokens.length > 0 && score === 0) continue

    matches.push({ request, score })
  }

  return matches.sort((a, b) => compareRequests(a, b, filters.sort)).map((match) => match.request)
}

function formatBudgetRange(min: number | null, max: number | null): string {
  const [low, high] = orderedRange(min, max)
  if (low !== null && high !== null) return `${formatINR(low)} – ${formatINR(high)}`
  if (low !== null) return `${formatINR(low)}+`
  if (high !== null) return `Up to ${formatINR(high)}`
  return ''
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '').slice(0, 6)
}

/* ------------------------------------------------------------------ */
/* Small presentational components                                     */
/* ------------------------------------------------------------------ */

type FilterGroupProps = {
  title: string
  children: ReactNode
}

function FilterGroup({ title, children }: FilterGroupProps) {
  return (
    <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{title}</h3>
      {children}
    </div>
  )
}

type CategoryOptionProps = {
  label: string
  icon: LucideIcon
  count: number
  active: boolean
  onSelect: () => void
}

function CategoryOption({ label, icon: Icon, count, active, onSelect }: CategoryOptionProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={[
        'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors duration-200',
        active ? 'bg-brand-soft font-semibold text-navy' : 'text-ink hover:bg-surface',
      ].join(' ')}
    >
      <Icon className={`size-4 shrink-0 ${active ? 'text-brand' : 'text-muted'}`} aria-hidden="true" />
      <span className="flex-1 leading-snug">{label}</span>
      <span
        className={['rounded-full px-2 py-0.5 text-xs tabular-nums', active ? 'bg-white text-brand' : 'bg-surface text-muted'].join(' ')}
      >
        {count}
      </span>
    </button>
  )
}

type RoleBannerProps = {
  isHelper: boolean
  userName: string
  pendingOffers: number
  onSwitchToHelper: () => void
}

function RoleBanner({ isHelper, userName, pendingOffers, onSwitchToHelper }: RoleBannerProps) {
  if (isHelper) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-brand/15 bg-brand-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white">
            <HandHelping className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold text-navy">Browsing as {userName} · Helper</p>
            <p className="mt-0.5 text-sm text-muted">
              Submit offers on open requests. Customers review offers and choose their helper.
            </p>
          </div>
        </div>
        <Link
          to="/my-activity?tab=offers"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-brand/20 bg-white px-4 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand/40"
        >
          <ClipboardList className="size-4" aria-hidden="true" />
          My offers
          {pendingOffers > 0 && (
            <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white">{pendingOffers} pending</span>
          )}
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-navy">
          <UserRound className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold text-navy">You are in Customer mode as {userName}</p>
          <p className="mt-0.5 text-sm text-muted">
            You can browse every request, but only helpers can submit offers. Your own requests are marked.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onSwitchToHelper}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
        >
          <HandHelping className="size-4" aria-hidden="true" />
          Switch to Helper
        </button>
        <Link
          to="/post-request"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface"
        >
          <CirclePlus className="size-4" aria-hidden="true" />
          Post a request
        </Link>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function BrowseRequests() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseBrowseFilters(searchParams), [searchParams])
  const { requests, offers, currentUser, role, switchRole, getUserById } = useAppContext()
  const { showToast } = useToast()

  // Text inputs keep local state and are written to the URL after a short pause.
  const queryInput = useDebouncedSearchParam(BROWSE_PARAMS.query)
  const locationInput = useDebouncedSearchParam(BROWSE_PARAMS.location)
  const minBudgetInput = useDebouncedSearchParam(BROWSE_PARAMS.minBudget, 400)
  const maxBudgetInput = useDebouncedSearchParam(BROWSE_PARAMS.maxBudget, 400)
  const isUpdating =
    queryInput.isPending || locationInput.isPending || minBudgetInput.isPending || maxBudgetInput.isPending

  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const [showFilters, setShowFilters] = useState<boolean>(false)

  const hasQuery = filters.query.trim() !== ''

  /* ----- Derived data (recomputed whenever context data changes) ----- */

  const results = useMemo(() => filterAndSortRequests(requests, filters), [requests, filters])

  const offerCountByRequest = useMemo(() => {
    const counts = new Map<string, number>()
    for (const offer of offers) counts.set(offer.requestId, (counts.get(offer.requestId) ?? 0) + 1)
    return counts
  }, [offers])

  const myOfferByRequest = useMemo(() => {
    const mine = new Map<string, Offer>()
    for (const offer of offers) {
      if (offer.helperId === currentUser.id) mine.set(offer.requestId, offer)
    }
    return mine
  }, [offers, currentUser.id])

  const statusScoped = useMemo(
    () => (filters.status === 'open' ? requests.filter((request) => request.status === 'open') : requests),
    [requests, filters.status],
  )

  const categoryCounts = useMemo(() => {
    const counts = new Map<CategoryId, number>()
    for (const request of statusScoped) counts.set(request.category, (counts.get(request.category) ?? 0) + 1)
    return counts
  }, [statusScoped])

  const locationSuggestions = useMemo(
    () => Array.from(new Set(requests.map((request) => request.location))).sort((a, b) => a.localeCompare(b)),
    [requests],
  )

  const openRequests = requests.filter((request) => request.status === 'open')
  const averageBudget =
    openRequests.length > 0
      ? Math.round(openRequests.reduce((sum, request) => sum + request.budget, 0) / openRequests.length)
      : null
  const myPendingOffers = offers.filter(
    (offer) => offer.helperId === currentUser.id && offer.status === 'pending',
  ).length

  const eligibilityFor = (request: AssistanceRequest): OfferEligibility =>
    getOfferEligibility(request, currentUser, myOfferByRequest.get(request.id))

  /* ----- URL updates (non-text filters apply immediately) ----- */

  const updateParams = (updates: ParamUpdates): void => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(updates)) {
          if (value === null || value === undefined || value === '') next.delete(key)
          else next.set(key, value)
        }
        return next
      },
      { replace: true },
    )
  }

  const clearAllFilters = (): void => {
    const next = new URLSearchParams()
    const sort = searchParams.get(BROWSE_PARAMS.sort)
    if (sort && sort !== 'relevance') next.set(BROWSE_PARAMS.sort, sort)
    setSearchParams(next, { replace: true })
  }

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const value = event.target.value
    if (!isSortOption(value)) return
    updateParams({ [BROWSE_PARAMS.sort]: value === getDefaultSort(filters.query) ? null : value })
  }

  const isPresetActive = (preset: BudgetPreset): boolean =>
    filters.minBudget === preset.min && filters.maxBudget === preset.max

  const handlePresetClick = (preset: BudgetPreset): void => {
    const deselect = isPresetActive(preset)
    updateParams({
      [BROWSE_PARAMS.minBudget]: deselect || preset.min === null ? null : String(preset.min),
      [BROWSE_PARAMS.maxBudget]: deselect || preset.max === null ? null : String(preset.max),
    })
  }

  const setCategory = (category: CategoryId | null): void => {
    updateParams({ [BROWSE_PARAMS.category]: category })
  }

  const setStatus = (status: StatusFilter): void => {
    updateParams({ [BROWSE_PARAMS.status]: status === 'open' ? null : status })
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>): void => {
    // Filters apply live; this only stops a page reload on Enter.
    event.preventDefault()
  }

  const showResults = (): void => {
    setShowFilters(false)
    window.requestAnimationFrame(() => {
      document.getElementById(RESULTS_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  /* ----- Role & modals ----- */

  const handleSwitchToHelper = (): void => {
    switchRole('helper')
    showToast({
      variant: 'info',
      title: 'Helper mode on',
      description: `You are now browsing as ${DEMO_ACCOUNTS.helper.name} and can submit offers.`,
    })
  }

  const openDetails = (requestId: string): void => setActiveModal({ kind: 'details', requestId })
  const openOffer = (requestId: string): void => setActiveModal({ kind: 'offer', requestId })
  const closeModal = (): void => setActiveModal(null)

  const activeRequest = activeModal ? requests.find((request) => request.id === activeModal.requestId) : undefined

  const handleOfferSubmitted = (offer: Offer): void => {
    const request = requests.find((item) => item.id === offer.requestId)
    setActiveModal(null)
    showToast({
      variant: 'success',
      title: 'Offer submitted',
      description: request
        ? `Your offer of ${formatINR(offer.proposedPrice)} for "${request.title}" was sent to the customer.`
        : `Your offer of ${formatINR(offer.proposedPrice)} was sent to the customer.`,
    })
  }

  /* ----- Active filter chips ----- */

  const activeChips: ActiveChip[] = []

  if (hasQuery) {
    activeChips.push({
      id: 'query',
      label: `“${filters.query.trim()}”`,
      onRemove: () => updateParams({ [BROWSE_PARAMS.query]: null }),
    })
  }
  if (filters.location.trim()) {
    activeChips.push({
      id: 'location',
      label: `Near ${filters.location.trim()}`,
      onRemove: () => updateParams({ [BROWSE_PARAMS.location]: null }),
    })
  }
  if (filters.category) {
    activeChips.push({
      id: 'category',
      label: getCategory(filters.category)?.label ?? 'Category',
      onRemove: () => setCategory(null),
    })
  }
  if (filters.minBudget !== null || filters.maxBudget !== null) {
    activeChips.push({
      id: 'budget',
      label: formatBudgetRange(filters.minBudget, filters.maxBudget),
      onRemove: () => updateParams({ [BROWSE_PARAMS.minBudget]: null, [BROWSE_PARAMS.maxBudget]: null }),
    })
  }
  if (filters.status === 'all') {
    activeChips.push({ id: 'status', label: 'Including booked and completed', onRemove: () => setStatus('open') })
  }

  const hasActiveFilters = activeChips.length > 0
  const sidebarFilterCount =
    (filters.category ? 1 : 0) +
    (filters.minBudget !== null || filters.maxBudget !== null ? 1 : 0) +
    (filters.status === 'all' ? 1 : 0)
  const budgetRangeInverted =
    filters.minBudget !== null && filters.maxBudget !== null && filters.minBudget > filters.maxBudget

  const sortOptions = SORT_OPTIONS.filter((option) => option.value !== 'relevance' || hasQuery)

  const inputClass =
    'h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-4 text-[15px] text-ink transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/10'

  const budgetInputClass =
    'h-10 w-full rounded-xl border border-line bg-white pl-7 pr-2 text-sm tabular-nums text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10'

  /* ----- Render ----- */

  return (
    <>
      {/* Header */}
      <section className="border-b border-line bg-white bg-dots">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand">Helper marketplace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">Find opportunities to help</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
            Discover assistance requests and earn by helping people.
          </p>

          <dl className="mt-8 flex flex-wrap gap-3">
            <div className="rounded-2xl border border-line bg-white px-4 py-3 shadow-sm">
              <dt className="text-xs font-medium text-muted">Open requests</dt>
              <dd className="mt-0.5 text-xl font-bold text-navy tabular-nums">{openRequests.length}</dd>
            </div>
            <div className="rounded-2xl border border-line bg-white px-4 py-3 shadow-sm">
              <dt className="text-xs font-medium text-muted">Average budget</dt>
              <dd className="mt-0.5 text-xl font-bold text-navy tabular-nums">
                {averageBudget === null ? '—' : formatINR(averageBudget)}
              </dd>
            </div>
            <div className="rounded-2xl border border-line bg-white px-4 py-3 shadow-sm">
              <dt className="text-xs font-medium text-muted">Categories</dt>
              <dd className="mt-0.5 text-xl font-bold text-navy tabular-nums">{REQUEST_CATEGORIES.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <RoleBanner
          isHelper={role === 'helper'}
          userName={currentUser.name}
          pendingOffers={myPendingOffers}
          onSwitchToHelper={handleSwitchToHelper}
        />

        {/* Search bar */}
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="grid gap-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6 md:grid-cols-[1.4fr_1fr_0.9fr] md:items-end"
        >
          <div>
            <label htmlFor="browse-query" className="mb-2 block text-sm font-semibold text-ink">
              Search requests
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="browse-query"
                type="search"
                value={queryInput.value}
                onChange={(event) => queryInput.setValue(event.target.value)}
                placeholder="Search titles and descriptions"
                autoComplete="off"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="browse-location" className="mb-2 block text-sm font-semibold text-ink">
              Location
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="browse-location"
                type="text"
                list="browse-location-options"
                value={locationInput.value}
                onChange={(event) => locationInput.setValue(event.target.value)}
                placeholder="Area or city"
                autoComplete="off"
                className={inputClass}
              />
              <datalist id="browse-location-options">
                {locationSuggestions.map((location) => (
                  <option key={location} value={location} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label htmlFor="browse-sort" className="mb-2 block text-sm font-semibold text-ink">
              Sort by
            </label>
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <select
                id="browse-sort"
                value={filters.sort}
                onChange={handleSortChange}
                className={`${inputClass} appearance-none pr-10`}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            </div>
          </div>
        </form>

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          {/* Filters sidebar */}
          <aside
            id="browse-filters"
            aria-label="Filters"
            className={`${showFilters ? 'block' : 'hidden'} lg:sticky lg:top-24 lg:block lg:self-start`}
          >
            <div className="space-y-5 overscroll-contain rounded-3xl border border-line bg-white p-5 shadow-card lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-semibold text-navy">
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-sm font-semibold text-brand transition-colors hover:text-brand-dark"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <FilterGroup title="Category">
                <ul className="space-y-1">
                  <li>
                    <CategoryOption
                      label="All categories"
                      icon={LayoutGrid}
                      count={statusScoped.length}
                      active={filters.category === null}
                      onSelect={() => setCategory(null)}
                    />
                  </li>
                  {REQUEST_CATEGORIES.map((category) => (
                    <li key={category.id}>
                      <CategoryOption
                        label={category.label}
                        icon={category.icon}
                        count={categoryCounts.get(category.id) ?? 0}
                        active={filters.category === category.id}
                        onSelect={() => setCategory(category.id)}
                      />
                    </li>
                  ))}
                </ul>
              </FilterGroup>

              <FilterGroup title="Budget range (INR)">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="browse-min-budget" className="mb-1.5 block text-xs font-medium text-muted">
                      Minimum
                    </label>
                    <div className="relative">
                      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
                        ₹
                      </span>
                      <input
                        id="browse-min-budget"
                        type="text"
                        inputMode="numeric"
                        value={minBudgetInput.value}
                        onChange={(event) => minBudgetInput.setValue(digitsOnly(event.target.value))}
                        placeholder="0"
                        className={budgetInputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="browse-max-budget" className="mb-1.5 block text-xs font-medium text-muted">
                      Maximum
                    </label>
                    <div className="relative">
                      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
                        ₹
                      </span>
                      <input
                        id="browse-max-budget"
                        type="text"
                        inputMode="numeric"
                        value={maxBudgetInput.value}
                        onChange={(event) => maxBudgetInput.setValue(digitsOnly(event.target.value))}
                        placeholder="Any"
                        className={budgetInputClass}
                      />
                    </div>
                  </div>
                </div>

                {budgetRangeInverted && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700">
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    The minimum is higher than the maximum, so results show{' '}
                    {formatBudgetRange(filters.minBudget, filters.maxBudget)}.
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {BUDGET_PRESETS.map((preset) => {
                    const active = isPresetActive(preset)
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        aria-pressed={active}
                        className={[
                          'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                          active
                            ? 'border-brand/30 bg-brand-soft text-navy'
                            : 'border-line bg-white text-muted hover:border-slate-300 hover:text-ink',
                        ].join(' ')}
                      >
                        {preset.label}
                      </button>
                    )
                  })}
                </div>
              </FilterGroup>

              <FilterGroup title="Status">
                <div role="group" aria-label="Request status" className="grid grid-cols-2 gap-1 rounded-full border border-line bg-surface p-1">
                  {STATUS_OPTIONS.map((option) => {
                    const active = filters.status === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setStatus(option.value)}
                        aria-pressed={active}
                        className={[
                          'rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                          active ? 'bg-white text-navy shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink',
                        ].join(' ')}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Booked and completed requests cannot receive new offers.
                </p>
              </FilterGroup>

              <button
                type="button"
                onClick={showResults}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-brand text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark lg:hidden"
              >
                Show {results.length} {results.length === 1 ? 'result' : 'results'}
              </button>
            </div>
          </aside>

          {/* Results */}
          <section id={RESULTS_SECTION_ID} aria-labelledby="results-heading" className="min-w-0 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 id="results-heading" aria-live="polite" className="text-sm text-muted">
                  Showing <span className="font-semibold text-ink">{results.length}</span>{' '}
                  {results.length === 1 ? 'request' : 'requests'}
                </h2>
                {isUpdating && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand">
                    <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                    Updating…
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                aria-expanded={showFilters}
                aria-controls="browse-filters"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface lg:hidden"
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                {showFilters ? 'Hide filters' : 'Filters'}
                {sidebarFilterCount > 0 && (
                  <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white">{sidebarFilterCount}</span>
                )}
              </button>
            </div>

            {hasActiveFilters && (
              <ul className="mt-4 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <li key={chip.id} className="max-w-full">
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Remove filter: ${chip.label}`}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand/20 bg-brand-soft px-3 py-1 text-sm font-medium text-navy transition-colors hover:border-brand/40"
                    >
                      <span className="truncate">{chip.label}</span>
                      <X className="size-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-2 py-1 text-sm font-semibold text-muted transition-colors hover:text-brand"
                  >
                    Clear all
                  </button>
                </li>
              </ul>
            )}

            {results.length > 0 ? (
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {results.map((request, index) => (
                  <li key={request.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
                    <RequestCard
                      request={request}
                      customer={getUserById(request.customerId)}
                      offerCount={offerCountByRequest.get(request.id) ?? 0}
                      eligibility={eligibilityFor(request)}
                      onViewDetails={openDetails}
                      onSubmitOffer={openOffer}
                      onSwitchToHelper={handleSwitchToHelper}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
                  {hasActiveFilters ? (
                    <SearchX className="size-7" aria-hidden="true" />
                  ) : (
                    <Inbox className="size-7" aria-hidden="true" />
                  )}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-navy">
                  {hasActiveFilters ? 'No requests match your filters' : 'No open requests right now'}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                  {hasActiveFilters
                    ? 'Try a different search term, a wider budget range, or another category.'
                    : 'New requests appear here automatically as soon as customers post them.'}
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
                    >
                      Clear all filters
                    </button>
                  )}
                  {role === 'customer' && (
                    <Link
                      to="/post-request"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface"
                    >
                      <CirclePlus className="size-4" aria-hidden="true" />
                      Post a request
                    </Link>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {activeModal?.kind === 'details' && activeRequest && (
        <RequestDetailsModal
          request={activeRequest}
          customer={getUserById(activeRequest.customerId)}
          offerCount={offerCountByRequest.get(activeRequest.id) ?? 0}
          eligibility={eligibilityFor(activeRequest)}
          onClose={closeModal}
          onSubmitOffer={() => openOffer(activeRequest.id)}
          onSwitchToHelper={handleSwitchToHelper}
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
    </>
  )
}
