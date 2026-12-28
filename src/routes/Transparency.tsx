import { useTranslation } from 'react-i18next'
import {
  ChartColumn,
  ExternalLink,
  FileText,
  Gavel,
  Landmark,
  ScrollText,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Band } from '@/components/town/Band'
import { Group } from '@/components/town/Group'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge, SampleScope } from '@/components/ui/SampleBadge'
import { DOCUMENT_CATEGORIES } from '@/lib/categories'
import { getDocuments } from '@/lib/content'
import { BUDGET_URL } from '@/lib/site'

const ICONS: Record<(typeof DOCUMENT_CATEGORIES)[number], LucideIcon> = {
  budget: Wallet,
  procurement: Gavel,
  ordinance: ScrollText,
  report: ChartColumn,
}

export default function Transparency() {
  const { t } = useTranslation()
  const groups = DOCUMENT_CATEGORIES.map((category) => ({
    category,
    items: getDocuments()
      .filter((d) => d.category === category)
      .sort((a, b) => b.year - a.year),
  })).filter((g) => g.items.length)

  return (
    <>
      <PageHeader title={t('pages.transparency')} description={t('transparency.lead')} />
      <SampleScope items={getDocuments()}>
        <Container>
          <div className="grid gap-x-8 gap-y-10 py-8 md:py-12 lg:grid-cols-2">
            {groups.map(({ category, items }) => (
              <Group
                key={category}
                Icon={ICONS[category]}
                title={t(`transparency.categories.${category}`)}
              >
                <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-bg shadow-sm">
                  {items.map((d) => (
                    <li key={`${d.title}-${d.year}`}>
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-14 items-center gap-4 p-4 -outline-offset-2 hover:bg-surface"
                      >
                        <FileText aria-hidden className="size-5 shrink-0 text-muted" />
                        <span className="mr-auto min-w-0">
                          <span className="block font-semibold group-hover:text-primary group-hover:underline">
                            {d.title}
                          </span>
                          <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                            {d.year}
                            <SampleBadge sample={d.sample} />
                          </span>
                        </span>
                        <ExternalLink aria-hidden className="size-4 shrink-0 text-primary" />
                      </a>
                    </li>
                  ))}
                </ul>
              </Group>
            ))}
          </div>
        </Container>

        <Band>
          <Section title={t('transparency.budgetTitle')}>
            <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
              <p className="max-w-prose text-muted">{t('transparency.budgetNote')}</p>
              <a
                href={BUDGET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-tap items-center gap-2 rounded-md bg-primary px-4 font-medium text-primary-contrast hover:opacity-90"
              >
                <Landmark aria-hidden className="size-5 shrink-0" />
                {t('transparency.budgetLink')}
              </a>
            </div>
          </Section>
        </Band>
      </SampleScope>
    </>
  )
}
