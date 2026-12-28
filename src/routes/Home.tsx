import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ArrowRight, Building2, FileText, House, MapPin, Phone, Search } from 'lucide-react'
import HeroScene from '@/components/layout/HeroScene'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { CategoryCard } from '@/components/ui/CategoryCard'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge, SampleScope } from '@/components/ui/SampleBadge'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useSearch } from '@/hooks/useSearch'
import { SERVICE_CATEGORIES } from '@/lib/categories'
import {
  getActiveAdvisory,
  getHotlines,
  getNewsPosts,
  getService,
  getServices,
} from '@/lib/content'
import { formatDate, pick, telHref } from '@/lib/format'

/** Services and hotlines aren't here: both have their own section right below. */
const QUICK_LINKS = [
  { key: 'government', Icon: Building2 },
  { key: 'barangays', Icon: House },
  { key: 'tourism', Icon: MapPin },
  { key: 'transparency', Icon: FileText },
] as const

const POPULAR = ['barangay-clearance', 'birth-certificate', 'business-permit', 'cedula']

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
  const categories = SERVICE_CATEGORIES.filter((c) => services.some((s) => s.category === c))
  const emergency = getHotlines()
    .filter((h) => h.type === 'emergency')
    .slice(0, 3)
  const news = getNewsPosts().slice(0, 3)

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
        <Container className="relative z-10 pb-64 pt-10 text-center md:pb-80 md:pt-14">
          <Link
            to="/chavacano"
            className="inline-flex min-h-tap flex-wrap items-center justify-center gap-x-2 text-hero-muted hover:text-hero-text"
          >
            <span lang="cbk" className="font-heading text-lg font-bold text-hero-text underline">
              {/* Recorded from Ternate speakers: apics-online.info/sentences/44-182 */}
              Kósa pa kyéri sabé?
            </span>
            <span className="text-sm">{t('chavacano.heroMeaning')}</span>
          </Link>
          <h1 className="mx-auto mt-2 max-w-4xl text-balance text-4xl font-extrabold md:text-6xl">
            {t('home.title')}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-balance text-hero-muted md:text-lg">
            {t('home.lead')}
          </p>

          <form
            role="search"
            className="mx-auto mt-6 flex max-w-2xl gap-2 rounded-lg bg-bg p-2 shadow-md"
            onSubmit={(e) => {
              e.preventDefault()
              openSearch(query)
            }}
          >
            {/* The h1 asks the same question in larger type. */}
            <label htmlFor="home-search" className="sr-only">
              {t('home.searchLabel')}
            </label>
            <input
              id="home-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('home.searchPlaceholder')}
              className="block min-h-12 w-full min-w-0 rounded-md bg-bg px-3 text-base text-text placeholder:text-muted"
            />
            <Button type="submit" variant="accent" className="min-h-12">
              <Search aria-hidden className="size-5" />
              <span className="max-sm:sr-only">{t('header.search')}</span>
            </Button>
          </form>

          <h2 className="sr-only">{t('home.popular')}</h2>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {popular.map((s) => (
              <li key={s.slug}>
                <Link
                  to={`/services/${s.slug}`}
                  className="inline-flex min-h-tap items-center rounded-full border border-hero-text/30 bg-hero-bg px-4 py-1 text-sm hover:border-hero-text"
                >
                  {pick(lang, s.title_en, s.title_fil)}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
        <HeroScene />
      </div>

      {/* Overlaps the bottom edge of the hero. */}
      <Container className="relative -mt-10">
        <section
          aria-labelledby="quick-links"
          className="rounded-lg border border-border bg-bg p-2 shadow-md"
        >
          <h2 id="quick-links" className="sr-only">
            {t('home.quickActions')}
          </h2>
          <ul className="grid grid-cols-2 gap-1 lg:grid-cols-4">
            {QUICK_LINKS.map(({ key, Icon }) => (
              <li key={key}>
                <Link
                  to={`/${key}`}
                  className="flex h-full min-h-tap items-center gap-3 rounded-md p-3 hover:bg-surface max-sm:flex-col max-sm:gap-2 max-sm:text-center"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-contrast">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{t(`nav.${key}`)}</span>
                    <span className="block text-sm text-muted max-sm:hidden">
                      {t(`home.actions.${key}`)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>

      <Container>
        <Section title={t('home.categoriesTitle')}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c}>
                <CategoryCard category={c} />
              </li>
            ))}
          </ul>
          <Link to="/services" className={moreLink}>
            {t('home.allServices')}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Section>
      </Container>

      <Container className="pb-8">
        {/* Red outline on white, so it stands out without touching the blue. */}
        <section
          aria-labelledby="home-emergency"
          className="grid gap-6 rounded-lg border-2 border-danger bg-bg p-5 shadow-sm md:p-8 lg:grid-cols-[1fr_2fr] lg:items-center"
        >
          <div>
            <h2 id="home-emergency" className="text-2xl font-bold text-danger">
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
          <div>
            <SampleScope items={emergency} note={t('hotlines.sampleNote')} compact>
              <ul className="grid gap-3 sm:grid-cols-3">
                {emergency.map((h) => (
                  <li key={h.name} className="flex flex-col gap-2 rounded-md bg-surface p-4">
                    <span className="text-sm font-medium">{h.name}</span>
                    <a
                      href={telHref(h.numbers[0])}
                      aria-label={t('hotlines.call', { name: h.name, number: h.numbers[0] })}
                      className="mt-auto flex min-h-tap items-center gap-2 text-lg font-bold hover:underline"
                    >
                      <Phone aria-hidden className="size-5 shrink-0 text-danger" />
                      {h.numbers[0]}
                    </a>
                    <span className="empty:hidden">
                      <SampleBadge sample={h.sample} />
                    </span>
                  </li>
                ))}
              </ul>
            </SampleScope>
          </div>
        </section>
      </Container>

      <Container>
        <Section title={t('home.latestNews')}>
          <SampleScope items={news} compact>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-bg shadow-sm">
              {news.map((n) => (
                <li
                  key={n.slug}
                  className="group relative flex flex-col gap-x-6 gap-y-1 p-4 hover:bg-surface sm:flex-row sm:items-baseline"
                >
                  <time dateTime={n.date} className="shrink-0 text-sm text-muted sm:w-40">
                    {formatDate(n.date, lang)}
                  </time>
                  <h3 className="font-semibold">
                    <Link
                      to={`/news/${n.slug}`}
                      className="group-hover:text-primary after:absolute after:inset-0 after:-outline-offset-2"
                    >
                      {n.title}
                    </Link>
                  </h3>
                  <SampleBadge sample={n.sample} />
                </li>
              ))}
            </ul>
          </SampleScope>
          <Link to="/news" className={moreLink}>
            {t('home.allNews')}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Section>
      </Container>
    </>
  )
}
