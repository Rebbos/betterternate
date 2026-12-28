import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Service } from '@/lib/schemas'
import { formatPeso } from '@/lib/format'

/** Fee and time, the first things people check. The place has its own card on the page. */
export function KeyFacts({ service }: { service: Service }) {
  const { t } = useTranslation()
  const { fees } = service
  const amount = fees.length === 1 ? formatPeso(fees[0].amount_php) : null

  const facts: { key: string; label: string; value: ReactNode }[] = [
    {
      key: 'fee',
      label: t('services.fee'),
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
      value: service.processing_time,
    },
  ]

  return (
    <section aria-label={t('services.keyFacts')}>
      <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        {facts.map(({ key, label, value }) => (
          <div key={key} className="bg-bg p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
