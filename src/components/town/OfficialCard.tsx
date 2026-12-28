import { useTranslation } from 'react-i18next'
import { UserRound } from 'lucide-react'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import type { Official } from '@/lib/schemas'
import { ContactLinks } from './ContactLinks'

/** Official with position, name and term. `lead` is the large version for the mayor and vice mayor. */
export function OfficialCard({ official: o, lead }: { official: Official; lead?: boolean }) {
  const { t, i18n } = useTranslation()
  return (
    <div
      className={cn(
        'flex h-full gap-4 rounded-lg border border-border bg-bg',
        lead ? 'p-5 shadow-sm max-sm:flex-col sm:p-6' : 'p-4',
      )}
    >
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary',
          lead ? 'size-16 md:size-20' : 'size-11',
        )}
      >
        <UserRound aria-hidden className={lead ? 'size-9' : 'size-6'} />
      </span>
      <div className="min-w-0">
        <p className={cn('text-sm', lead ? 'font-semibold text-primary' : 'text-muted')}>
          {o.position}
        </p>
        <h3 className={cn('font-bold', lead && 'text-xl md:text-2xl')}>{o.name}</h3>
        <p className="mt-1 mb-2 text-sm text-muted">
          {t('government.term', {
            start: formatDate(o.term_start, i18n.language),
            end: formatDate(o.term_end, i18n.language),
          })}
        </p>
        <SampleBadge sample={o.sample} />
        {lead && (
          <div className="mt-3">
            <ContactLinks name={o.position} {...o.contact} />
          </div>
        )}
      </div>
    </div>
  )
}
