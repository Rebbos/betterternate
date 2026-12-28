import { useEffect, useRef, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { Menu, X } from 'lucide-react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { HEADER_NAV } from '@/lib/site'
import { Brand, LanguageButton } from './HeaderParts'

export const navLinkClass =
  'flex min-h-tap items-center rounded-md px-3 text-text hover:bg-surface aria-[current=page]:font-semibold aria-[current=page]:text-primary'

const menuLinkClass =
  'flex min-h-12 items-center hover:text-primary aria-[current=page]:font-bold aria-[current=page]:text-primary'

/**
 * The menu below `lg`. It opens exactly over the header, so the logo and language button seem to
 * stay put, the burger becomes the close button, and the links unroll underneath.
 *
 * Native modal <dialog>: the browser makes the page behind it inert (focus stays inside),
 * closes on Esc, and returns focus to the menu button.
 */
export default function MobileNav() {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const close = () => dialog.current?.close()

  /** Line the menu up with the header, which sits lower while the top notice is on screen. */
  const align = () => {
    const top = dialog.current?.closest('header')?.getBoundingClientRect().top ?? 0
    dialog.current?.style.setProperty('--menu-top', `${Math.max(0, top)}px`)
  }

  const open = () => {
    align()
    dialog.current?.showModal()
    closeButton.current?.focus()
  }

  // Turning a tablet sideways can switch to the desktop header, which hides the open menu.
  // Close it then, or the page would stay locked behind a menu nobody can see.
  useEffect(() => {
    const onResize = () => {
      if (!dialog.current?.open) return
      if (dialog.current.offsetWidth === 0) dialog.current.close()
      else align()
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Modal <dialog> lets Tab escape to browser UI after the last item; wrap it instead.
  const trapTab = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab') return
    const items = e.currentTarget.querySelectorAll<HTMLElement>('a[href], button')
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="lg:hidden">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('header.openMenu')}
        aria-haspopup="dialog"
        onClick={open}
      >
        <Menu aria-hidden className="size-6" />
      </Button>

      <dialog
        ref={dialog}
        id="site-menu"
        aria-labelledby="mobile-nav-title"
        // A tap on the dimmed page below the menu closes it.
        onClick={(e) => e.target === dialog.current && close()}
        onKeyDown={trapTab}
        className="fixed inset-x-0 top-(--menu-top) m-0 max-h-[calc(100dvh-var(--menu-top))] w-full max-w-none overflow-y-auto overscroll-contain bg-bg p-0 text-text shadow-md backdrop:bg-text/60 motion-safe:open:animate-unroll"
      >
        <h2 id="mobile-nav-title" className="sr-only">
          {t('header.menu')}
        </h2>
        <div className="sticky top-0 z-10 border-b border-border bg-bg">
          <Container className="flex min-h-16 flex-wrap items-center gap-1">
            <Brand onClick={close} />
            {/* From `md` the header has a search button here; keep its space so nothing jumps. */}
            <div className="md:mr-12">
              <LanguageButton />
            </div>
            <Button
              ref={closeButton}
              variant="ghost"
              size="sm"
              aria-label={t('header.closeMenu')}
              onClick={close}
            >
              <X aria-hidden className="size-6" />
            </Button>
          </Container>
        </div>

        <nav aria-label={t('nav.label')}>
          <Container className="pb-5">
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(9rem,34%)),1fr))] gap-x-4">
              {HEADER_NAV.map((item) =>
                'items' in item ? (
                  <li key={item.key} className="pt-4">
                    <h3 id={`menu-${item.key}`} className="text-sm font-medium text-muted">
                      {t(item.key)}
                    </h3>
                    <ul aria-labelledby={`menu-${item.key}`} className="mt-1">
                      {item.items.map((sub) => (
                        <li key={sub.to}>
                          <NavLink to={sub.to} className={menuLinkClass} onClick={close}>
                            {t(sub.key)}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.to} className="border-b border-border">
                    <NavLink
                      to={item.to}
                      className={`${menuLinkClass} min-h-16 font-heading text-xl font-bold`}
                      onClick={close}
                    >
                      {t(item.key)}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
            <ButtonLink to="/contact" className="mt-4 w-full" onClick={close}>
              {t('nav.contact')}
            </ButtonLink>
          </Container>
        </nav>
      </dialog>
    </div>
  )
}
