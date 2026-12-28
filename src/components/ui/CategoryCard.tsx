import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { CATEGORY_ICONS, type ServiceCategory } from '@/lib/categoryIcons'

/** Service category with icon, summary and guide count. The whole card is the link. */
export function CategoryCard({ category, count }: { category: ServiceCategory; count: number }) {
  const { t } = useTranslation()
  const Icon = CATEGORY_ICONS[category]
  return (
    <div className="group relative flex h-full gap-4 rounded-lg border border-border bg-bg p-5 shadow-sm hover:border-primary hover:shadow-md motion-safe:transition">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon aria-hidden className="size-6" />
      </span>
      <div>
        <h3 className="text-lg font-bold">
          <Link
            to={`/services?category=${category}`}
            className="group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
          >
            {t(`categories.${category}`)}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{t(`categoryDescriptions.${category}`)}</p>
        <p className="mt-2 text-sm font-medium text-primary">{t('services.count', { count })}</p>
      </div>
    </div>
  )
}
