import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { ArrowRight, ExternalLink } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { isActiveAdvisory } from '@/components/town/advisory'
import { Band } from '@/components/town/Band'
import { BannerBadge, BannerMeta } from '@/components/town/BannerMeta'
import { NewsCard } from '@/components/town/NewsCard'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Container, Section } from '@/components/ui/Container'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { getNewsPost, getNewsPosts } from '@/lib/content'
import { formatDate } from '@/lib/format'
import NotFound from '@/components/layout/LazyNotFound'

export default function NewsDetail() {
  const { t, i18n } = useTranslation()
  const post = getNewsPost(useParams().slug ?? '')
  if (!post) return <NotFound />

  const active = isActiveAdvisory(post)
  const more = getNewsPosts()
    .filter((n) => n.slug !== post.slug)
    .slice(0, 3)

  return (
    <>
      <article>
        <PageHeader
          title={post.title}
          description={post.summary}
          crumbs={[{ to: '/news', label: t('pages.news') }]}
        >
          <BannerMeta>
            <time dateTime={post.date}>{formatDate(post.date, i18n.language)}</time>
            <BannerBadge>
              <Badge tone={post.category === 'advisory' ? 'warning' : 'primary'}>
                {t(`news.categories.${post.category}`)}
              </Badge>
            </BannerBadge>
            <BannerBadge>
              <SampleBadge sample={post.sample} />
            </BannerBadge>
          </BannerMeta>
        </PageHeader>
        <Container className="py-8 md:py-12">
          {post.category === 'advisory' && post.expires && (
            <Alert tone={active ? 'warning' : 'info'} className="mb-8 max-w-prose">
              {t(active ? 'news.until' : 'news.ended', {
                date: formatDate(post.expires, i18n.language),
              })}
            </Alert>
          )}
          {/* Rendered at build time with raw HTML disabled (scripts/markdown.ts). */}
          <div className="prose md:text-lg" dangerouslySetInnerHTML={{ __html: post.html }} />
          {post.source_url && (
            <a
              href={post.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-tap items-center gap-2 text-primary underline"
            >
              <ExternalLink aria-hidden className="size-4" />
              {t('news.source')}
            </a>
          )}
        </Container>
      </article>

      {more.length > 0 && (
        <Band>
          <Section title={t('news.more')}>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {more.map((n) => (
                <li key={n.slug}>
                  <NewsCard post={n} />
                </li>
              ))}
            </ul>
            <Link
              to="/news"
              className="mt-4 inline-flex min-h-tap items-center gap-2 font-medium text-primary hover:underline"
            >
              {t('home.allNews')}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Section>
        </Band>
      )}
    </>
  )
}
