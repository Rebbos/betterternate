import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'

export default function DisclaimerBanner() {
  const { t } = useTranslation()
  return (
    <aside
      aria-label={t('disclaimer.label')}
      className="bt-inverse bg-inverse-bg text-sm text-inverse-text"
    >
      <Container className="py-2">
        <p>
          {t('disclaimer.text')}{' '}
          <Link to="/about#official-channels" className="font-medium underline">
            {t('disclaimer.link')}
          </Link>
        </p>
      </Container>
    </aside>
  )
}
