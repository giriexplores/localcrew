import type { AssistanceRequest, Offer, RequestStatus, User } from '../types'

/**
 * What the current user can do with a request, as a discriminated union.
 * Mirrors the rules enforced by AppContext.submitOffer, so the UI never
 * shows an action that the context would reject.
 */
export type OfferEligibility =
  | { kind: 'can-offer' }
  | { kind: 'not-helper' }
  | { kind: 'own-request' }
  | { kind: 'already-offered'; offer: Offer }
  | { kind: 'not-open'; status: Exclude<RequestStatus, 'open'> }

export function getOfferEligibility(
  request: AssistanceRequest,
  user: User,
  existingOffer: Offer | undefined,
): OfferEligibility {
  if (request.customerId === user.id) return { kind: 'own-request' }
  if (existingOffer) return { kind: 'already-offered', offer: existingOffer }
  if (request.status !== 'open') return { kind: 'not-open', status: request.status }
  if (user.role !== 'helper') return { kind: 'not-helper' }
  return { kind: 'can-offer' }
}

/** Explanation shown when an offer cannot be made. Empty string when it can. */
export function getEligibilityMessage(eligibility: OfferEligibility): string {
  switch (eligibility.kind) {
    case 'can-offer':
      return ''
    case 'not-helper':
      return 'Only helpers can submit offers. Switch to Helper mode to make an offer on this request.'
    case 'own-request':
      return 'This is your own request, so you cannot make an offer on it.'
    case 'already-offered':
      return 'You have already made an offer on this request. Only one offer per request is allowed.'
    case 'not-open':
      return `This request is ${eligibility.status} and is no longer accepting offers.`
  }
}
