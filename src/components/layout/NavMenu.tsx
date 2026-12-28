import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation } from 'react-router'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { navLinkClass } from './MobileNav'

/** Desktop dropdown: a button that shows a list of links. Esc or leaving it closes it. */
export default function NavMenu({
  label,
  items,
}: {
  label: string
  items: readonly { to: string; key: string }[]
}) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const current = items.some((i) => pathname === i.to || pathname.startsWith(`${i.to}/`))

  return (
    <div
      className="relative"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex min-h-tap items-center gap-1 rounded-md px-3 hover:bg-surface',
          current && 'font-semibold text-primary',
        )}
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn('size-4 motion-safe:transition-transform', open && 'rotate-180')}
        />
      </button>
      <ul
        id={id}
        hidden={!open}
        className="absolute left-0 top-full z-10 mt-1 w-60 rounded-md border border-border bg-bg p-2 shadow-md"
      >
        {items.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} className={navLinkClass} onClick={() => setOpen(false)}>
              {t(item.key)}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
