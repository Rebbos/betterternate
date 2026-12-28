import { useTranslation } from 'react-i18next'
import { ExternalLink, MessageCircle } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Band } from '@/components/town/Band'
import { ButtonLink } from '@/components/ui/Button'
import { Container, Section } from '@/components/ui/Container'
import { getChavacanoPhrases } from '@/lib/chavacano'
import { PHRASE_GROUPS } from '@/lib/categories'
import { pick } from '@/lib/format'
import { APICS_TERNATE_URL } from '@/lib/site'

export default function Chavacano() {
  const { t, i18n } = useTranslation()

  return (
    <>
      <PageHeader title={t('pages.chavacano')} description={t('chavacano.lead')} />
      <Container>
        {PHRASE_GROUPS.map((group) => (
          <Section key={group} title={t(`chavacano.groups.${group}`)} className="pb-0 md:pb-0">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {getChavacanoPhrases()
                .filter((p) => p.group === group)
                .map((p) => (
                  <li
                    key={p.cbk}
                    className="flex flex-col rounded-lg border border-border bg-bg p-4 shadow-sm"
                  >
                    <p lang="cbk" className="font-heading text-xl font-bold text-primary">
                      {p.cbk}
                    </p>
                    <p>{pick(i18n.language, p.en, p.fil)}</p>
                    <a
                      href={p.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('chavacano.sourceFor', { phrase: p.cbk })}
                      className="mt-auto flex min-h-tap items-center gap-2 text-sm text-muted underline"
                    >
                      <ExternalLink aria-hidden className="size-4 shrink-0" />
                      {t('chavacano.source')}
                    </a>
                  </li>
                ))}
            </ul>
          </Section>
        ))}
        <p className="max-w-prose py-8 text-sm text-muted">
          {t('chavacano.credit')}{' '}
          <a
            href={APICS_TERNATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {t('chavacano.creditLink')}
          </a>{' '}
          (
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            CC BY 4.0
          </a>
          ). {t('chavacano.spelling')}
        </p>
      </Container>
      <Band>
        <Section title={t('chavacano.helpTitle')}>
          <p className="mb-4 max-w-prose text-muted">{t('chavacano.helpText')}</p>
          <ButtonLink to="/contact?category=suggestion">
            <MessageCircle aria-hidden className="size-5" />
            {t('chavacano.helpButton')}
          </ButtonLink>
        </Section>
      </Band>
    </>
  )
}
