import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { GOV_LINKS, REPO_URL } from '@/lib/site'
import { LogoMark, WaveEdge } from './Logo'

const link =
  'inline-flex min-h-tap min-w-tap items-center wrap-anywhere text-inverse-text hover:underline'

const LOCAL = [
  'services',
  'hotlines',
  'government',
  'barangays',
  'tourism',
  'chavacano',
  'transparency',
] as const
const SITE = ['news', 'about', 'contact'] as const

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="bt-inverse mt-8 text-sm">
      <WaveEdge />
      <div className="bg-inverse-bg text-inverse-text">
        {/* Extra bottom padding on mobile keeps content clear of the fixed BottomBar. */}
        <Container className="py-10 max-md:pb-28">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-[2fr_1fr_1fr_1fr]">
            <div className="max-w-sm space-y-2 max-lg:col-span-2">
              <p className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight">
                <LogoMark className="size-8" />
                {t('site.name')}
              </p>
              <p className="text-inverse-muted">{t('site.tagline')}</p>
            </div>

            <nav aria-labelledby="footer-local">
              <h2 id="footer-local" className="mb-1 font-bold">
                {t('footer.localHeading')}
              </h2>
              <ul>
                {LOCAL.map((k) => (
                  <li key={k}>
                    <Link to={`/${k}`} className={link}>
                      {t(`nav.${k}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-site">
              <h2 id="footer-site" className="mb-1 font-bold">
                {t('footer.siteHeading')}
              </h2>
              <ul>
                {SITE.map((k) => (
                  <li key={k}>
                    <Link to={`/${k}`} className={link}>
                      {t(`nav.${k}`)}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/contact?category=correction" className={link}>
                    {t('home.reportAction')}
                  </Link>
                </li>
                <li>
                  <a href={REPO_URL} className={link} target="_blank" rel="noopener noreferrer">
                    {t('footer.source')}
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-gov" className="max-lg:col-span-2">
              <h2 id="footer-gov" className="mb-1 font-bold">
                {t('footer.govHeading')}
              </h2>
              <ul className="flex flex-wrap gap-x-6 lg:block">
                {GOV_LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className={link} target="_blank" rel="noopener noreferrer">
                      {'key' in l ? t(l.key) : l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="mt-8 border-t border-inverse-muted/30 pt-4 text-inverse-muted">
            {t('footer.dataText')} {t('footer.licenseText')}
          </p>
        </Container>
      </div>
    </footer>
  )
}
