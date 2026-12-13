import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import Modal from './Modal'

type ConfirmTone = 'brand' | 'success' | 'danger'

const TONE_CLASSES: Readonly<Record<ConfirmTone, string>> = {
  brand: 'bg-brand hover:bg-brand-dark',
  success: 'bg-success hover:bg-green-700',
  danger: 'bg-red-600 hover:bg-red-700',
}

type ConfirmDialogProps = {
  open: boolean
  title: string
  description?: string
  confirmLabel: string
  cancelLabel?: string
  tone?: ConfirmTone
  icon?: LucideIcon
  onConfirm: () => void
  onClose: () => void
  children?: ReactNode
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'brand',
  icon: Icon,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-slate-300 hover:bg-surface"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            data-autofocus
            onClick={onConfirm}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.98] ${TONE_CLASSES[tone]}`}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      }
    >
      {children}
    </Modal>
  )
}
