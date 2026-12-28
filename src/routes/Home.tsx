import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  ArrowRight,
  Building2,
  FileText,
  LayoutGrid,
  MapPin,
  Phone,
  Search,
  UserRound,
} from 'lucide-react'
import { CoastArt } from '@/components/layout/Logo'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { CategoryCard } from '@/components/ui/CategoryCard'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useSearch } from '@/hooks/useSearch'
import { SERVICE_CATEGORIES } from '@/lib/categories'
import {
  getActiveAdvisory,
  getBarangays,
  getHotlines,
  getNewsPosts,
  getOfficials,
  getService,
  getServices,
} from '@/lib/content'
import { formatDate, pick, telHref } from '@/lib/format'

const QUICK_LINKS = [
  { key: 'hotlines', Icon: Phone },
  { key: 'government', Icon: Building2 },
  { key: 'tourism', Icon: MapPin },
  { key: 'transparency', Icon: FileText },
] as const

const POPULAR = ['barangay-clearance', 'birth-certificate', 'business-permit', 'cedula']

const tile =
  'flex h-full min-h-tap rounded-md border border-hero-text/20 bg-hero-text/10 p-3 text-hero-text hover:border-accent motion-safe:transition-colors sm:p-4'
const moreLink =
  'mt-4 inline-flex min-h-tap items-center gap-2 font-medium text-primary hover:underline'

export default function Home() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const { openSearch } = useSearch()
  const [query, setQuery] = useState('')
  usePageMeta()

  const advisory = getActiveAdvisory()
  const services = getServices()
  const popular = POPULAR.map(getService).filter((s) => s !== undefined)
  const categories = SERVICE_CATEGORIES.map((category) => ({
    category,
    count: services.filter((s) => s.category === category).length,
  })).filter((c) => c.count)
  const emergency = getHotlines()
    .filter((h) => h.type === 'emergency')
    .slice(0, 3)

  return (
    <>
      {advisory && (
        <Container className="py-3">
          <Alert tone="warning" title={advisory.title}>
            {advisory.summary}{' '}
            <Link to={`/news/${advisory.slug}`} className="font-medium underline">
              {t('home.readMore')}
            </Link>
          </Alert>
        </Container>
      )}

      <div className="bt-inverse relative overflow-hidden bg-hero-bg text-hero-text">
        <CoastArt className="pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-60 md:h-44" />
        <Container className="relative grid gap-8 py-10 md:py-16 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <h1 className="text-4xl font-bold md:text-5xl">{t('home.title')}</h1>
            <p className="mt-3 max-w-prose text-hero-muted md:text-lg">{t('home.lead')}</p>

            <form
              role="search"
              className="mt-6"
              onSubmit={(e) => {
                e.preventDefault()
                openSearch(query)
              }}
            >
              <label htmlFor="home-search" className="mb-2 block font-semibold">
                {t('home.searchLabel')}
              </label>
              <div className="flex gap-2">
                <input
                  id="home-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('home.searchPlaceholder')}
                  className="block min-h-14 w-full min-w-0 rounded-md border border-muted bg-bg px-4 text-base text-text placeholder:text-muted"
                />
                <Button type="submit" variant="accent" className="min-h-14">
                  <Search aria-hidden className="size-5" />
                  <span className="max-sm:sr-only">{t('header.search')}</span>
                </Button>
              </div>
            </form>

            <h2 className="mt-6 text-sm font-semibold">{t('home.popular')}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {popular.map((s) => (
                <li key={s.slug}>
                  <Link
                    to={`/services/${s.slug}`}
                    className="inline-flex min-h-tap items-center rounded-full border border-hero-text/30 bg-hero-bg px-4 text-sm hover:border-accent"
                  >
                    {pick(lang, s.title_en, s.title_fil)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <section
            aria-labelledby="quick-links"
            className="rounded-lg border border-hero-text/20 bg-hero-bg p-4 shadow-md sm:p-6"
          >
            <h2 id="quick-links" className="mb-4 text-xl font-bold">
              {t('home.quickActions')}
            </h2>
            <ul className="grid grid-cols-2 gap-3">
              {QUICK_LINKS.map(({ key, Icon }) => (
                <li key={key}>
                  <Link to={`/${key}`} className={`${tile} flex-col gap-2`}>
                    <Icon aria-hidden className="size-6 text-accent" />
                    <span className="font-semibold">{t(`nav.${key}`)}</span>
                    <span className="text-sm text-hero-muted max-sm:hidden">
                      {t(`home.actions.${key}`)}
                    </span>
                  </Link>
                </li>
              ))}
              <li className="col-span-2">
                <Link to="/services" className={`${tile} items-center gap-3`}>
                  <LayoutGrid aria-hidden className="size-6 shrink-0 text-accent" />
                  <span className="font-semibold">{t('nav.services')}</span>
                  <span className="text-sm text-hero-muted max-sm:hidden">
                    {t('home.actions.services')}
                  </span>
                  <ArrowRight aria-hidden className="ml-auto size-5 shrink-0" />
                </Link>
              </li>
            </ul>
          </section>
        </Container>
      </div>

      <Container>
        <Section title={t('home.categoriesTitle')}>
          <p className="-mt-2 mb-6 text-muted">{t('home.categoriesLead')}</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.category}>
                <CategoryCard {...c} />
              </li>
            ))}
          </ul>
          <Link to="/services" className={moreLink}>
            {t('home.allServices')}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Section>
      </Container>

      <section
        aria-labelledby="home-emergency"
        className="bt-inverse bg-emergency text-emergency-contrast"
      >
        <Container className="grid gap-6 py-8 lg:grid-cols-[1fr_2fr] lg:items-center">
          <div>
            <h2 id="home-emergency" className="text-2xl font-bold">
              {t('home.emergencyTitle')}
            </h2>
            <p className="mt-1">{t('home.emergencyLead')}</p>
            <Link
              to="/hotlines"
              className="inline-flex min-h-tap items-center gap-2 font-medium underline"
            >
              {t('home.allHotlines')}
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {emergency.map((h) => (
              <li key={h.name} className="flex flex-col gap-2 rounded-md bg-bg p-4 text-text">
                <span className="text-sm font-medium">{h.name}</span>
                <a
                  href={telHref(h.numbers[0])}
                  aria-label={t('hotlines.call', { name: h.name, number: h.numbers[0] })}
                  className="mt-auto flex min-h-tap items-center gap-2 text-lg font-bold hover:underline"
                >
                  <Phone aria-hidden className="size-5 shrink-0 text-danger" />
                  {h.numbers[0]}
                </a>
                <span>
                  <SampleBadge sample={h.sample} />
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container>
        <Section title={t('home.latestNews')}>
          <ul className="grid gap-4 md:grid-cols-3">
            {getNewsPosts()
              .slice(0, 3)
              .map((n) => (
                <li
                  key={n.slug}
                  className="group relative rounded-lg border border-border bg-bg p-5 shadow-sm hover:border-primary hover:shadow-md motion-safe:transition"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                    <time dateTime={n.date}>{formatDate(n.date, lang)}</time>
                    <SampleBadge sample={n.sample} />
                  </div>
                  <h3 className="text-lg font-bold">
                    <Link
                      to={`/news/${n.slug}`}
                      className="group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
                    >
                      {n.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-muted">{n.summary}</p>
                </li>
              ))}
          </ul>
          <Link to="/news" className={moreLink}>
            {t('home.allNews')}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Section>
      </Container>

      <div className="border-y border-border bg-surface">
        <Container className="grid gap-x-12 lg:grid-cols-2">
          <Section title={t('home.officialsTitle')} className="max-lg:pb-0">
            <ul className="grid gap-3 sm:grid-cols-2">
              {getOfficials()
                .slice(0, 2)
                .map((o) => (
                  <li
                    key={o.position}
                    className="flex gap-3 rounded-lg border border-border bg-bg p-4"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UserRound aria-hidden className="size-6" />
                    </span>
                    <div>
                      <p className="text-sm text-muted">{o.position}</p>
                      <p className="mb-1 font-bold">{o.name}</p>
                      <SampleBadge sample={o.sample} />
                    </div>
                  </li>
                ))}
            </ul>
            <Link to="/government" className={moreLink}>
              {t('home.allOfficials')}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Section>
          <Section title={t('home.barangaysTitle')}>
            <ul className="flex flex-wrap gap-2">
              {getBarangays().map((b) => (
                <li key={b.slug}>
                  <Link
                    to={`/barangays/${b.slug}`}
                    className="inline-flex min-h-tap items-center rounded-full border border-border bg-bg px-4 text-sm hover:border-primary hover:text-primary"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </Container>
      </div>

      <Container>
        <Section title={t('home.reportTitle')}>
          <p className="-mt-2 mb-4 max-w-prose text-muted">{t('home.reportText')}</p>
          <ButtonLink to="/contact?category=correction">{t('home.reportAction')}</ButtonLink>
        </Section>
      </Container>
    </>
  )
}
