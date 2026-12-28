import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Clock, ExternalLink, Flag, MapPin, Phone } from 'lucide-react'
import { FeedbackWidget } from '@/components/forms/FeedbackWidget'
import PageHeader from '@/components/layout/PageHeader'
import { KeyFacts } from '@/components/services/KeyFacts'
import { Alert } from '@/components/ui/Alert'
import { Card } from '@/components/ui/Card'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { CATEGORY_ICONS } from '@/lib/categoryIcons'
import { getOffice, getService } from '@/lib/content'
import { formatDate, formatPeso, pick, telHref } from '@/lib/format'
import NotFound from '@/components/layout/LazyNotFound'
import { useStructuredData } from '@/hooks/useStructuredData'
import { PRODUCTION_URL } from '@/lib/site'

export default function ServiceDetail() {
  const { t, i18n } = useTranslation()
  const service = getService(useParams().slug ?? '')
  const lang = i18n.language
  useStructuredData(
    'service-detail',
    service
      ? {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: pick(lang, service.title_en, service.title_fil),
          description:
            service.steps[0] ?? 'Information about a government service in Ternate, Cavite.',
          url: `${PRODUCTION_URL}/services/${service.slug}`,
          areaServed: {
            '@type': 'AdministrativeArea',
            name: 'Ternate, Cavite',
          },
        }
      : null,
  )

  if (!service) return <NotFound />

  const CategoryIcon = CATEGORY_ICONS[service.category]
  const office = getOffice(service.office)
  const sampleSuffix = service.sample ? ` ${t('sample.suffix')}` : ''

  return (
    <>
      <PageHeader
        title={pick(lang, service.title_en, service.title_fil)}
        crumbs={[{ to: '/services', label: t('pages.services') }]}
      >
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <Link
            to={`/services?category=${service.category}`}
            className="inline-flex min-h-tap items-center gap-2 text-hero-muted underline hover:text-hero-text"
          >
            <CategoryIcon aria-hidden className="size-5" />
            {t(`categories.${service.category}`)}
          </Link>
          {/* The badge's tint and text colour expect the page background. */}
          <span className="inline-flex rounded-full bg-bg">
            <SampleBadge sample={service.sample} />
          </span>
        </div>
      </PageHeader>
      <Container className="py-6 md:py-10">
        <div className="grid gap-x-10 lg:grid-cols-[1fr_20rem] lg:grid-rows-[auto_1fr]">
          <div className="space-y-4">
            <KeyFacts service={service} officeName={office?.name} />
            <Alert tone="warning" title={t('services.confirmTitle')}>
              <p>{t('services.confirmText')}</p>
              <p className="mt-1">
                {t('services.lastVerified')}:{' '}
                <time dateTime={service.last_verified}>
                  {formatDate(service.last_verified, lang)}
                </time>
              </p>
            </Alert>
          </div>

          {/* Second on phones, before the long lists; sticky beside them from lg. */}
          <aside
            aria-label={t('services.whereToGo')}
            className="mt-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start"
          >
            <Card className="text-sm">
              <h2 className="mb-3 text-lg font-bold">{t('services.whereToGo')}</h2>
              {office && (
                <>
                  <p className="mb-2 text-base font-semibold">{office.name}</p>
                  <p className="flex gap-2">
                    <MapPin aria-hidden className="size-5 shrink-0 text-muted" />
                    {office.location}
                  </p>
                </>
              )}
              <p className="mt-2 flex gap-2">
                <Clock aria-hidden className="size-5 shrink-0 text-muted" />
                <span>
                  <span className="sr-only">{t('services.schedule')}: </span>
                  {service.schedule}
                </span>
              </p>
              {office?.phone && (
                <a
                  href={telHref(office.phone)}
                  className="mt-4 flex min-h-tap items-center justify-center gap-2 rounded-md bg-primary px-4 text-base font-semibold text-primary-contrast hover:opacity-90"
                >
                  <Phone aria-hidden className="size-5 shrink-0" />
                  {office.phone}
                </a>
              )}
              <div className="mt-4 border-t border-border pt-2">
                <a
                  href={service.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-tap items-center gap-2 underline"
                >
                  <ExternalLink aria-hidden className="size-4 shrink-0" />
                  {t('services.source')}
                </a>
                <Link
                  to={`/contact?category=correction&page=/services/${service.slug}`}
                  className="flex min-h-tap items-center gap-2 text-primary underline"
                >
                  <Flag aria-hidden className="size-4 shrink-0" />
                  {t('footer.report')}
                </Link>
              </div>
            </Card>
          </aside>

          <div className="lg:col-start-1">
            {service.requirements.length > 0 && (
              <Section title={t('services.requirements')} className="pb-0 md:pb-0">
                <p className="-mt-2 mb-4 text-sm text-muted">{t('services.requirementsHint')}</p>
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {service.requirements.map((r) => (
                    <li key={r}>
                      {/* Native checkbox: lets people tick items off while gathering documents. */}
                      <label className="flex min-h-tap cursor-pointer items-start gap-3 px-4 py-3 has-checked:text-muted">
                        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" />
                        <span>{r}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section title={t('services.steps')} className="pb-0 md:pb-0">
              <ol>
                {service.steps.map((step, i) => (
                  <li key={step} className="group flex gap-4">
                    {/* Number with a line down to the next step. */}
                    <span aria-hidden className="flex flex-col items-center">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-contrast">
                        {i + 1}
                      </span>
                      <span className="w-px flex-1 bg-border group-last:hidden" />
                    </span>
                    <span className="pt-1.5 pb-6 group-last:pb-0">{step}</span>
                  </li>
                ))}
              </ol>
            </Section>

            {service.fees.length > 0 && (
              <Section id="fees" title={t('services.fees')} className="scroll-mt-16 pb-0 md:pb-0">
                {/* Table on sm+, stacked cards below (labels come from data-label). */}
                <table className="w-full text-left max-sm:block">
                  <thead className="max-sm:sr-only">
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-4">
                        {t('services.feeItem')}
                      </th>
                      <th scope="col" className="py-2">
                        {t('services.feeAmount')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="max-sm:block max-sm:space-y-2">
                    {service.fees.map((f) => (
                      <tr
                        key={f.item}
                        className="border-b border-border max-sm:block max-sm:rounded-md max-sm:border max-sm:bg-surface max-sm:p-3"
                      >
                        <td
                          data-label={t('services.feeItem')}
                          className="py-2 pr-4 max-sm:block max-sm:py-0 max-sm:before:block max-sm:before:text-xs max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                        >
                          {f.item}
                        </td>
                        <td
                          data-label={t('services.feeAmount')}
                          className="py-2 font-semibold max-sm:mt-2 max-sm:block max-sm:py-0 max-sm:before:block max-sm:before:text-xs max-sm:before:font-normal max-sm:before:text-muted max-sm:before:content-[attr(data-label)]"
                        >
                          {formatPeso(f.amount_php)}
                          {sampleSuffix}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Section>
            )}

            {service.html && (
              <Section title={t('services.notes')} className="pb-0 md:pb-0">
                {/* Rendered at build time with raw HTML disabled (scripts/markdown.ts). */}
                <div className="prose" dangerouslySetInnerHTML={{ __html: service.html }} />
              </Section>
            )}
          </div>
        </div>
        <FeedbackWidget />
      </Container>
    </>
  )
}
