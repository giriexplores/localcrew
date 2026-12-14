import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  CirclePlus,
  ClipboardList,
  HandHelping,
  House,
  Menu,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Logo from './Logo'
import { DEMO_ACCOUNTS } from '../data/mockData'
import { useAppContext } from '../hooks/useAppContext'
import { useToast } from '../hooks/useToast'
import type { UserRole } from '../types'

/* ------------------------------------------------------------------ */
/* Navigation model                                                    */
/* ------------------------------------------------------------------ */

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  /** Only match the exact path (needed for "/"). */
  end?: boolean
  /** Shows the "needs attention" counter. */
  showActivityBadge?: boolean
}

const NAV_LINKS: readonly NavItem[] = [
  { label: 'Home', to: '/', icon: House, end: true },
  { label: 'Browse Requests', to: '/browse-requests', icon: Search },
  { label: 'My Activity', to: '/my-activity', icon: ClipboardList, showActivityBadge: true },
]

const POST_REQUEST_LINK = {
  label: 'Post a Request',
  to: '/post-request',
  icon: CirclePlus,
} as const satisfies NavItem

type RoleOption = {
  value: UserRole
  label: string
  icon: LucideIcon
  hint: string
}

const ROLE_OPTIONS: readonly RoleOption[] = [
  {
    value: 'customer',
    label: 'Customer',
    icon: UserRound,
    hint: 'Post requests, compare offers and manage your bookings.',
  },
  {
    value: 'helper',
    label: 'Helper',
    icon: HandHelping,
    hint: 'Browse requests, submit offers and manage your assignments.',
  },
]

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

type LinkState = { isActive: boolean }

const desktopLinkClass = ({ isActive }: LinkState): string =>
  [
    'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200 lg:px-4',
    isActive ? 'bg-brand-soft text-navy' : 'text-muted hover:bg-surface hover:text-ink',
  ].join(' ')

const mobileLinkClass = ({ isActive }: LinkState): string =>
  [
    'flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors',
    isActive ? 'bg-brand-soft text-navy' : 'text-ink hover:bg-surface',
  ].join(' ')

const ctaClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

type AttentionCount = {
  count: number
  label: string
}

/** Customers: pending offers on their open requests. Helpers: confirmed bookings. */
function useAttentionCount(): AttentionCount {
  const { role, currentUser, requests, offers, bookings } = useAppContext()

  return useMemo<AttentionCount>(() => {
    if (role === 'customer') {
      const openRequestIds = new Set(
        requests
          .filter((request) => request.customerId === currentUser.id && request.status === 'open')
          .map((request) => request.id),
      )
      const count = offers.filter(
        (offer) => offer.status === 'pending' && openRequestIds.has(offer.requestId),
      ).length
      return { count, label: count === 1 ? 'offer to review' : 'offers to review' }
    }

    const count = bookings.filter(
      (booking) => booking.helperId === currentUser.id && booking.status === 'confirmed',
    ).length
    return { count, label: count === 1 ? 'active booking' : 'active bookings' }
  }, [role, currentUser.id, requests, offers, bookings])
}

type CountBadgeProps = {
  count: number
  label: string
}

function CountBadge({ count, label }: CountBadgeProps) {
  if (count === 0) return null

  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold leading-none text-white tabular-nums">
      <span aria-hidden="true">{count > 9 ? '9+' : count}</span>
      <span className="sr-only">
        , {count} {label}
      </span>
    </span>
  )
}

type RoleSwitchProps = {
  role: UserRole
  onChange: (role: UserRole) => void
  /** Stretches to full width and always shows labels (mobile menu). */
  fullWidth?: boolean
}

function RoleSwitch({ role, onChange, fullWidth = false }: RoleSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Switch demo role"
      className={[
        'inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-1',
        fullWidth ? 'w-full' : '',
      ].join(' ')}
    >
      {ROLE_OPTIONS.map((option) => {
        const isActive = option.value === role
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            title={`View as ${option.label.toLowerCase()}`}
            onClick={() => onChange(option.value)}
            className={[
              'inline-flex items-center justify-center gap-1.5 rounded-full px-3 font-semibold transition-all duration-200',
              fullWidth ? 'flex-1 py-2.5 text-sm' : 'py-1.5 text-xs',
              isActive ? 'bg-white text-navy shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink',
            ].join(' ')}
          >
            <option.icon className="size-3.5" aria-hidden="true" />
            <span className={fullWidth ? undefined : 'sr-only lg:not-sr-only'}>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

export default function Navbar() {
  const { role, currentUser, switchRole } = useAppContext()
  const { showToast } = useToast()
  const attention = useAttentionCount()
  const { pathname } = useLocation()

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false)
  const [menuPath, setMenuPath] = useState<string>(pathname)
  const [isScrolled, setIsScrolled] = useState<boolean>(() => window.scrollY > 4)

  // Close the mobile menu on any route change (including browser back/forward).
  if (pathname !== menuPath) {
    setMenuPath(pathname)
    setIsMenuOpen(false)
  }

  useEffect(() => {
    const handleScroll = (): void => setIsScrolled(window.scrollY > 4)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = (): void => setIsMenuOpen(false)
  const toggleMenu = (): void => setIsMenuOpen((prev) => !prev)

  const handleRoleChange = (next: UserRole): void => {
    if (next === role) return
    switchRole(next)
    const option = ROLE_OPTIONS.find((item) => item.value === next)
    showToast({
      variant: 'info',
      title: `Now viewing as ${DEMO_ACCOUNTS[next].name}`,
      description: option ? `${option.label} mode: ${option.hint}` : undefined,
      durationMs: 3500,
    })
  }

  const activeOption = ROLE_OPTIONS.find((option) => option.value === role)
  const roleLabel = activeOption?.label ?? 'Customer'
  const avatarClass = role === 'customer' ? 'bg-navy' : 'bg-brand'

  return (
    <>
      <header
        className={[
          'sticky top-0 z-50 border-b bg-white/85 backdrop-blur-lg transition-shadow duration-300',
          isScrolled || isMenuOpen
            ? 'border-line shadow-[0_1px_12px_-4px_rgb(15_23_42/0.12)]'
            : 'border-line/60',
        ].join(' ')}
      >
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          <Link to="/" onClick={closeMenu} aria-label="Mobicrew home" className="shrink-0 rounded-lg">
            <Logo />
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={desktopLinkClass}>
                  {item.label}
                  {item.showActivityBadge && (
                    <CountBadge count={attention.count} label={attention.label} />
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Desktop role switch + CTA + avatar */}
          <div className="hidden items-center gap-3 md:flex">
            <RoleSwitch role={role} onChange={handleRoleChange} />
            <NavLink
              to={POST_REQUEST_LINK.to}
              aria-label={POST_REQUEST_LINK.label}
              className={({ isActive }) => `${ctaClass} ${isActive ? 'ring-4 ring-brand/20' : ''}`}
            >
              <CirclePlus className="size-4" aria-hidden="true" />
              <span className="lg:hidden">Post</span>
              <span className="hidden lg:inline">{POST_REQUEST_LINK.label}</span>
            </NavLink>
            <span
              title={`${currentUser.name} · ${roleLabel}`}
              className={`hidden size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white ring-2 ring-white xl:grid ${avatarClass}`}
            >
              <span aria-hidden="true">{currentUser.avatar}</span>
              <span className="sr-only">
                Demo account: {currentUser.name}, {roleLabel}
              </span>
            </span>
          </div>

          {/* Mobile: role indicator + toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-1 text-xs font-semibold text-navy min-[400px]:pr-3">
              <span
                aria-hidden="true"
                className={`grid size-7 place-items-center rounded-full text-[11px] text-white ${avatarClass}`}
              >
                {currentUser.avatar}
              </span>
              <span className="hidden min-[400px]:inline">{roleLabel}</span>
              <span className="sr-only">
                {roleLabel} mode, viewing as {currentUser.name}
              </span>
            </span>

            <button
              type="button"
              onClick={toggleMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              className="relative grid size-10 place-items-center rounded-xl text-ink transition-colors hover:bg-surface"
            >
              {isMenuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
              {!isMenuOpen && attention.count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-white bg-brand"
                />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div
            id="mobile-menu"
            className="max-h-[calc(100dvh-4rem)] animate-fade-in overflow-y-auto overscroll-contain border-t border-line bg-white md:hidden"
          >
            <div className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
              <div className="flex items-center gap-3 rounded-2xl bg-surface p-3">
                <span
                  aria-hidden="true"
                  className={`grid size-11 shrink-0 place-items-center rounded-full text-sm font-semibold text-white ${avatarClass}`}
                >
                  {currentUser.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{currentUser.name}</p>
                  <p className="truncate text-xs text-muted">{currentUser.email}</p>
                </div>
                <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                  {roleLabel}
                </span>
              </div>

              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.end} onClick={closeMenu} className={mobileLinkClass}>
                      <item.icon className="size-5 text-muted" aria-hidden="true" />
                      {item.label}
                      {item.showActivityBadge && (
                        <span className="ml-auto">
                          <CountBadge count={attention.count} label={attention.label} />
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>

              <div>
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  Demo role
                </p>
                <RoleSwitch role={role} onChange={handleRoleChange} fullWidth />
                {activeOption && <p className="mt-2 px-1 text-xs text-muted">{activeOption.hint}</p>}
              </div>

              <Link
                to={POST_REQUEST_LINK.to}
                onClick={closeMenu}
                className={`${ctaClass} w-full py-3 text-base`}
              >
                <CirclePlus className="size-5" aria-hidden="true" />
                {POST_REQUEST_LINK.label}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Tap outside to close (rendered outside the header so `fixed` covers the viewport) */}
      {isMenuOpen && (
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className="fixed inset-0 z-40 animate-fade-in bg-navy/20 backdrop-blur-[2px] md:hidden"
        />
      )}
    </>
  )
}
