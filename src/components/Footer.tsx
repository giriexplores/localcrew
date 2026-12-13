import { Link } from 'react-router-dom'
import { Info } from 'lucide-react'
import Logo from './Logo'

type FooterLink = {
  label: string
  to: string
}

const FOOTER_LINKS: readonly FooterLink[] = [
  { label: 'Home', to: '/' },
  { label: 'Browse Requests', to: '/browse-requests' },
  { label: 'Post a Request', to: '/post-request' },
  { label: 'My Activity', to: '/my-activity' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo showBadge={false} />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              People helping people. Professionally. An on-demand marketplace connecting customers
              with helpers ready to lend a hand.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">Explore</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 sm:gap-x-12">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-muted transition-colors hover:text-brand"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Localcrew Lite. All rights reserved.</p>
          <p className="inline-flex items-center gap-2">
            <Info className="size-4 shrink-0" aria-hidden="true" />
            Demo project — no real bookings or payments.
          </p>
        </div>
      </div>
    </footer>
  )
}
