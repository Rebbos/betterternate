import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { TriangleExclamationPoint } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { SampleBadge } from '@/components/ui/SampleBadge'
import { cn } from '@/lib/cn'
import type { NewsPostWithBody } from '@/lib/content'
import { formatDate } from '@/lib/format'

/** News post; the whole card is the link. `active` marks an advisory still in effect. */
export function NewsCard({ post: n, active }: { post: NewsPostWithBody; active?: boolean }) {
  const { t, i18n } = useTranslation()
  return (
    <div
      className={cn(
        'group relative h-full rounded-lg border bg-bg p-5 shadow-sm hover:shadow-md motion-safe:transition',
        active ? 'border-l-4 border-warning' : 'border-border hover:border-primary',
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted">
        <time dateTime={n.date}>{formatDate(n.date, i18n.language)}</time>
        <Badge tone={n.category === 'advisory' ? 'warning' : 'primary'}>
          {t(`news.categories.${n.category}`)}
        </Badge>
        <SampleBadge sample={n.sample} />
      </div>
      <h3 className={cn('text-lg font-bold', active && 'md:text-xl')}>
        <Link
          to={`/news/${n.slug}`}
          className="group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
        >
          {n.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted">{n.summary}</p>
      {active && n.expires && (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
          <TriangleExclamationPoint aria-hidden className="size-4 shrink-0 text-warning" />
          {t('news.until', { date: formatDate(n.expires, i18n.language) })}
        </p>
      )}
    </div>
  )
}
