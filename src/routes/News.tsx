import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/layout/PageHeader'
import { isActiveAdvisory } from '@/components/town/advisory'
import { Band } from '@/components/town/Band'
import { NewsCard } from '@/components/town/NewsCard'
import { SampleScope } from '@/components/ui/SampleBadge'
import { Container, Section } from '@/components/ui/Container'
import { getNewsPosts } from '@/lib/content'

export default function News() {
  const { t } = useTranslation()
  const posts = getNewsPosts() // newest first
  const active = posts.filter((n) => isActiveAdvisory(n))
  const rest = posts.filter((n) => !active.includes(n))

  return (
    <>
      <PageHeader title={t('pages.news')} description={t('news.lead')} />
      <SampleScope items={posts}>
        {active.length > 0 && (
          <Band>
            <Section title={t('news.active')}>
              <ul className="space-y-4">
                {active.map((n) => (
                  <li key={n.slug}>
                    <NewsCard post={n} active />
                  </li>
                ))}
              </ul>
            </Section>
          </Band>
        )}
        {rest.length > 0 && (
          <Container>
            <Section title={t('news.latest')} hideTitle={active.length === 0}>
              <ul className="grid gap-4 md:grid-cols-2">
                {rest.map((n) => (
                  <li key={n.slug}>
                    <NewsCard post={n} />
                  </li>
                ))}
              </ul>
            </Section>
          </Container>
        )}
      </SampleScope>
    </>
  )
}
