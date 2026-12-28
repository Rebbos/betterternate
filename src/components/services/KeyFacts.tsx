import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Hourglass, MapPin, Wallet, type LucideIcon } from 'lucide-react'
import type { Service } from '@/lib/schemas'
import { formatPeso } from '@/lib/format'

/** Fee, time and place: the three things people check first. */
export function KeyFacts({ service, officeName }: { service: Service; officeName?: string }) {
  const { t } = useTranslation()
  const { fees } = service
  const amount = fees.length === 1 ? formatPeso(fees[0].amount_php) : null

  const facts: { key: string; label: string; Icon: LucideIcon; value: ReactNode }[] = [
    {
      key: 'fee',
      label: t('services.fee'),
      Icon: Wallet,
      value:
        amount && service.sample ? (
          t('services.sampleValue', { value: amount })
        ) : fees.length > 1 ? (
          <Link to="#fees" className="flex min-h-tap items-center text-primary underline">
            {t('services.feeCount', { count: fees.length })}
          </Link>
        ) : (
          (amount ?? t('services.noFee'))
        ),
    },
    {
      key: 'time',
      label: t('services.processingTime'),
      Icon: Hourglass,
      value: service.processing_time,
    },
    ...(officeName
      ? [{ key: 'where', label: t('services.where'), Icon: MapPin, value: officeName }]
      : []),
  ]

  return (
    <section aria-label={t('services.keyFacts')}>
      <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border shadow-sm sm:grid-cols-3">
        {facts.map(({ key, label, Icon, value }) => (
          <div key={key} className="relative bg-bg py-4 pr-4 pl-13">
            <dt className="text-sm text-muted">
              <Icon aria-hidden className="absolute top-5 left-4 size-6 text-primary" />
              {label}
            </dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
