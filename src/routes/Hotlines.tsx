import { useTranslation } from 'react-i18next'
import { Phone, WifiOff } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { cn } from '@/lib/cn'
import { getHotlines } from '@/lib/content'
import { HOTLINE_TYPES } from '@/lib/categories'
import { telHref } from '@/lib/format'
import type { Hotline } from '@/lib/schemas'

function HotlineCard({ hotline: h }: { hotline: Hotline }) {
  const { t } = useTranslation()
  return (
    <li className="flex flex-col rounded-lg border border-border bg-bg p-4 text-text shadow-sm">
      <h3 className="text-lg font-bold">{h.name}</h3>
      <p className="text-sm text-muted">{h.agency}</p>
      <div className="mt-2 mb-4 flex flex-wrap gap-2">
        {h.available_24_7 && <Badge tone="success">{t('hotlines.always')}</Badge>}
        <SampleBadge sample={h.sample} />
      </div>
      <div className="mt-auto space-y-2">
        {h.numbers.map((n) => (
          <a
            key={n}
            href={telHref(n)}
            aria-label={t('hotlines.call', { name: h.name, number: n })}
            className={cn(
              'flex min-h-16 items-center justify-center gap-3 rounded-md px-2 text-xl font-bold whitespace-nowrap sm:px-3 sm:text-2xl hover:opacity-90',
              h.type === 'emergency'
                ? 'bg-emergency text-emergency-contrast'
                : 'bg-primary text-primary-contrast',
            )}
          >
            <Phone aria-hidden className="size-6 shrink-0" />
            {n}
          </a>
        ))}
      </div>
    </li>
  )
}

export default function Hotlines() {
  const { t } = useTranslation()
  const groups = HOTLINE_TYPES.map((type) => ({
    type,
    items: getHotlines().filter((h) => h.type === type),
  })).filter((g) => g.items.length)

  return (
    <>
      <PageHeader title={t('pages.hotlines')} description={t('hotlines.lead')} />
      {getHotlines().some((h) => h.sample) && (
        <Container className="py-3">
          <Alert tone="warning">{t('hotlines.sampleNote')}</Alert>
        </Container>
      )}

      {groups.map(({ type, items }) =>
        type === 'emergency' ? (
          <Container key={type} className="pt-4 md:pt-8">
            <section
              aria-labelledby="hotlines-emergency"
              className="rounded-lg border-2 border-danger bg-bg p-3 shadow-sm md:p-6"
            >
              <h2
                id="hotlines-emergency"
                className="mb-4 text-2xl font-bold text-danger md:text-3xl"
              >
                {t('hotlines.types.emergency')}
              </h2>
              <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {items.map((h) => (
                  <HotlineCard key={h.name} hotline={h} />
                ))}
              </ul>
            </section>
          </Container>
        ) : (
          <Container key={type}>
            <Section title={t(`hotlines.types.${type}`)} className="pb-0 md:pb-0">
              <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {items.map((h) => (
                  <HotlineCard key={h.name} hotline={h} />
                ))}
              </ul>
            </Section>
          </Container>
        ),
      )}

      <Container className="py-10">
        <p className="flex gap-2 text-sm text-muted">
          <WifiOff aria-hidden className="size-5 shrink-0" />
          {t('hotlines.offline')}
        </p>
      </Container>
    </>
  )
}
