import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ToastContext } from './toast-context'
import type { Toast, ToastContextValue, ToastOptions, ToastVariant } from './toast-context'

const DEFAULT_DURATION_MS = 5000
const MAX_VISIBLE_TOASTS = 3

type VariantStyle = {
  icon: LucideIcon
  iconClass: string
  accentClass: string
}

const VARIANT_STYLES: Readonly<Record<ToastVariant, VariantStyle>> = {
  success: { icon: CircleCheck, iconClass: 'bg-success-soft text-success', accentClass: 'bg-success' },
  error: { icon: CircleAlert, iconClass: 'bg-red-50 text-red-600', accentClass: 'bg-red-500' },
  info: { icon: Info, iconClass: 'bg-brand-soft text-brand', accentClass: 'bg-brand' },
}

function createToastId(): string {
  return `toast-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

type ToastCardProps = {
  toast: Toast
  onDismiss: (id: string) => void
}

function ToastCard({ toast, onDismiss }: ToastCardProps) {
  const style = VARIANT_STYLES[toast.variant]
  const Icon = style.icon

  return (
    <div
      role={toast.variant === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto relative flex animate-fade-up items-start gap-3 overflow-hidden rounded-2xl border border-line bg-white p-4 pl-5 shadow-card-hover"
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${style.accentClass}`} />
      <span className={`grid size-9 shrink-0 place-items-center rounded-full ${style.iconClass}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm font-semibold text-ink">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-sm leading-relaxed text-muted">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

type ToastProviderProps = {
  children: ReactNode
}

export default function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())

  const dismissToast = useCallback((id: string): void => {
    const timer = timersRef.current.get(id)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, description, variant = 'info', durationMs = DEFAULT_DURATION_MS }: ToastOptions): string => {
      const id = createToastId()
      const toast: Toast = { id, variant, title, description }

      setToasts((prev) => [...prev, toast].slice(-MAX_VISIBLE_TOASTS))
      timersRef.current.set(
        id,
        window.setTimeout(() => dismissToast(id), durationMs),
      )
      return id
    },
    [dismissToast],
  )

  // Clear any pending timers on unmount.
  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col gap-3 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}
