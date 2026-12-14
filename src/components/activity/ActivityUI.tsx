import type { KeyboardEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { comparePriceToBudget } from '../../utils/activity'
import type { PriceComparison } from '../../utils/activity'

/* ------------------------------------------------------------------ */
/* Stat card (render inside a <dl>)                                    */
/* ------------------------------------------------------------------ */

type StatTone = 'navy' | 'brand' | 'success' | 'amber'

const STAT_TONE_CLASSES: Readonly<Record<StatTone, string>> = {
  navy: 'bg-navy text-white',
  brand: 'bg-brand-soft text-brand',
  success: 'bg-success-soft text-success',
  amber: 'bg-amber-50 text-amber-600',
}

type StatCardProps = {
  icon: LucideIcon
  label: string
  value: string | number
  hint?: string
  tone?: StatTone
}

/** The wrapper <div> is a valid <dl> group: it contains only <dt> and <dd> children. */
export function StatCard({ icon: Icon, label, value, hint, tone = 'brand' }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:p-5">
      <dt className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium leading-snug text-muted">{label}</span>
        <span
          aria-hidden="true"
          className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-10 ${STAT_TONE_CLASSES[tone]}`}
        >
          <Icon className="size-5" />
        </span>
      </dt>
      <dd className="mt-2 text-2xl font-bold tracking-tight text-navy tabular-nums sm:text-3xl">{value}</dd>
      {hint && <dd className="mt-1 text-xs text-muted">{hint}</dd>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Avatar                                                              */
/* ------------------------------------------------------------------ */

type AvatarSize = 'sm' | 'md' | 'lg'

const AVATAR_SIZES: Readonly<Record<AvatarSize, string>> = {
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-14 text-base',
}

type AvatarProps = {
  initials: string
  size?: AvatarSize
  /** Background colour class. */
  className?: string
}

export function Avatar({ initials, size = 'md', className = 'bg-navy' }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${AVATAR_SIZES[size]} ${className}`}
    >
      {initials}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Tabs (WAI-ARIA tabs pattern with arrow-key navigation)              */
/* ------------------------------------------------------------------ */

export type TabItem<T extends string> = {
  id: T
  label: string
  icon: LucideIcon
  count?: number
}

type ActivityTabsProps<T extends string> = {
  label: string
  idPrefix: string
  tabs: readonly TabItem<T>[]
  active: T
  onChange: (tab: T) => void
}

export function ActivityTabs<T extends string>({
  label,
  idPrefix,
  tabs,
  active,
  onChange,
}: ActivityTabsProps<T>) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1
    if (nextIndex === null) return

    event.preventDefault()
    const nextTab = tabs[nextIndex]
    if (!nextTab) return
    onChange(nextTab.id)
    document.getElementById(`${idPrefix}-tab-${nextTab.id}`)?.focus()
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex min-w-full gap-1 rounded-2xl border border-line bg-white p-1.5 shadow-card sm:min-w-0"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === active
          return (
            <button
              key={tab.id}
              id={`${idPrefix}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={[
                'inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 sm:flex-none',
                isActive ? 'bg-navy text-white shadow-sm' : 'text-muted hover:bg-surface hover:text-ink',
              ].join(' ')}
            >
              <tab.icon className="size-4" aria-hidden="true" />
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={[
                    'rounded-full px-2 py-0.5 text-xs tabular-nums',
                    isActive ? 'bg-white/15 text-white' : 'bg-surface text-muted',
                  ].join(' ')}
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

type TabPanelProps = {
  idPrefix: string
  tabId: string
  children: ReactNode
}

export function TabPanel({ idPrefix, tabId, children }: TabPanelProps) {
  return (
    <div
      id={`${idPrefix}-panel-${tabId}`}
      role="tabpanel"
      aria-labelledby={`${idPrefix}-tab-${tabId}`}
      tabIndex={0}
      className="animate-fade-in rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/10"
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Segmented filter                                                    */
/* ------------------------------------------------------------------ */

export type FilterOption<T extends string> = {
  value: T
  label: string
  count: number
}

type SegmentedFilterProps<T extends string> = {
  label: string
  options: readonly FilterOption<T>[]
  value: T
  onChange: (value: T) => void
}

export function SegmentedFilter<T extends string>({ label, options, value, onChange }: SegmentedFilterProps<T>) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="group" aria-label={label} className="inline-flex gap-1 rounded-full border border-line bg-white p-1">
        {options.map((option) => {
          const isActive = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(option.value)}
              className={[
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all duration-200',
                isActive ? 'bg-brand-soft text-navy ring-1 ring-brand/20' : 'text-muted hover:text-ink',
              ].join(' ')}
            >
              {option.label}
              <span className={['text-xs tabular-nums', isActive ? 'text-brand' : 'text-slate-400'].join(' ')}>
                {option.count}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Headings & empty states                                             */
/* ------------------------------------------------------------------ */

type PanelHeadingProps = {
  title: string
  description: string
  action?: ReactNode
}

export function PanelHeading({ title, description, action }: PanelHeadingProps) {
  return (
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-navy">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
  compact?: boolean
}

export function EmptyState({ icon: Icon, title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div
      className={[
        'rounded-3xl border border-dashed border-line bg-white px-6 text-center',
        compact ? 'py-10' : 'py-16',
      ].join(' ')}
    >
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-lg font-semibold text-navy">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Price vs budget                                                     */
/* ------------------------------------------------------------------ */

const PRICE_TONE_CLASSES: Readonly<Record<PriceComparison['tone'], string>> = {
  below: 'text-success',
  match: 'text-brand',
  above: 'text-amber-700',
}

type PriceComparisonTextProps = {
  price: number
  budget: number
  className?: string
}

export function PriceComparisonText({ price, budget, className = '' }: PriceComparisonTextProps) {
  const comparison = comparePriceToBudget(price, budget)
  return (
    <span className={`text-xs font-semibold ${PRICE_TONE_CLASSES[comparison.tone]} ${className}`}>
      {comparison.label}
    </span>
  )
}
