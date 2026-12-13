import { BadgeCheck, CircleCheck, Clock, Star } from 'lucide-react'

/** Hand-built SVG scene: a helper assisting an elderly person and carrying their shopping. */
export default function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="overflow-hidden rounded-[2rem] bg-navy shadow-card-hover ring-1 ring-navy/10">
        <svg
          viewBox="0 0 480 420"
          role="img"
          aria-labelledby="hero-illustration-title"
          className="block h-auto w-full"
        >
          <title id="hero-illustration-title">
            A Localcrew helper holding an elderly person&apos;s hand while carrying their shopping bag
          </title>

          <defs>
            <pattern id="hero-dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#FFFFFF" fillOpacity="0.08" />
            </pattern>
          </defs>

          {/* Backdrop */}
          <rect width="480" height="420" fill="url(#hero-dots)" />
          <circle cx="240" cy="205" r="152" fill="#2563EB" fillOpacity="0.16" />
          <circle cx="240" cy="205" r="106" fill="#2563EB" fillOpacity="0.18" />

          {/* Skyline */}
          <g fill="#FFFFFF" fillOpacity="0.05">
            <rect x="34" y="262" width="42" height="100" rx="6" />
            <rect x="84" y="300" width="30" height="62" rx="6" />
            <rect x="372" y="246" width="46" height="116" rx="6" />
            <rect x="424" y="292" width="28" height="70" rx="6" />
          </g>

          {/* Ground */}
          <ellipse cx="240" cy="362" rx="178" ry="14" fill="#FFFFFF" fillOpacity="0.08" />

          {/* ---------- Senior (left) ---------- */}
          {/* Cane */}
          <path d="M138 236 L128 354" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
          <path d="M138 236 q-3 -12 -15 -9" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" fill="none" />
          {/* Legs + shoes */}
          <rect x="160" y="262" width="16" height="90" rx="8" fill="#64748B" />
          <rect x="186" y="262" width="16" height="90" rx="8" fill="#64748B" />
          <rect x="154" y="346" width="26" height="10" rx="5" fill="#CBD5E1" />
          <rect x="184" y="346" width="26" height="10" rx="5" fill="#CBD5E1" />
          {/* Cardigan */}
          <rect x="148" y="168" width="66" height="108" rx="30" fill="#93C5FD" />
          <path d="M181 178 V270" stroke="#60A5FA" strokeWidth="3" />
          <circle cx="188" cy="200" r="2.5" fill="#2563EB" />
          <circle cx="188" cy="222" r="2.5" fill="#2563EB" />
          {/* Arm on cane */}
          <path d="M157 192 L139 232" stroke="#93C5FD" strokeWidth="15" strokeLinecap="round" />
          <circle cx="138" cy="236" r="7" fill="#E0AC69" />

          {/* ---------- Helper (right) ---------- */}
          {/* Legs + shoes */}
          <rect x="284" y="258" width="16" height="94" rx="8" fill="#1D4ED8" />
          <rect x="308" y="258" width="16" height="94" rx="8" fill="#1D4ED8" />
          <rect x="280" y="346" width="26" height="10" rx="5" fill="#FFFFFF" />
          <rect x="306" y="346" width="26" height="10" rx="5" fill="#FFFFFF" />
          {/* Shirt */}
          <rect x="268" y="160" width="66" height="112" rx="30" fill="#FFFFFF" />
          <circle cx="316" cy="196" r="8" fill="#2563EB" />
          <path d="M312 196 l3 3 l5 -6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Shopping bag */}
          <circle cx="338" cy="252" r="7" fill="#FACC15" />
          <rect x="351" y="236" width="6" height="18" rx="3" fill="#4ADE80" />
          <path d="M336 254 q10 -18 20 0" stroke="#15803D" strokeWidth="4" fill="none" />
          <rect x="326" y="250" width="42" height="46" rx="8" fill="#16A34A" />
          <rect x="336" y="264" width="22" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.5" />
          {/* Arm holding the bag */}
          <path d="M328 188 L345 238" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" />
          <circle cx="346" cy="243" r="8" fill="#8D5524" />
          {/* Arm reaching to the senior */}
          <path d="M276 188 L234 222" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" />
          <circle cx="229" cy="225" r="8" fill="#8D5524" />

          {/* Senior's hand meeting the helper's */}
          <path d="M206 192 L220 220" stroke="#93C5FD" strokeWidth="15" strokeLinecap="round" />
          <circle cx="222" cy="223" r="7" fill="#E0AC69" />

          {/* ---------- Heads ---------- */}
          {/* Senior */}
          <rect x="174" y="154" width="14" height="18" rx="4" fill="#E0AC69" />
          <circle cx="181" cy="138" r="25" fill="#E0AC69" />
          <path d="M156 136 a25 25 0 0 1 50 0 c-8 -8 -20 -10 -25 -10 c-5 0 -17 2 -25 10z" fill="#E2E8F0" />
          <circle cx="172" cy="142" r="6" stroke="#172554" strokeWidth="2" fill="none" />
          <circle cx="190" cy="142" r="6" stroke="#172554" strokeWidth="2" fill="none" />
          <path d="M178 142 h6" stroke="#172554" strokeWidth="2" />
          <circle cx="172" cy="142" r="1.6" fill="#172554" />
          <circle cx="190" cy="142" r="1.6" fill="#172554" />
          <path d="M174 153 q7 6 14 0" stroke="#7C4A1E" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Helper */}
          <rect x="294" y="146" width="14" height="18" rx="4" fill="#8D5524" />
          <circle cx="301" cy="128" r="25" fill="#8D5524" />
          <path d="M276 126 a25 25 0 0 1 50 0 c-10 -4 -22 -12 -28 -16 c-6 6 -14 12 -22 16z" fill="#0F172A" />
          <circle cx="293" cy="130" r="2" fill="#0F172A" />
          <circle cx="309" cy="130" r="2" fill="#0F172A" />
          <path d="M294 140 q7 6 14 0" stroke="#3B2412" strokeWidth="2" strokeLinecap="round" fill="none" />

          {/* Heart + sparkles */}
          <path d="M241 92 c-4 -6 -14 -6 -14 2 c0 6 8 11 14 16 c6 -5 14 -10 14 -16 c0 -8 -10 -8 -14 -2z" fill="#60A5FA" />
          <circle cx="214" cy="80" r="3" fill="#FFFFFF" fillOpacity="0.5" />
          <circle cx="266" cy="72" r="2" fill="#FFFFFF" fillOpacity="0.5" />
          <circle cx="258" cy="112" r="2.5" fill="#FFFFFF" fillOpacity="0.35" />
        </svg>
      </div>

      {/* Floating cards (decorative) */}
      <div
        aria-hidden="true"
        className="absolute -left-3 top-8 hidden animate-fade-up items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-card [animation-delay:350ms] sm:-left-8 sm:flex"
      >
        <span className="grid size-9 place-items-center rounded-full bg-brand text-xs font-semibold text-white">
          PS
        </span>
        <div>
          <p className="flex items-center gap-1 text-sm font-semibold text-ink">
            Priya S.
            <BadgeCheck className="size-4 text-brand" />
          </p>
          <p className="flex items-center gap-1 text-xs text-muted">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            4.9 · Helper
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute -right-2 top-1/2 hidden animate-fade-up items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-card [animation-delay:500ms] sm:-right-6 sm:flex"
      >
        <Clock className="size-4 text-brand" />
        Arriving in 8 min
      </div>

      <div
        aria-hidden="true"
        className="absolute -bottom-5 left-6 flex animate-fade-up items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-card [animation-delay:650ms] sm:left-auto sm:right-8"
      >
        <span className="grid size-8 place-items-center rounded-full bg-success-soft">
          <CircleCheck className="size-5 text-success" />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">Grocery run completed</p>
          <p className="text-xs text-muted">Just now</p>
        </div>
      </div>
    </div>
  )
}
