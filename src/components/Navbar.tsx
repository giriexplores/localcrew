import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { CirclePlus, ClipboardList, House, Menu, Search, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Logo from './Logo'

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  /** Only match the exact path (needed for "/"). */
  end?: boolean
  /** Rendered as the primary call-to-action. */
  primary?: boolean
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', to: '/', icon: House, end: true },
  { label: 'Browse Requests', to: '/browse-requests', icon: Search },
  { label: 'Post a Request', to: '/post-request', icon: CirclePlus, primary: true },
  { label: 'My Activity', to: '/my-activity', icon: ClipboardList },
]

type LinkState = { isActive: boolean }

const desktopLinkClass = ({ isActive }: LinkState): string =>
  [
    'rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200',
    isActive ? 'bg-brand-soft text-navy' : 'text-muted hover:bg-surface hover:text-ink',
  ].join(' ')

const mobileLinkClass = ({ isActive }: LinkState): string =>
  [
    'flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors',
    isActive ? 'bg-brand-soft text-navy' : 'text-ink hover:bg-surface',
  ].join(' ')

const ctaClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false)

  const closeMenu = (): void => setIsMenuOpen(false)
  const toggleMenu = (): void => setIsMenuOpen((prev) => !prev)

  // Close the mobile menu with the Escape key
  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const secondaryItems = NAV_ITEMS.filter((item) => !item.primary)
  const primaryItem = NAV_ITEMS.find((item) => item.primary)

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/80 backdrop-blur-lg">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link to="/" onClick={closeMenu} aria-label="Localcrew home" className="rounded-lg">
          <Logo />
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {secondaryItems.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={desktopLinkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Desktop CTA */}
        {primaryItem && (
          <div className="hidden md:block">
            <Link to={primaryItem.to} className={ctaClass}>
              <primaryItem.icon className="size-4" aria-hidden="true" />
              {primaryItem.label}
            </Link>
          </div>
        )}

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          className="grid size-10 place-items-center rounded-xl text-ink transition-colors hover:bg-surface md:hidden"
        >
          {isMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div id="mobile-menu" className="animate-fade-in border-t border-line bg-white md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6">
            {secondaryItems.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} onClick={closeMenu} className={mobileLinkClass}>
                  <item.icon className="size-5 text-muted" aria-hidden="true" />
                  {item.label}
                </NavLink>
              </li>
            ))}
            {primaryItem && (
              <li className="pt-2">
                <Link to={primaryItem.to} onClick={closeMenu} className={`${ctaClass} w-full py-3 text-base`}>
                  <primaryItem.icon className="size-5" aria-hidden="true" />
                  {primaryItem.label}
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  )
}
