import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

export type SectionLink = { id: string; label: string }

/**
 * "On this page" links. Targets need `id`, `tabIndex={-1}` and a scroll margin for the sticky
 * header (see SECTION_TARGET). `banner` renders chips for use inside <PageHeader>.
 */
export function SectionLinks({ links, banner }: { links: SectionLink[]; banner?: boolean }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('about.onThisPage')} className={banner ? 'mt-5' : undefined}>
      {!banner && (
        <p aria-hidden className="mb-1 font-heading font-bold tracking-tight">
          {t('about.onThisPage')}
        </p>
      )}
      <ul className={banner ? 'flex flex-wrap gap-2' : undefined}>
        {links.map((l) => (
          <li key={l.id}>
            <Link
              to={{ hash: l.id }}
              // The router scrolls; move focus too so keyboard and screen reader users follow.
              onClick={() => document.getElementById(l.id)?.focus({ preventScroll: true })}
              className={cn(
                'inline-flex min-h-tap items-center text-sm',
                banner
                  ? 'rounded-full border border-hero-text/30 px-4 hover:border-hero-text'
                  : 'text-primary underline',
              )}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
