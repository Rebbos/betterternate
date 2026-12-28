import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ArrowRight, Hash, MapPin, Phone, UserRound, type LucideIcon } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Band } from '@/components/town/Band'
import { BannerBadge, BannerMeta } from '@/components/town/BannerMeta'
import { ContactLinks } from '@/components/town/ContactLinks'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { getBarangay, getBarangays, getServices } from '@/lib/content'
import { pick } from '@/lib/format'
import { REPORT_URL } from '@/lib/site'
import NotFound from '@/components/layout/LazyNotFound'

/** Office slug shared by every barangay hall in content/data/offices.json. */
const BARANGAY_HALL = 'barangay-hall'

function Fact({ Icon, label, children }: { Icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    // A <dl> group may hold only <dt> and <dd>, so the icon sits inside the <dt>.
    <div className="relative min-h-tap pl-15">
      <dt className="text-sm text-muted">
        <span className="absolute top-0 left-0 flex size-11 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon aria-hidden className="size-5" />
        </span>
        {label}
      </dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  )
}

export default function BarangayDetail() {
  const { t, i18n } = useTranslation()
  const b = getBarangay(useParams().slug ?? '')
  if (!b) return <NotFound />

  const title = t('barangays.title', { name: b.name })
  const services = getServices().filter((s) => s.office === BARANGAY_HALL)
  const others = getBarangays().filter((o) => o.slug !== b.slug)

  return (
    <>
      <PageHeader title={title} crumbs={[{ to: '/barangays', label: t('pages.barangays') }]}>
        <BannerMeta>
          <BannerBadge>
            <Badge tone={b.verified ? 'success' : 'warning'}>
              {t(b.verified ? 'barangays.verifiedBadge' : 'barangays.unverifiedBadge')}
            </Badge>
          </BannerBadge>
          <BannerBadge>
            <SampleBadge sample={b.sample} />
          </BannerBadge>
        </BannerMeta>
      </PageHeader>

      <Container className="grid gap-x-12 lg:grid-cols-[2fr_1fr]">
        <Section title={t('barangays.details')} className="max-lg:pb-0">
          <Alert tone={b.verified ? 'success' : 'warning'} className="mb-4">
            {b.verified ? (
              t('barangays.verified')
            ) : (
              <>
                {t('barangays.unverified')}
                <a
                  href={REPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-tap items-center underline"
                >
                  {t('footer.report')}
                </a>
              </>
            )}
          </Alert>
          <dl className="space-y-6 rounded-lg border border-border bg-bg p-5 shadow-sm">
            {b.captain && (
              <Fact Icon={UserRound} label={t('barangays.captain')}>
                {b.captain}
              </Fact>
            )}
            {b.hall_address && (
              <Fact Icon={MapPin} label={t('barangays.hall')}>
                {b.hall_address}
              </Fact>
            )}
            {b.hotline && (
              <Fact Icon={Phone} label={t('barangays.hotline')}>
                <div className="mt-1">
                  <ContactLinks name={title} phone={b.hotline} />
                </div>
              </Fact>
            )}
            <Fact Icon={Hash} label={t('barangays.psgc')}>
              {b.psgc_code}
            </Fact>
          </dl>
        </Section>

        {services.length > 0 && (
          <Section title={t('barangays.services')}>
            <ul className="space-y-3">
              {services.map((s) => (
                <li
                  key={s.slug}
                  className="group relative flex min-h-14 items-center gap-3 rounded-lg border border-border bg-bg p-4 shadow-sm hover:border-primary hover:shadow-md motion-safe:transition"
                >
                  <Link
                    to={`/services/${s.slug}`}
                    className="mr-auto font-semibold group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
                  >
                    {pick(i18n.language, s.title_en, s.title_fil)}
                  </Link>
                  <ArrowRight aria-hidden className="size-5 shrink-0 text-primary" />
                </li>
              ))}
            </ul>
          </Section>
        )}
      </Container>

      <Band>
        <Section title={t('barangays.others')}>
          <ul className="flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  to={`/barangays/${o.slug}`}
                  className="inline-flex min-h-tap items-center rounded-full border border-border bg-bg px-4 text-sm hover:border-primary hover:text-primary"
                >
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </Band>
    </>
  )
}
