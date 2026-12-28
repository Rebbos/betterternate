import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'

/** Full-width tinted band, alternating with plain sections. */
export function Band({ children }: { children: ReactNode }) {
  return (
    <div className="border-y border-border bg-surface">
      <Container>{children}</Container>
    </div>
  )
}
