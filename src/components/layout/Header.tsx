import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { Moon, Search, Sun } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { useTheme } from '@/hooks/useTheme'
import { HEADER_NAV } from '@/lib/site'
import { LogoMark } from './Logo'
import MobileNav, { navLinkClass } from './MobileNav'
import NavMenu from './NavMenu'

export default function Header({ onSearch }: { onSearch: () => void }) {
  const { t, i18n } = useTranslation()
  const { theme, toggle } = useTheme()
  const nextLang = i18n.language === 'fil' ? 'en' : 'fil'

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <Container className="flex min-h-16 items-center gap-1">
        <Link to="/" className="mr-auto flex min-h-tap items-center gap-3">
          <LogoMark className="size-10" />
          <span>
            <span className="block font-heading text-lg font-bold leading-tight tracking-tight">
              {t('site.name')}
            </span>
            <span className="block text-xs text-muted max-sm:hidden">{t('site.short')}</span>
          </span>
        </Link>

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

        <Button
          variant="ghost"
          size="sm"
          lang={nextLang}
          aria-label={t('header.switchLanguage')}
          onClick={() => i18n.changeLanguage(nextLang)}
        >
          {t('header.languageShort')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label={t(theme === 'dark' ? 'header.themeToLight' : 'header.themeToDark')}
          onClick={toggle}
        >
          {theme === 'dark' ? (
            <Sun aria-hidden className="size-5" />
          ) : (
            <Moon aria-hidden className="size-5" />
          )}
        </Button>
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
