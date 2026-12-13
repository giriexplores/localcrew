import { Handshake } from 'lucide-react'

type LogoProps = {
  /** Shows the small "Lite" badge next to the wordmark. */
  showBadge?: boolean
}

export default function Logo({ showBadge = true }: LogoProps) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid size-9 place-items-center rounded-xl bg-navy text-white shadow-sm">
        <Handshake className="size-5" strokeWidth={2.2} aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-brand" />
      </span>
      <span className="text-lg font-bold tracking-tight text-navy">Localcrew</span>
      {showBadge && (
        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand">
          Lite
        </span>
      )}
    </span>
  )
}
