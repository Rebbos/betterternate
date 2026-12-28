import { Clock, MapPin, UserRound } from 'lucide-react'
import { SampleBadge } from '@/components/ui/SampleBadge'
import type { Office } from '@/lib/schemas'
import { ContactLinks } from './ContactLinks'

const row = 'flex items-start gap-2'
const icon = 'mt-0.5 size-4 shrink-0 text-muted'

export function OfficeCard({ office: o }: { office: Office }) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-bg p-5 text-sm shadow-sm">
      <h3 className="mb-3 text-lg font-bold">{o.name}</h3>
      <div className="mb-4 space-y-2">
        <p className={`${row} font-medium`}>
          <Clock aria-hidden className={icon} />
          {o.hours}
        </p>
        <p className={row}>
          <MapPin aria-hidden className={icon} />
          {o.location}
        </p>
        {o.head && (
          <p className={row}>
            <UserRound aria-hidden className={icon} />
            {o.head}
          </p>
        )}
        <SampleBadge sample={o.sample} />
      </div>
      <div className="mt-auto border-t border-border pt-3">
        <ContactLinks name={o.name} phone={o.phone} email={o.email} />
      </div>
    </div>
  )
}
