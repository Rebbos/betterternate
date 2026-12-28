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
