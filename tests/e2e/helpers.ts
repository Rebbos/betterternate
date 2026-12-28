import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** The production build (`vite preview`); see playwright.config.ts. */
export const PREVIEW_URL = `http://localhost:${process.env.E2E_PREVIEW_PORT ?? '4173'}`

const locales = {
  en: JSON.parse(readFileSync('src/i18n/locales/en.json', 'utf8')),
  fil: JSON.parse(readFileSync('src/i18n/locales/fil.json', 'utf8')),
}

/** UI text by i18n key, so tests follow copy changes: ui('header.openMenu', 'fil'). */
export function ui(key: string, lang: keyof typeof locales = 'en'): string {
  const value = key.split('.').reduce((node, part) => node?.[part], locales[lang])
  if (typeof value !== 'string') throw new Error(`No ${lang} UI string for "${key}"`)
  return value
}

/** Every page in the site (one detail page per type). */
export const ROUTES = [
  '/',
  '/services',
  '/services/barangay-clearance',
  '/hotlines',
  '/government',
  '/barangays',
  '/barangays/poblacion-i',
  '/transparency',
  '/tourism',
  '/chavacano',
  '/news',
  '/news/2026-11-01-sample-town-event',
  '/about',
  '/contact',
  '/no-such-page',
]

// Layout breakpoints (keep in sync with Tailwind classes in components/layout).
export const isDrawerNav = (page: Page) => page.viewportSize()!.width < 1024 // lg
export const hasBottomBar = (page: Page) => page.viewportSize()!.width < 768 // md

export async function gotoReady(page: Page, path: string) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // React attaches window listeners (Ctrl+K) just after the first paint; let that finish.
  await page.evaluate(() => new Promise((done) => requestIdleCallback(done, { timeout: 2000 })))
}

/** axe scan for WCAG 2.1 A/AA; returns only serious + critical violations, summarised. */
export async function seriousA11yViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    // Third-party iframe (Turnstile) is outside our control.
    .exclude('iframe[src*="challenges.cloudflare.com"]')
    .analyze()
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target).join(', ')}`)
}

/**
 * Stub Turnstile so form tests never hit Cloudflare: render() issues a token at once.
 * With `slow`, the first token waits for `window.__pass()`.
 */
export async function stubTurnstile(page: Page, mode: 'pass' | 'slow' | 'unavailable' = 'pass') {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    mode === 'unavailable'
      ? route.abort()
      : route.fulfill({
          contentType: 'text/javascript',
          body: `
            window.__resets = 0; let n = 0, cb;
            window.turnstile = {
              render(el, o) {
                el.style.minWidth = o.size === 'compact' ? '150px' : '300px'; // as the real box
                cb = o.callback;
                window.__pass = () => cb('token-' + ++n);
                if (${mode !== 'slow'}) setTimeout(window.__pass);
                return 'w1'
              },
              reset() { window.__resets++; setTimeout(() => cb('token-' + ++n)) },
              remove() {},
            };`,
        }),
  )
}

/** Stub every other site (map tiles, Turnstile...), so results don't depend on the network. */
export async function stubExternal(page: Page) {
  await page.route(
    (url) => url.protocol.startsWith('http') && url.hostname !== 'localhost',
    (route) => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: EMPTY_SVG }),
  )
  await stubTurnstile(page) // registered last, so it wins for challenges.cloudflare.com
}
const EMPTY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'

/** Collects uncaught exceptions and console errors from now on. */
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`uncaught: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  return errors
}

export const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** The dialog that search opens, and its input. */
export const searchInput = (page: Page) =>
  page.getByRole('dialog').getByRole('combobox', { name: ui('search.label') })
