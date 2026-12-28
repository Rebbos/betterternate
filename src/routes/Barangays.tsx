import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { MapPin, Phone, UserRound } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge, SampleScope } from '@/components/ui/SampleBadge'
import { getBarangays } from '@/lib/content'
import { telHref } from '@/lib/format'

export default function Barangays() {
  const { t } = useTranslation()
  const barangays = getBarangays()

  return (
    <>
      <PageHeader
        title={t('pages.barangays')}
        description={t('barangays.lead', { total: barangays.length })}
      />
      <SampleScope items={barangays}>
        <Container>
          <Section title={t('barangays.directory')} hideTitle>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {barangays.map((b) => (
                <li
                  key={b.slug}
                  className="group relative flex gap-4 rounded-lg border border-border bg-bg p-5 shadow-sm hover:border-primary hover:shadow-md motion-safe:transition"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <MapPin aria-hidden className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">
                      <Link
                        to={`/barangays/${b.slug}`}
                        className="group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
                      >
                        {b.name}
                      </Link>
                    </h3>
                    {b.captain && (
                      <p className="mt-1 flex items-start gap-2 text-sm">
                        <UserRound aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
                        <span>
                          <span className="text-muted">{t('barangays.captain')}: </span>
                          {b.captain}
                        </span>
                      </p>
                    )}
                    {b.hotline && (
                      // Above the card link, so the number stays tappable on its own.
                      <a
                        href={telHref(b.hotline)}
                        aria-label={t('hotlines.call', {
                          name: t('barangays.title', { name: b.name }),
                          number: b.hotline,
                        })}
                        className="relative z-10 inline-flex min-h-tap items-center gap-2 text-sm font-semibold text-primary underline"
                      >
                        <Phone aria-hidden className="size-4 shrink-0" />
                        {b.hotline}
                      </a>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {b.verified && <Badge tone="success">{t('barangays.verifiedBadge')}</Badge>}
                      <SampleBadge sample={b.sample} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        </Container>
      </SampleScope>
    </>
  )
}
