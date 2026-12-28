import { useTranslation } from 'react-i18next'
import { Mail, Phone } from 'lucide-react'
import { telHref } from '@/lib/format'

const button =
  'inline-flex min-h-tap items-center gap-2 rounded-md border border-muted bg-bg px-4 font-semibold hover:border-primary hover:text-primary'

/** Tap-to-call button, with the email as a link beside it. */
export function ContactLinks({
  name,
  phone,
  email,
}: {
  name: string
  phone?: string
  email?: string
}) {
  const { t } = useTranslation()
  if (!phone && !email) return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {phone && (
        <a
          href={telHref(phone)}
          aria-label={t('hotlines.call', { name, number: phone })}
          className={button}
        >
          <Phone aria-hidden className="size-4 shrink-0 text-primary" />
          {phone}
        </a>
      )}
      {email && (
        <a
          href={`mailto:${email}`}
          className="inline-flex min-h-tap min-w-0 items-center gap-2 text-sm text-primary underline"
        >
          <Mail aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0 break-all">{email}</span>
        </a>
      )}
    </div>
  )
}
