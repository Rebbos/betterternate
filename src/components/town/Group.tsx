import { useId, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

/** One category of records inside a page section: icon, h2, then its list. No outer padding. */
export function Group({
  Icon,
  title,
  children,
}: {
  Icon: LucideIcon
  title: string
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="mb-3 flex items-center gap-3 text-xl font-bold">
        <Icon aria-hidden className="size-6 shrink-0 text-primary" />
        {title}
      </h2>
      {children}
    </section>
  )
}
