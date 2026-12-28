import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { ServiceCategory } from '@/lib/categoryIcons'

/** Service category as a ruled row: name and what it covers. The whole row is the link. */
export function CategoryCard({ category }: { category: ServiceCategory }) {
  const { t } = useTranslation()
  return (
    <div className="group relative h-full border-t border-border py-4">
      <h3 className="text-lg font-bold">
        <Link
          to={`/services?category=${category}`}
          className="text-primary group-hover:underline after:absolute after:inset-0"
        >
          {t(`categories.${category}`)}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-muted">{t(`categoryDescriptions.${category}`)}</p>
    </div>
  )
}
