import { Link } from 'react-router-dom'
import { Info } from 'lucide-react'
import Logo from './Logo'
import { SAMPLE_DATA_NOTICE } from '../data/mockData'

type FooterLink = {
  label: string
  to: string
}

type FooterGroup = {
  title: string
  links: readonly FooterLink[]
}

const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    title: 'Marketplace',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Browse Requests', to: '/browse-requests' },
      { label: 'Post a Request', to: '/post-request' },
    ],
  },
  {
    title: 'Your activity',
    links: [
      { label: 'My Activity', to: '/my-activity' },
      { label: 'My Offers', to: '/my-activity?tab=offers' },
      { label: 'My Bookings', to: '/my-activity?tab=bookings' },
    ],
  },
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

          <div className="grid grid-cols-2 gap-8 sm:gap-16">
            {FOOTER_GROUPS.map((group) => (
              <nav key={group.title} aria-label={`${group.title} links`}>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">{group.title}</h2>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="text-sm text-muted transition-colors hover:text-brand">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-start sm:justify-between">
          <p>© {year} Mobicrew Lite. A frontend-only demo.</p>
          <p className="flex items-start gap-2 sm:max-w-md sm:text-right">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {SAMPLE_DATA_NOTICE} No real bookings or payments.
          </p>
        </div>
      </div>
    </footer>
  )
}
