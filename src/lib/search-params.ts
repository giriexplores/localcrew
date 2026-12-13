import { isCategoryId } from '../data/categories'
import type { CategoryId } from '../data/categories'

/** Query-string keys shared by the homepage, Post Request and Browse Requests pages. */
export const BROWSE_PARAMS = {
  query: 'q',
  location: 'location',
  category: 'category',
  minBudget: 'min',
  maxBudget: 'max',
  sort: 'sort',
  status: 'status',
} as const

export type BrowseParamName = (typeof BROWSE_PARAMS)[keyof typeof BROWSE_PARAMS]

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Best match' },
  { value: 'newest', label: 'Newest first' },
  { value: 'budget-high', label: 'Budget: high to low' },
  { value: 'budget-low', label: 'Budget: low to high' },
  { value: 'soonest', label: 'Date: soonest first' },
] as const satisfies readonly { value: string; label: string }[]

export type SortOption = (typeof SORT_OPTIONS)[number]['value']

/** "open" shows only requests accepting offers; "all" includes booked and completed. */
export const STATUS_FILTERS = ['open', 'all'] as const
export type StatusFilter = (typeof STATUS_FILTERS)[number]

export type BrowseFilters = {
  query?: string
  location?: string
  category?: CategoryId
  minBudget?: number
  maxBudget?: number
  sort?: SortOption
  status?: StatusFilter
}

export type ParsedBrowseFilters = {
  /** Raw text (untrimmed) so inputs can mirror it exactly. */
  query: string
  location: string
  category: CategoryId | null
  minBudget: number | null
  maxBudget: number | null
  sort: SortOption
  status: StatusFilter
}

export function isSortOption(value: unknown): value is SortOption {
  return SORT_OPTIONS.some((option) => option.value === value)
}

export function isStatusFilter(value: unknown): value is StatusFilter {
  return STATUS_FILTERS.some((status) => status === value)
}

/** With a search term, results default to "Best match"; otherwise "Newest first". */
export function getDefaultSort(query: string): SortOption {
  return query.trim() ? 'relevance' : 'newest'
}

function parseBudget(value: string | null): number | null {
  if (value === null || value.trim() === '') return null
  const amount = Number(value)
  return Number.isFinite(amount) && amount >= 0 ? Math.floor(amount) : null
}

export function parseBrowseFilters(params: URLSearchParams): ParsedBrowseFilters {
  const query = params.get(BROWSE_PARAMS.query) ?? ''
  const category = params.get(BROWSE_PARAMS.category)
  const sort = params.get(BROWSE_PARAMS.sort)
  const status = params.get(BROWSE_PARAMS.status)

  const requestedSort = isSortOption(sort) ? sort : getDefaultSort(query)
  // "Best match" is meaningless without a search term.
  const effectiveSort = requestedSort === 'relevance' && !query.trim() ? 'newest' : requestedSort

  return {
    query,
    location: params.get(BROWSE_PARAMS.location) ?? '',
    category: isCategoryId(category) ? category : null,
    minBudget: parseBudget(params.get(BROWSE_PARAMS.minBudget)),
    maxBudget: parseBudget(params.get(BROWSE_PARAMS.maxBudget)),
    sort: effectiveSort,
    status: isStatusFilter(status) ? status : 'open',
  }
}

/** Builds a `/browse-requests` URL, omitting empty and default filters. */
export function buildBrowseRequestsUrl(filters: BrowseFilters = {}): string {
  const params = new URLSearchParams()

  const query = filters.query?.trim()
  const location = filters.location?.trim()

  if (query) params.set(BROWSE_PARAMS.query, query)
  if (location) params.set(BROWSE_PARAMS.location, location)
  if (filters.category) params.set(BROWSE_PARAMS.category, filters.category)
  if (filters.minBudget !== undefined) params.set(BROWSE_PARAMS.minBudget, String(filters.minBudget))
  if (filters.maxBudget !== undefined) params.set(BROWSE_PARAMS.maxBudget, String(filters.maxBudget))
  if (filters.sort && filters.sort !== getDefaultSort(query ?? '')) {
    params.set(BROWSE_PARAMS.sort, filters.sort)
  }
  if (filters.status && filters.status !== 'open') params.set(BROWSE_PARAMS.status, filters.status)

  const search = params.toString()
  return search ? `/browse-requests?${search}` : '/browse-requests'
}
