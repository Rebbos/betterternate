import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Building2, House, LayoutGrid, Mail, MapPin, Newspaper, Phone, Search } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Container'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useSearch } from '@/hooks/useSearch'

const LINKS = [
  { key: 'services', Icon: LayoutGrid },
  { key: 'hotlines', Icon: Phone },
  { key: 'government', Icon: Building2 },
  { key: 'barangays', Icon: MapPin },
  { key: 'news', Icon: Newspaper },
  { key: 'contact', Icon: Mail },
] as const

export default function NotFound() {
  const { t } = useTranslation()
  const { openSearch } = useSearch()
  usePageMeta(t('notFound.title'))
  return (
    <>
      <div className="bt-inverse bg-hero-bg text-hero-text">
        <Container className="py-10 md:py-16">
          <h1 className="text-3xl font-bold md:text-4xl">{t('notFound.title')}</h1>
          <p className="mt-2 max-w-prose text-hero-muted md:text-lg">{t('notFound.text')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => openSearch()}>
              <Search aria-hidden className="size-5" />
              {t('header.search')}
            </Button>
            <ButtonLink to="/" variant="secondary">
              <House aria-hidden className="size-5" />
              {t('notFound.home')}
            </ButtonLink>
          </div>
        </Container>
      </div>
      <Container>
        <Section title={t('notFound.links')}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LINKS.map(({ key, Icon }) => (
              <li key={key}>
                <Link
                  to={`/${key}`}
                  className="flex min-h-14 items-center gap-4 rounded-lg border border-border bg-bg p-4 font-semibold shadow-sm hover:border-primary hover:text-primary hover:shadow-md motion-safe:transition"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </Container>
    </>
  )
}
