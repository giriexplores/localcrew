import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CircleCheck,
  CirclePlus,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type Highlight = {
  icon: LucideIcon
  title: string
  description: string
}

const HIGHLIGHTS: readonly Highlight[] = [
  {
    icon: CirclePlus,
    title: 'Post in minutes',
    description: 'Describe what you need, choose a time, set a budget, and publish your request.',
  },
  {
    icon: Search,
    title: 'Helpers nearby',
    description: 'Helpers browse open requests and offer to assist with tasks that suit them.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear and professional',
    description: 'Transparent pricing and simple status tracking from request to completion.',
  },
]

function RequestPreviewCard() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        aria-label="Example request preview"
        className="rounded-3xl border border-line bg-white p-6 shadow-card-hover"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
            <span className="size-1.5 rounded-full bg-success" />
            Open request
          </span>
          <span className="text-xs text-muted">2 min ago</span>
        </div>

        <h3 className="mt-5 text-lg font-semibold text-navy">Help assembling a bookshelf</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          Flat-pack bookshelf, tools available. Should take about an hour.
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Location</dt>
            <dd className="truncate">Indiranagar</dd>
          </div>
          <div className="flex items-center gap-2 text-muted">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Time</dt>
            <dd>Today, 6 PM</dd>
          </div>
          <div className="flex items-center gap-2 font-semibold text-ink">
            <Wallet className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <dt className="sr-only">Budget</dt>
            <dd>₹800</dd>
          </div>
        </dl>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-navy text-sm font-semibold text-white">
              AR
            </span>
            <div>
              <p className="text-sm font-medium text-ink">Arjun R. offered to help</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-brand">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Verified helper
              </p>
            </div>
          </div>
          <span className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white">
            Accept
          </span>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium shadow-card sm:flex">
        <CircleCheck className="size-5 text-success" aria-hidden="true" />
        Task completed
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="bg-dots">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-muted shadow-sm">
              <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
              Welcome to Localcrew
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-5xl lg:text-6xl">
              People helping people.{' '}
              <span className="text-brand">Professionally.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Localcrew connects people who need a hand with helpers ready to assist — from moving
              furniture to running errands. Post a request or start helping today.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/post-request"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]"
              >
                Post a Request
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/browse-requests"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-slate-300 hover:bg-surface"
              >
                <Search className="size-4" aria-hidden="true" />
                Browse Requests
              </Link>
            </div>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <RequestPreviewCard />
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <ul className="grid gap-5 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <li
              key={item.title}
              className="group rounded-2xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-base font-semibold text-navy">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
