import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32 lg:px-8">
      <div className="animate-fade-up">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Compass className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-brand">Error 404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          This page wandered off
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
          We couldn't find the page you were looking for. It may have moved, or the link might be
          incorrect.
        </p>
        <Link
          to="/"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </section>
  )
}
