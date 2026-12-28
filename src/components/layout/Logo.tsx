import { cn } from '@/lib/cn'

/**
 * Better Ternate mark: sun over mountain and sea. Deliberately NOT the municipal seal.
 * Decorative (aria-hidden); the visible site name next to it carries the meaning.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('shrink-0', className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <circle cx="22" cy="10.5" r="3.5" className="fill-primary-contrast" />
      <path
        d="M3 22.5 10.5 13l4.5 5.5 3-3.5L29 24v5H3Z"
        className="fill-primary-contrast"
        opacity="0.45"
      />
      <path
        d="M3 23.5c2.2-1.8 4.3-1.8 6.5 0s4.3 1.8 6.5 0 4.3-1.8 6.5 0 4.3 1.8 6.5 0V29H3Z"
        className="fill-primary-contrast"
      />
    </svg>
  )
}

/**
 * Home hero scene: Pico de Loro (the "parrot's beak" peak and its rock pillar) seen from the
 * bay, with an outrigger boat. Drawn for this site, not to scale. Decorative. It keeps
 * one size at any width: hills, sea and sun rays run past the frame, so the parent must clip.
 */
export function CoastArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="425 0 350 350"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden
      className={cn('block w-full overflow-visible', className)}
    >
      {/* Sky brightens toward the horizon, below the text */}
      <linearGradient id="coast-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className="[stop-color:var(--color-art-sky)] [stop-opacity:0]" />
        <stop offset="1" className="[stop-color:var(--color-art-sky)]" />
      </linearGradient>
      <rect x="-1600" y="20" width="4400" height="216" fill="url(#coast-sky)" />
      <path
        d="M600 120L-2594 -70L-2564 -359ZM600 120L-2454 -837L-2354 -1110ZM600 120L-2131 -1547L-1969 -1788ZM600 120L-1647 -2158L-1431 -2353ZM600 120L-1029 -2634L-773 -2771ZM600 120L-314 -2947L-33 -3017ZM600 120L455 -3077L745 -3077ZM600 120L1233 -3017L1514 -2947ZM600 120L1973 -2771L2229 -2634ZM600 120L2631 -2353L2847 -2158ZM600 120L3169 -1788L3331 -1547ZM600 120L3554 -1110L3654 -837ZM600 120L3764 -359L3794 -70Z"
        className="fill-hero-text"
        opacity="0.05"
      />
      {/* Golden, not red: a red sun with rays would read as the Rising Sun flag. */}
      <circle cx="600" cy="120" r="92" className="fill-art-sun" />
      {/* Far ridge, hazy */}
      <path
        d="M-1600 236C-1200 190-900 224-600 200S-200 236 0 214C90 176 170 186 250 168S380 132 450 150s130 24 210 12 150-46 230-34 170 48 310 62C1500 226 1800 190 2100 208S2600 200 2800 232V350H-1600Z"
        className="fill-art-ridge"
      />
      {/* Beak-shaped summit, then the rock pillar beside it */}
      <path
        d="M-1600 246H0L70 226 128 230 200 206 262 212 330 178 382 184 446 140 482 128 528 84 556 66 590 40 612 38 626 50 618 60 604 64 612 78 630 90 642 112 650 62 658 54 668 58 676 116 704 132 742 164 800 168 862 196 930 190 1000 212 1078 208 1140 228 1200 236H2800V350H-1600Z"
        className="fill-art-peak"
      />
      <path
        d="M446 140 482 128 528 84 556 66 590 40 612 38 604 64 580 96 566 142 530 168 516 206 462 190Z"
        className="fill-art-peak-light"
      />
      <path
        d="M638 122 642 112 650 62 658 54 668 58 676 116 682 128 660 136Z"
        className="fill-art-rock"
      />
      {/* Bay */}
      <rect x="-1600" y="236" width="4400" height="114" className="fill-art-sea" />
      <path
        d="M-1600 254q25-7 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0M-1600 280q25-7 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0M-1600 306q25-7 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0"
        fill="none"
        className="stroke-art-wave"
        strokeWidth="2"
        opacity="0.5"
      />
      {/* Outrigger boat (bangka) */}
      <g className="fill-hero-text stroke-hero-text">
        <path d="M462 184v54" fill="none" strokeWidth="3" />
        <path d="M467 188c22 12 32 28 34 44h-34Z" className="stroke-none" />
        <path d="M471 214h22q3 6 4 12h-26Z" className="fill-accent stroke-none" />
        <path d="M410 236c14 8 92 8 108-2-4 14-14 20-26 20h-56c-12 0-20-6-26-18Z" />
        <path d="M436 244l-10 18M490 244l10 18M412 263h104" fill="none" strokeWidth="3" />
      </g>
    </svg>
  )
}

/** Wave edge that tops the footer band. Decorative. */
export function WaveEdge({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 24"
      preserveAspectRatio="none"
      aria-hidden
      className={cn('block h-4 w-full md:h-6', className)}
    >
      <path
        d="M0 12q50-12 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0V24H0Z"
        className="fill-inverse-bg"
      />
    </svg>
  )
}
