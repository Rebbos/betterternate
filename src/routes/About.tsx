import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ExternalLink, Phone } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { SectionLinks } from '@/components/town/SectionLinks'
import { sectionTarget, TARGET_CLASS } from '@/components/town/sectionTarget'
import { Alert } from '@/components/ui/Alert'
import { Container, Section } from '@/components/ui/Container'
import { REPO_URL, REPORT_URL } from '@/lib/site'

const link = 'inline-flex min-h-tap items-center gap-2 text-primary underline'
const ext = { target: '_blank', rel: 'noopener noreferrer', className: link }

const SECTIONS = [
  { id: 'purpose', title: 'about.purposeTitle' },
  { id: 'official-channels', title: 'about.officialTitle' },
  { id: 'sources', title: 'about.sourcesTitle' },
  { id: 'contribute', title: 'about.contributeTitle' },
  { id: 'privacy', title: 'about.privacyTitle' },
] as const

export default function About() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader title={t('pages.about')} description={t('about.lead')} />
      <Container className="grid gap-x-12 py-8 md:py-12 lg:grid-cols-[1fr_3fr]">
        <div className="rounded-lg border border-border bg-surface p-5 lg:sticky lg:top-24 lg:self-start">
          <SectionLinks links={SECTIONS.map((s) => ({ id: s.id, label: t(s.title) }))} />
        </div>
        <div className="max-w-prose divide-y divide-border leading-relaxed lg:-mt-12">
          <Section
            {...sectionTarget('purpose')}
            className={TARGET_CLASS}
            title={t('about.purposeTitle')}
          >
            <p>{t('about.purpose')}</p>
          </Section>

          <Section
            {...sectionTarget('official-channels')}
            className={TARGET_CLASS}
            title={t('about.officialTitle')}
          >
            <Alert tone="warning">{t('disclaimer.text')}</Alert>
            <p className="mt-4">{t('about.official')}</p>
            <ul className="mt-2 list-disc pl-6">
              <li className="py-2">{t('about.officialHall')}</li>
              <li>
                <Link to="/hotlines" className={link}>
                  <Phone aria-hidden className="size-4 shrink-0" />
                  {t('about.officialHotlines')}
                </Link>
              </li>
              <li>
                <a href="https://www.gov.ph" {...ext}>
                  <ExternalLink aria-hidden className="size-4 shrink-0" />
                  {t('about.officialGovPh')}
                </a>
              </li>
            </ul>
            <p className="mt-3 text-sm text-muted">{t('about.officialPending')}</p>
          </Section>

          <Section
            {...sectionTarget('sources')}
            className={TARGET_CLASS}
            title={t('about.sourcesTitle')}
          >
            <p>{t('about.sources')}</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>{t('about.sourcePsgc')}</li>
              <li>{t('about.sourceVolunteers')}</li>
              <li>{t('about.sourceOsm')}</li>
            </ul>
          </Section>

          <Section
            {...sectionTarget('contribute')}
            className={TARGET_CLASS}
            title={t('about.contributeTitle')}
          >
            <p>{t('about.contribute')}</p>
            <ul className="mt-2 list-disc pl-6">
              <li>
                <a href={REPORT_URL} {...ext}>
                  <ExternalLink aria-hidden className="size-4 shrink-0" />
                  {t('footer.report')}
                </a>
              </li>
              <li>
                <a href={REPO_URL} {...ext}>
                  <ExternalLink aria-hidden className="size-4 shrink-0" />
                  {t('footer.source')}
                </a>
              </li>
            </ul>
          </Section>

          <Section
            {...sectionTarget('privacy')}
            className={TARGET_CLASS}
            title={t('about.privacyTitle')}
          >
            <div className="space-y-3">
              <p>{t('about.privacyIntro')}</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>{t('about.privacyStorage')}</li>
                <li>{t('about.privacyForms')}</li>
                <li>{t('about.privacyThirdParty')}</li>
                <li>{t('about.privacyRights')}</li>
              </ul>
            </div>
          </Section>
        </div>
      </Container>
    </>
  )
}
