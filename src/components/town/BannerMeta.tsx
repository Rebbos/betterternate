import type { ReactNode } from 'react'

/** Row of dates and badges inside <PageHeader>. */
export function BannerMeta({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-hero-muted">{children}</div>
  )
}

/** Badges are drawn for the page background; this puts it back behind them on the dark banner. */
export function BannerBadge({ children }: { children: ReactNode }) {
  return <span className="inline-flex rounded-full bg-bg empty:hidden">{children}</span>
}
