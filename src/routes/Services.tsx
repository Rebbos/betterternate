import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { SearchX } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { CategoryFilter } from '@/components/services/CategoryFilter'
import { ServiceCard } from '@/components/services/ServiceCard'
import { ServiceSearch } from '@/components/services/ServiceSearch'
import { Button, ButtonLink } from '@/components/ui/Button'
import { SampleScope } from '@/components/ui/SampleBadge'
import { Container } from '@/components/ui/Container'
import { getServices } from '@/lib/content'
import { SERVICE_CATEGORIES } from '@/lib/categories'

export default function Services() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const active = params.get('category') || null
  // undefined when ?category= isn't one of ours (old or mistyped link).
  const known = SERVICE_CATEGORIES.find((c) => c === active)

  const groups = SERVICE_CATEGORIES.map((category) => ({
    category,
    items: getServices().filter((s) => s.category === category),
  })).filter((g) => g.items.length)
  // Same order as the category list, so related services stay together.
  const shown = groups.filter((g) => !active || g.category === active).flatMap((g) => g.items)

  const setFilter = (category: string | null) =>
    setParams(category ? { category } : {}, { replace: true, preventScrollReset: true })

  const heading = !active
    ? t('services.allTitle')
    : known
      ? t(`categories.${known}`)
      : t('services.unknownTitle')

  return (
    <>
      <PageHeader title={t('pages.services')} description={t('services.lead')}>
        <ServiceSearch />
      </PageHeader>
      <SampleScope items={getServices()}>
        <Container className="grid gap-8 py-8 md:py-12 lg:grid-cols-[17rem_1fr] lg:gap-10">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <CategoryFilter
              categories={groups.map((g) => ({ category: g.category, count: g.items.length }))}
              total={getServices().length}
              active={active}
              onChange={setFilter}
            />
          </div>

          <section aria-labelledby="service-list">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 id="service-list" className="text-xl font-bold md:text-2xl">
                {heading}
              </h2>
              <p role="status" className="text-sm text-muted">
                {t('services.count', { count: shown.length })}
              </p>
            </div>

            {shown.length > 0 ? (
              <ul className="space-y-3">
                {shown.map((s) => (
                  <li key={s.slug}>
                    <ServiceCard service={s} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-lg border border-border bg-surface p-5 sm:p-8">
                <SearchX aria-hidden className="mb-3 size-8 text-primary" />
                {known && <p className="text-lg font-bold">{t('services.emptyTitle')}</p>}
                <p className="max-w-prose text-muted">
                  {t(known ? 'services.emptyText' : 'services.unknownText')}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button onClick={() => setFilter(null)}>{t('services.showAll')}</Button>
                  {known && (
                    <ButtonLink to="/contact?category=suggestion" variant="secondary">
                      {t('services.suggest')}
                    </ButtonLink>
                  )}
                </div>
              </div>
            )}
          </section>
        </Container>
      </SampleScope>
    </>
  )
}
