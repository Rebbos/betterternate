import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { LogoMark } from './Logo'

/** Logo and site name. Shared by the header and the phone menu, which must line up exactly. */
export function Brand({ onClick }: { onClick?: () => void }) {
  const { t } = useTranslation()
  return (
    <Link to="/" onClick={onClick} className="mr-auto flex min-h-tap min-w-0 items-center gap-3">
      <LogoMark className="size-10" />
      <span>
        <span className="block font-heading text-lg font-bold leading-tight tracking-tight">
          {t('site.name')}
        </span>
        <span className="block text-xs text-muted max-sm:hidden">{t('site.short')}</span>
      </span>
    </Link>
  )
}

export function LanguageButton() {
  const { t, i18n } = useTranslation()
  const nextLang = i18n.language === 'fil' ? 'en' : 'fil'
  return (
    <Button
      variant="ghost"
      size="sm"
      lang={nextLang}
      aria-label={t('header.switchLanguage')}
      onClick={() => i18n.changeLanguage(nextLang)}
    >
      {t('header.languageShort')}
    </Button>
  )
}
