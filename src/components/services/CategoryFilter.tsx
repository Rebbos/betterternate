import { useTranslation } from 'react-i18next'
import { LayoutGrid, type LucideIcon } from 'lucide-react'
import { CATEGORY_ICONS, type ServiceCategory } from '@/lib/categoryIcons'

const button =
  'group inline-flex min-h-tap items-center gap-2 rounded-full border border-muted px-4 text-left text-sm hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-contrast lg:w-full lg:gap-3 lg:rounded-md lg:border-transparent lg:px-3 lg:py-2 lg:text-base'

/** Category toggles with counts: wrapping chips on phones, a sidebar list from lg. */
export function CategoryFilter({
  categories,
  total,
  active,
  onChange,
}: {
  categories: { category: ServiceCategory; count: number }[]
  total: number
  active: string | null
  onChange: (category: ServiceCategory | null) => void
}) {
  const { t } = useTranslation()

  const item = (
    category: ServiceCategory | null,
    label: string,
    count: number,
    Icon: LucideIcon,
  ) => (
    <button
      key={label}
      type="button"
      className={button}
      aria-pressed={active === category}
      onClick={() => onChange(category)}
    >
      <Icon aria-hidden className="size-5 shrink-0 max-lg:hidden" />
      {label}
      {/* Hidden from the button's name; the result count is announced beside the list. */}
      <span
        aria-hidden
        className="text-muted group-aria-pressed:text-primary-contrast lg:ml-auto lg:text-sm"
      >
        {count}
      </span>
    </button>
  )

  return (
    <div>
      <p aria-hidden className="mb-3 px-3 font-heading font-bold max-lg:hidden">
        {t('services.categories')}
      </p>
      <div
        role="group"
        aria-label={t('services.filter')}
        className="flex flex-wrap gap-2 lg:flex-col lg:gap-1"
      >
        {item(null, t('services.all'), total, LayoutGrid)}
        {categories.map((c) =>
          item(c.category, t(`categories.${c.category}`), c.count, CATEGORY_ICONS[c.category]),
        )}
      </div>
    </div>
  )
}
