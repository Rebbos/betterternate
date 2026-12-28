import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Phone } from 'lucide-react'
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
            <ul className="divide-y divide-border border-y border-border">
              {barangays.map((b) => (
                <li
                  key={b.slug}
                  className="group relative flex flex-wrap items-center gap-x-6 py-2 hover:bg-surface sm:grid sm:grid-cols-[1fr_2fr_auto]"
                >
                  <h3 className="text-lg font-bold">
                    <Link
                      to={`/barangays/${b.slug}`}
                      className="flex min-h-tap items-center text-primary group-hover:underline after:absolute after:inset-0 after:-outline-offset-2"
                    >
                      {b.name}
                    </Link>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-sm max-sm:order-last max-sm:w-full max-sm:pb-2">
                    {b.captain && (
                      <span>
                        <span className="text-muted">{t('barangays.captain')}: </span>
                        {b.captain}
                      </span>
                    )}
                    {b.verified && <Badge tone="success">{t('barangays.verifiedBadge')}</Badge>}
                    <SampleBadge sample={b.sample} />
                  </div>
                  {b.hotline && (
                    // Above the row link, so the number stays tappable on its own.
                    <a
                      href={telHref(b.hotline)}
                      aria-label={t('hotlines.call', {
                        name: t('barangays.title', { name: b.name }),
                        number: b.hotline,
                      })}
                      className="relative z-10 ml-auto inline-flex min-h-tap items-center gap-2 font-semibold underline"
                    >
                      <Phone aria-hidden className="size-4 shrink-0 text-primary" />
                      {b.hotline}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        </Container>
      </SampleScope>
    </>
  )
}
