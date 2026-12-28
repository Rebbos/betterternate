import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import PageHeader from '@/components/layout/PageHeader'
import ContactForm from '@/components/forms/ContactForm'
import { Alert } from '@/components/ui/Alert'
import { Container } from '@/components/ui/Container'

export default function Contact() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader title={t('pages.contact')} description={t('contact.lead')} />
      <Container className="grid gap-6 py-6 md:py-12 lg:grid-cols-[1fr_20rem] lg:gap-10">
        {/* Before the form on phones, beside it from lg. */}
        <Alert
          tone="warning"
          title={t('contact.beforeTitle')}
          className="lg:col-start-2 lg:row-start-1 lg:self-start"
        >
          {t('contact.notOfficial')}{' '}
          <Link to="/hotlines" className="font-medium underline">
            {t('nav.hotlines')}
          </Link>
        </Alert>
        <section
          aria-labelledby="contact-form"
          className="rounded-lg border border-border bg-bg p-4 shadow-sm sm:p-6 lg:col-start-1 lg:row-start-1"
        >
          <h2 id="contact-form" className="mb-4 text-xl font-bold md:text-2xl">
            {t('contact.formTitle')}
          </h2>
          <ContactForm />
        </section>
      </Container>
    </>
  )
}
