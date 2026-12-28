import { SampleBadge } from '@/components/ui/SampleBadge'
import type { Office } from '@/lib/schemas'
import { ContactLinks } from './ContactLinks'

export function OfficeCard({ office: o }: { office: Office }) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-bg p-5 text-sm">
      <h3 className="mb-3 text-lg font-bold">{o.name}</h3>
      <div className="mb-4 space-y-1">
        <p className="font-medium">{o.hours}</p>
        <p>{o.location}</p>
        {o.head && <p>{o.head}</p>}
        <SampleBadge sample={o.sample} />
      </div>
      <div className="mt-auto border-t border-border pt-3">
        <ContactLinks name={o.name} phone={o.phone} email={o.email} />
      </div>
    </div>
  )
}
