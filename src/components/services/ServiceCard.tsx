import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { getOffice, type ServiceWithBody } from '@/lib/content'
import { pick } from '@/lib/format'

/** One row of the service list. The whole row is the link. */
export function ServiceCard({ service }: { service: ServiceWithBody }) {
  const { t, i18n } = useTranslation()
  const office = getOffice(service.office)

  return (
    <div className="group relative flex gap-4 rounded-lg border border-border bg-bg p-4 hover:border-primary motion-safe:transition sm:p-5">
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-bold">
          <Link
            to={`/services/${service.slug}`}
            className="group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
          >
            {pick(i18n.language, service.title_en, service.title_fil)}
          </Link>
        </h3>
        <div className="mt-2 flex flex-col gap-x-6 gap-y-1 text-sm text-muted md:flex-row md:flex-wrap">
          {office && (
            <p>
              <span>
                <span className="sr-only">{t('services.office')}: </span>
                {office.name}
              </span>
            </p>
          )}
          <p>
            <span>
              {t('services.processingTime')}: {service.processing_time}
            </span>
          </p>
        </div>
        {service.sample && (
          <p className="mt-3 empty:hidden">
            <SampleBadge sample />
          </p>
        )}
      </div>
      <ArrowRight aria-hidden className="size-5 shrink-0 self-center text-primary" />
    </div>
  )
}
