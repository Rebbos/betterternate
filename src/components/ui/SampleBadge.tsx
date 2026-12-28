import { createContext, use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from './Alert'
import { Badge } from './Badge'
import { Container } from './Container'

/** True inside a SampleScope that already says everything in it is a sample. */
const Announced = createContext(false)

/** Marks a placeholder record. Renders nothing unless `sample` is true. */
export function SampleBadge({ sample }: { sample?: boolean }) {
  const { t } = useTranslation()
  const announced = use(Announced)
  if (!sample || announced) return null
  return (
    <Badge tone="warning" title={t('sample.hint')}>
      {t('sample.badge')}
    </Badge>
  )
}

/**
 * While every item is a placeholder, says so once instead of on each card. As soon as one real
 * record is added, the notice goes away and the badges come back on the ones that are samples.
 */
export function SampleScope({
  items,
  note,
  compact,
  children,
}: {
  items: readonly { sample?: boolean }[]
  /** Replaces the default wording. */
  note?: string
  /** A line of text for use inside a section, instead of the page-wide box. */
  compact?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  const all = items.length > 0 && items.every((i) => i.sample)
  const text = note ?? t('sample.all')
  return (
    <Announced value={all}>
      {all &&
        (compact ? (
          <p className="mb-3 text-sm font-medium text-warning">{text}</p>
        ) : (
          <Container className="pt-4">
            <Alert tone="warning">{text}</Alert>
          </Container>
        ))}
      {children}
    </Announced>
  )
}
