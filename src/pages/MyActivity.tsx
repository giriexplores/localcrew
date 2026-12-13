import { useState } from 'react'
import { ArrowLeftRight, HandHelping, Mail, MapPin, RotateCcw, UserRound } from 'lucide-react'
import ConfirmDialog from '../components/ConfirmDialog'
import CustomerDashboard from '../components/activity/CustomerDashboard'
import HelperDashboard from '../components/activity/HelperDashboard'
import { Avatar } from '../components/activity/ActivityUI'
import { useAppContext } from '../hooks/useAppContext'
import { useToast } from '../hooks/useToast'
import type { UserRole } from '../types'

type RoleCopy = {
  label: string
  description: string
}

const ROLE_COPY: Readonly<Record<UserRole, RoleCopy>> = {
  customer: {
    label: 'Customer',
    description: 'Track your requests, compare offers from helpers and manage your bookings.',
  },
  helper: {
    label: 'Helper',
    description: 'Find new opportunities, follow up on your offers and manage your assignments.',
  },
}

export default function MyActivity() {
  const { currentUser, role, switchRole, resetDemoData } = useAppContext()
  const { showToast } = useToast()
  const [isResetOpen, setIsResetOpen] = useState<boolean>(false)

  const copy = ROLE_COPY[role]
  const otherRole: UserRole = role === 'customer' ? 'helper' : 'customer'
  const RoleIcon = role === 'customer' ? UserRound : HandHelping
  const firstName = currentUser.name.split(' ')[0]

  const handleSwitchRole = (): void => {
    switchRole(otherRole)
    showToast({
      variant: 'info',
      title: `${ROLE_COPY[otherRole].label} mode on`,
      description: 'Your data is unchanged. Only the demo account you are viewing as has switched.',
    })
  }

  const handleConfirmReset = (): void => {
    resetDemoData()
    setIsResetOpen(false)
    showToast({
      variant: 'info',
      title: 'Demo data reset',
      description: 'Sample requests, offers and bookings have been restored.',
    })
  }

  return (
    <>
      <section className="border-b border-line bg-white bg-dots">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="animate-fade-up">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">
              My Activity · {copy.label} dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">{copy.description}</p>
          </div>

          <div className="w-full animate-fade-up rounded-3xl border border-line bg-white p-5 shadow-card [animation-delay:100ms] sm:max-w-sm">
            <div className="flex items-center gap-4">
              <Avatar
                initials={currentUser.avatar}
                size="lg"
                className={role === 'customer' ? 'bg-navy' : 'bg-brand'}
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold text-ink">{currentUser.name}</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">
                    <RoleIcon className="size-3.5" aria-hidden="true" />
                    {copy.label}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{currentUser.email}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {currentUser.location}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={handleSwitchRole}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-brand/30 hover:text-brand"
              >
                <ArrowLeftRight className="size-4" aria-hidden="true" />
                View as {ROLE_COPY[otherRole].label}
              </button>
              <button
                type="button"
                onClick={() => setIsResetOpen(true)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-3 text-sm font-semibold text-muted transition-colors hover:border-red-200 hover:text-red-600"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Reset demo
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {role === 'customer' ? <CustomerDashboard /> : <HelperDashboard />}
      </div>

      <ConfirmDialog
        open={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        onConfirm={handleConfirmReset}
        title="Reset demo data?"
        description="This cannot be undone."
        confirmLabel="Reset data"
        tone="danger"
        icon={RotateCcw}
      >
        <p className="leading-relaxed text-muted">
          The original sample requests, offers and bookings will be restored, and anything you created
          will be removed. You will stay in {copy.label} mode.
        </p>
      </ConfirmDialog>
    </>
  )
}
