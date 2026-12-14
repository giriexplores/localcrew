import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  CircleCheck,
  Clock,
  HandHelping,
  HeartHandshake,
  Info,
  MapPin,
  PenLine,
  Quote,
  Receipt,
  Search,
  Sparkles,
  Star,
  UserCheck,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import HeroIllustration from '../components/HeroIllustration'
import { CATEGORIES } from '../data/categories'
import { buildBrowseRequestsUrl } from '../lib/search-params'
import { useAppContext } from '../hooks/useAppContext'

/* ------------------------------------------------------------------ */
/* Shared styles & types                                               */
/* ------------------------------------------------------------------ */

const primaryButtonClass =
  'group inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]'

const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-slate-300 hover:bg-surface'

const countFormatter = new Intl.NumberFormat('en-IN')

type Feature = {
  icon: LucideIcon
  title: string
  description: string
}

type Stat = {
  value: string
  label: string
}

type Testimonial = {
  name: string
  context: string
  initials: string
  quote: string
  rating: number
  avatarClass: string
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const HERO_POINTS: readonly string[] = [
  'Free to post a request',
  'Offers from people nearby',
  'You choose who helps',
]

const SEARCH_SUGGESTIONS: readonly string[] = [
  'Hospital visit',
  'Grocery shopping',
  'Smartphone help',
  'School pickup',
]

const STEPS: readonly Feature[] = [
  {
    icon: PenLine,
    title: 'Describe what you need',
    description: 'Post a short request with the task, location, preferred time and your budget.',
  },
  {
    icon: UserCheck,
    title: 'Connect with a suitable helper',
    description: 'Helpers nearby send offers. Compare them and choose the person who fits best.',
  },
  {
    icon: CircleCheck,
    title: 'Get your task done',
    description: 'Your helper takes care of it, and you mark the request complete when you are happy.',
  },
]

const HELPER_BENEFITS: readonly Feature[] = [
  {
    icon: Clock,
    title: 'Choose your hours',
    description: 'Help when it suits you: mornings, evenings or weekends.',
  },
  {
    icon: Wallet,
    title: 'Set your own offers',
    description: 'Decide what your time is worth for every request you take.',
  },
  {
    icon: HandHelping,
    title: 'Help people nearby',
    description: 'Make a real difference for families and neighbours in your area.',
  },
]

const TRUST_PILLARS: readonly Feature[] = [
  {
    icon: CalendarClock,
    title: 'Flexible assistance',
    description: 'Get help for an hour or a whole day: right now, later today or next week.',
  },
  {
    icon: Receipt,
    title: 'Transparent offers',
    description: 'Every offer shows its price up front, so you always know what you will pay.',
  },
  {
    icon: HeartHandshake,
    title: 'People-first marketplace',
    description: 'Real people treated with respect, on both sides of every request.',
  },
]

const TESTIMONIALS: readonly Testimonial[] = [
  {
    name: 'Meera K.',
    context: 'Customer · Pune',
    initials: 'MK',
    quote:
      'My father needed someone to accompany him to his eye check-up while I was travelling. The helper kept me updated the whole time.',
    rating: 5,
    avatarClass: 'bg-navy',
  },
  {
    name: 'Rahul D.',
    context: 'Customer · Hyderabad',
    initials: 'RD',
    quote:
      'I posted a request for help sorting paperwork on a Friday evening and had three offers within the hour. Clear prices, no surprises.',
    rating: 5,
    avatarClass: 'bg-brand',
  },
  {
    name: 'Ananya P.',
    context: 'Helper · Bengaluru',
    initials: 'AP',
    quote:
      'I help with digital tasks on weekends: setting up phones, video calls and online forms. It is flexible and genuinely rewarding.',
    rating: 4,
    avatarClass: 'bg-success',
  },
]

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

type SectionHeadingProps = {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
}

function SectionHeading({ eyebrow, title, description, align = 'left' }: SectionHeadingProps) {
  const isCenter = align === 'center'
  return (
    <div className={isCenter ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="text-sm font-semibold uppercase tracking-wider text-brand">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg leading-relaxed text-muted">{description}</p>}
    </div>
  )
}

type DemoLabelProps = {
  text: string
}

function DemoLabel({ text }: DemoLabelProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
      <Info className="size-3.5" aria-hidden="true" />
      {text}
    </span>
  )
}

type StarRatingProps = {
  rating: number
}

function StarRating({ rating }: StarRatingProps) {
  return (
    <div role="img" aria-label={`Rated ${rating} out of 5`} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={index < rating ? 'size-4 fill-amber-400 text-amber-400' : 'size-4 text-slate-300'}
        />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function HeroSection() {
  return (
    <section className="relative overflow-x-clip bg-dots">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 pb-32 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8 lg:pb-40">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted shadow-sm">
            <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
            <span className="font-semibold text-navy">Mobicrew</span>
            <span className="hidden h-3 w-px bg-line sm:block" aria-hidden="true" />
            <span className="hidden sm:inline">People helping people. Professionally.</span>
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[3.5rem]">
            Need a helping hand? <span className="text-brand">Find one on Mobicrew.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            From everyday errands to important appointments, connect with people ready to help when
            you need them.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/browse-requests" className={primaryButtonClass}>
              <Search className="size-4" aria-hidden="true" />
              Find a Helper
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link to="/post-request" className={secondaryButtonClass}>
              Post a Request
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            {HERO_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2 text-sm text-muted">
                <CircleCheck className="size-4 text-success" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up [animation-delay:150ms]">
          <HeroIllustration />
        </div>
      </div>
    </section>
  )
}

function SearchSection() {
  const navigate = useNavigate()
  const [query, setQuery] = useState<string>('')
  const [location, setLocation] = useState<string>('')

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setQuery(event.target.value)
  }

  const handleLocationChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLocation(event.target.value)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    navigate(buildBrowseRequestsUrl({ query, location }))
  }

  const inputClass =
    'h-13 w-full rounded-xl border border-line bg-surface pl-12 pr-4 text-[15px] text-ink transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/10'

  return (
    <section
      aria-labelledby="search-heading"
      className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 sm:px-6 lg:-mt-24 lg:px-8"
    >
      <div className="animate-fade-up rounded-3xl border border-line bg-white p-5 shadow-card-hover [animation-delay:250ms] sm:p-7">
        <h2 id="search-heading" className="sr-only">
          Search for assistance
        </h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-[1.4fr_1fr_auto] md:items-end">
          <div>
            <label htmlFor="home-search-query" className="mb-2 block text-sm font-semibold text-ink">
              What assistance do you need?
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="home-search-query"
                type="search"
                value={query}
                onChange={handleQueryChange}
                placeholder="e.g. Hospital visit, grocery run"
                autoComplete="off"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="home-search-location" className="mb-2 block text-sm font-semibold text-ink">
              Location
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="home-search-location"
                type="text"
                value={location}
                onChange={handleLocationChange}
                placeholder="e.g. Panipat"
                autoComplete="address-level2"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-brand px-8 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md active:scale-[0.98]"
          >
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-muted">Popular:</span>
          {SEARCH_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setQuery(suggestion)}
              aria-pressed={query === suggestion}
              className={[
                'rounded-full border px-3 py-1 text-sm transition-colors duration-200',
                query === suggestion
                  ? 'border-brand/30 bg-brand-soft text-navy'
                  : 'border-line bg-white text-muted hover:border-slate-300 hover:text-ink',
              ].join(' ')}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function CategoriesSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Popular categories"
          title="Help for every part of life"
          description="Choose a category to see open requests from people who need a hand."
        />
        <Link
          to="/browse-requests"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-dark"
        >
          View all requests
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((category) => (
          <li key={category.id}>
            <Link
              to={buildBrowseRequestsUrl({ category: category.id })}
              className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-card-hover"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                <category.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-semibold leading-snug text-navy">{category.label}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{category.description}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                Explore
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function HowItWorksSection() {
  return (
    <section className="border-y border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="Help is three simple steps away"
          description="No complicated setup. Tell us what you need and let helpers come to you."
          align="center"
        />

        <div className="relative mt-16">
          {/* Decorative connector, kept outside the <ol> so the list stays valid HTML */}
          <div
            aria-hidden="true"
            className="absolute left-[16.67%] right-[16.67%] top-8 hidden border-t-2 border-dashed border-line md:block"
          />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col items-center text-center">
                <span className="relative grid size-16 place-items-center rounded-2xl border border-line bg-white text-brand shadow-card">
                  <step.icon className="size-7" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-navy text-xs font-bold text-white"
                  >
                    {index + 1}
                  </span>
                </span>
                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted">
                  Step {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-navy">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14 flex justify-center">
          <Link to="/post-request" className={primaryButtonClass}>
            Post your first request
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  )
}

function BecomeHelperSection() {
  const navigate = useNavigate()
  const { role, switchRole } = useAppContext()

  const handleBecomeHelper = (): void => {
    switchRole('helper')
    navigate('/browse-requests')
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-12 sm:px-12 sm:py-16">
        <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full bg-brand/20" />
        <div aria-hidden="true" className="absolute -bottom-32 right-40 size-64 rounded-full bg-brand/10" />

        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-300">Become a helper</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              Your time and skills can make someone&apos;s day easier.
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-blue-100/80">
              Browse open requests near you, make an offer, and earn by helping people with the
              things that matter to them.
            </p>

            <div className="mt-8 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={handleBecomeHelper}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-navy shadow-sm transition-all duration-200 hover:bg-blue-50 hover:shadow-md active:scale-[0.98]"
              >
                <HandHelping className="size-4" aria-hidden="true" />
                Become a Helper
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
              <p className="text-xs text-blue-200/70">
                {role === 'helper'
                  ? 'You are already in helper mode. Jump straight to open requests.'
                  : 'Demo: this switches your role to Helper. You can switch back from the navbar.'}
              </p>
            </div>
          </div>

          <ul className="grid gap-3">
            {HELPER_BENEFITS.map((benefit) => (
              <li
                key={benefit.title}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors duration-200 hover:bg-white/10"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-white">
                  <benefit.icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">{benefit.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-blue-100/70">{benefit.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function TrustSection() {
  const { requests, offers, bookings, users } = useAppContext()

  // Live counts from AppContext: they change as you use the demo.
  const liveStats: readonly Stat[] = [
    {
      value: countFormatter.format(requests.filter((request) => request.status === 'open').length),
      label: 'Open requests right now',
    },
    {
      value: countFormatter.format(users.filter((user) => user.role === 'helper').length),
      label: 'Helpers on the platform',
    },
    { value: countFormatter.format(offers.length), label: 'Offers submitted' },
    {
      value: countFormatter.format(bookings.filter((booking) => booking.status === 'completed').length),
      label: 'Tasks completed',
    },
  ]

  return (
    <section className="border-t border-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <SectionHeading
          eyebrow="Why Mobicrew"
          title="Built on trust, designed for people"
          description="A marketplace that keeps things simple, fair and human."
          align="center"
        />

        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {TRUST_PILLARS.map((pillar) => (
            <li key={pillar.title} className="rounded-2xl border border-line bg-surface p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-white text-brand shadow-card">
                <pillar.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-semibold text-navy">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{pillar.description}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 rounded-3xl border border-line p-6 sm:p-8">
          <div className="flex flex-col items-center gap-2 text-center">
            <DemoLabel text="Live demo data · fictional sample marketplace" />
            <p className="text-xs text-muted">
              These numbers update as you post requests, send offers and complete bookings.
            </p>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {liveStats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse text-center">
                <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
                <dd className="text-3xl font-extrabold tracking-tight text-navy tabular-nums sm:text-4xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-16">
          <div className="flex flex-col items-center gap-3 text-center">
            <h3 className="text-2xl font-bold tracking-tight text-navy">What people say</h3>
            <DemoLabel text="Illustrative testimonials" />
          </div>

          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <li
                key={testimonial.name}
                className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-card transition-shadow duration-300 hover:shadow-card-hover"
              >
                <figure className="flex h-full flex-col">
                  <div className="flex items-center justify-between">
                    <StarRating rating={testimonial.rating} />
                    <Quote className="size-6 text-brand/20" aria-hidden="true" />
                  </div>
                  <blockquote className="mt-4 flex-1 leading-relaxed text-ink">
                    &ldquo;{testimonial.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                    <span
                      aria-hidden="true"
                      className={`grid size-10 place-items-center rounded-full text-sm font-semibold text-white ${testimonial.avatarClass}`}
                    >
                      {testimonial.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{testimonial.name}</p>
                      <p className="text-xs text-muted">{testimonial.context}</p>
                    </div>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>

          <p className="mx-auto mt-8 flex max-w-xl items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Testimonials are illustrative, and the statistics above come from this demo&apos;s
            fictional sample data. Neither represents real users or real platform activity.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  return (
    <>
      <HeroSection />
      <SearchSection />
      <CategoriesSection />
      <HowItWorksSection />
      <BecomeHelperSection />
      <TrustSection />
    </>
  )
}
