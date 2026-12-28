import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/layout/PageHeader'
import { Band } from '@/components/town/Band'
import { OfficeCard } from '@/components/town/OfficeCard'
import { OfficialCard } from '@/components/town/OfficialCard'
import { SectionLinks } from '@/components/town/SectionLinks'
import { sectionTarget, TARGET_CLASS } from '@/components/town/sectionTarget'
import { SampleScope } from '@/components/ui/SampleBadge'
import { Container, Section } from '@/components/ui/Container'
import { getOffices, getOfficials } from '@/lib/content'
import { useStructuredData } from '@/hooks/useStructuredData'
import { PRODUCTION_URL } from '@/lib/site'

// "Municipal Mayor" and "Municipal Vice Mayor"; everyone else sits in the Sangguniang Bayan.
const isExecutive = (position: string) => /\bMayor$/.test(position)

export default function Government() {
  const { t } = useTranslation()
  const officials = getOfficials()
  const executives = officials.filter((o) => isExecutive(o.position))
  const council = officials.filter((o) => !isExecutive(o.position))

  useStructuredData('government', {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    name: 'Municipality of Ternate',
    url: `${PRODUCTION_URL}/government`,
    description: 'Municipal government entity in Ternate, Cavite.',
    disambiguatingDescription:
      'Unofficial community portal; this record is not the official website of the Municipality of Ternate.',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Ternate',
      addressRegion: 'Cavite',
      addressCountry: 'PH',
    },
  })

  return (
    <>
      <PageHeader title={t('pages.government')} description={t('government.lead')}>
        <SectionLinks
          banner
          links={[
            { id: 'executive', label: t('government.executive') },
            { id: 'council', label: t('government.council') },
            { id: 'offices', label: t('government.offices') },
          ]}
        />
      </PageHeader>
      <SampleScope items={[...officials, ...getOffices()]}>
        <Container>
          <Section
            {...sectionTarget('executive')}
            className={TARGET_CLASS}
            title={t('government.executive')}
          >
            <ul className="grid gap-4 md:grid-cols-2">
              {executives.map((o) => (
                <li key={o.position}>
                  <OfficialCard official={o} lead />
                </li>
              ))}
            </ul>
          </Section>
        </Container>

        <Band>
          <Section
            {...sectionTarget('council')}
            className={TARGET_CLASS}
            title={t('government.council')}
          >
            <p className="-mt-2 mb-6 max-w-prose text-muted">{t('government.councilLead')}</p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {council.map((o) => (
                <li key={`${o.name}-${o.position}`}>
                  <OfficialCard official={o} />
                </li>
              ))}
            </ul>
          </Section>
        </Band>

        <Container>
          <Section
            {...sectionTarget('offices')}
            className={TARGET_CLASS}
            title={t('government.offices')}
          >
            <p className="-mt-2 mb-6 max-w-prose text-muted">{t('government.officesLead')}</p>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {getOffices().map((o) => (
                // Search results link to /government#<slug>.
                <li key={o.slug} {...sectionTarget(o.slug)} className={TARGET_CLASS}>
                  <OfficeCard office={o} />
                </li>
              ))}
            </ul>
          </Section>
        </Container>
      </SampleScope>
    </>
  )
}
