import { Link } from 'react-router-dom'
import { ArrowLeft, Hammer } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type PagePlaceholderProps = {
  icon: LucideIcon
  title: string
  description: string
}

/** Temporary screen for routes that will be built in later steps. */
export default function PagePlaceholder({ icon: Icon, title, description }: PagePlaceholderProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-xl animate-fade-up rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h1>
        <p className="mt-3 leading-relaxed text-muted">{description}</p>

        <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
          <Hammer className="size-3.5" aria-hidden="true" />
          Coming in the next build step
        </span>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-brand-dark"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </section>
  )
}
