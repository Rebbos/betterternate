import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { Search } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { HEADER_NAV } from '@/lib/site'
import { Brand, LanguageButton } from './HeaderParts'
import MobileNav, { navLinkClass } from './MobileNav'
import NavMenu from './NavMenu'

export default function Header({ onSearch }: { onSearch: () => void }) {
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <Container className="flex min-h-16 flex-wrap items-center gap-1">
        <Brand />

        <nav aria-label={t('nav.label')} className="hidden lg:block">
          <ul className="flex gap-1">
            {HEADER_NAV.map((item) => (
              <li key={item.key}>
                {'items' in item ? (
                  <NavMenu label={t(item.key)} items={item.items} />
                ) : (
                  <NavLink to={item.to} className={navLinkClass}>
                    {t(item.key)}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <LanguageButton />
        <Button
          variant="ghost"
          size="sm"
          aria-label={t('header.search')}
          onClick={onSearch}
          className="max-md:hidden"
        >
          <Search aria-hidden className="size-5" />
        </Button>
        <ButtonLink to="/contact" size="sm" className="ml-2 max-lg:hidden">
          {t('nav.contact')}
        </ButtonLink>
        <MobileNav />
      </Container>
    </header>
  )
}
