import type { CategoryId } from '../data/categories'

/** Query-string keys shared by the homepage and the Browse Requests page. */
export const BROWSE_PARAMS = {
  query: 'q',
  location: 'location',
  category: 'category',
} as const

export type BrowseFilters = {
  query?: string
  location?: string
  category?: CategoryId
}

/** Builds a `/browse-requests` URL, omitting empty filters. */
export function buildBrowseRequestsUrl(filters: BrowseFilters = {}): string {
  const params = new URLSearchParams()

  const query = filters.query?.trim()
  const location = filters.location?.trim()

  if (query) params.set(BROWSE_PARAMS.query, query)
  if (location) params.set(BROWSE_PARAMS.location, location)
  if (filters.category) params.set(BROWSE_PARAMS.category, filters.category)

  const search = params.toString()
  return search ? `/browse-requests?${search}` : '/browse-requests'
}
