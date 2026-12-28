import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { usePageMeta } from '@/hooks/usePageMeta'
import { PRODUCTION_URL } from '@/lib/site'

export type Crumb = { to: string; label: string }

/**
 * Full-width page banner: breadcrumbs, <h1>, lead text. Render it outside <Container>.
 * Also sets the page's meta tags.
 */
export default function PageHeader({
  title,
  description,
  crumbs,
  children,
}: {
  title: string
  description?: string
  crumbs?: Crumb[]
  children?: ReactNode
}) {
  const { t } = useTranslation()
  const breadcrumbItems = crumbs
    ? [
        { name: t('breadcrumb.home'), item: `${PRODUCTION_URL}/` },
        ...crumbs.map((crumb) => ({
          name: crumb.label,
          item: `${PRODUCTION_URL}${crumb.to}`,
        })),
        { name: title, item: `${PRODUCTION_URL}${window.location.pathname}` },
      ]
    : undefined
  usePageMeta(title, description, breadcrumbItems)

  return (
    <div className="bt-inverse bg-hero-bg text-hero-text">
      <Container className="py-8 md:py-12">
        {/* Only on pages two levels deep; elsewhere the menu already shows where you are. */}
        {crumbs && (
          <nav aria-label={t('breadcrumb.label')} className="mb-1 text-sm">
            <ol className="flex flex-wrap items-center gap-1 text-hero-muted">
              {[{ to: '/', label: t('breadcrumb.home') }, ...crumbs].map((c) => (
                <li key={c.to} className="flex items-center gap-1">
                  <Link
                    to={c.to}
                    className="inline-flex min-h-tap items-center underline hover:text-hero-text"
                  >
                    {c.label}
                  </Link>
                  <ChevronRight aria-hidden className="size-4" />
                </li>
              ))}
              <li aria-current="page" className="text-hero-text">
                {title}
              </li>
            </ol>
          </nav>
        )}
        <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-prose text-hero-muted md:text-lg">{description}</p>
        )}
        {children}
      </Container>
    </div>
  )
}
