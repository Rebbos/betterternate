import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Phone } from 'lucide-react'
import { Container } from '@/components/ui/Container'

export default function DisclaimerBanner() {
  const { t } = useTranslation()
  return (
    <aside
      aria-label={t('disclaimer.label')}
      className="bt-inverse bg-inverse-bg text-sm text-inverse-text"
    >
      <Container className="flex items-center justify-between gap-6 py-2">
        <p>
          {t('disclaimer.text')}{' '}
          <Link to="/about#official-channels" className="font-medium underline">
            {t('disclaimer.link')}
          </Link>
        </p>
        {/* Phones have Hotlines in the bottom bar. */}
        <Link
          to="/hotlines"
          className="flex shrink-0 items-center gap-2 font-semibold text-inverse-text hover:underline max-md:hidden"
        >
          <Phone aria-hidden className="size-4" />
          {t('disclaimer.hotlines')}
        </Link>
      </Container>
    </aside>
  )
}
