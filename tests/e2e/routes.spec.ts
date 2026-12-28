import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import {
  gotoReady,
  horizontalOverflow,
  PREVIEW_URL,
  ROUTES,
  stubExternal,
  trackErrors,
  ui,
} from './helpers'

const DEV_ONLY = '/dev/ui'

const slugs = (dir: string) =>
  readdirSync(`content/${dir}`)
    .filter((f) => f.endsWith('.md'))
    .map((f) => `/${dir}/${f.slice(0, -'.md'.length)}`)
const barangays = (
  JSON.parse(readFileSync('content/data/barangays.json', 'utf8')) as { slug: string }[]
).map((b) => `/barangays/${b.slug}`)
const DETAIL_PAGES = [...slugs('services'), ...barangays, ...slugs('news')]

const BAD_PATHS = [
  '/no-such-page',
  '/no/such/page',
  '/services/no-such-service',
  '/services/BARANGAY-CLEARANCE',
  '/services/constructor',
  '/services/barangay-clearance/extra',
  '/barangays/no-such-barangay',
  '/barangays/__proto__',
  '/barangays/%3Cscript%3E',
  '/news/no-such-post',
  '/news/2026-11-01',
]

/** What every page owes its reader, whatever it looks like. */
async function expectSoundPage(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/\S/)
  await expect(page).toHaveTitle(/\S.*Better Ternate|^Better Ternate$/)
  await expect(page.getByRole('main')).toHaveCount(1)
  // The "not the official website" notice, with a way to the official channels.
  await expect(page.getByText(ui('disclaimer.text')).first()).toBeVisible()
  await expect(page.getByRole('link', { name: ui('disclaimer.link') }).first()).toBeVisible()
}

async function expectNotFound(page: Page) {
  await expect(page.getByRole('heading', { level: 1, name: ui('notFound.title') })).toBeVisible()
  await expect(page).toHaveTitle(new RegExp(ui('notFound.title')))
  await expectSoundPage(page)
}

test('ROUTES covers every path in src/router.ts', () => {
  const paths = [...readFileSync('src/router.ts', 'utf8').matchAll(/path: '([^']+)'/g)]
    .map((m) => m[1])
    .filter((p) => p !== '*' && `/${p}` !== DEV_ONLY)
  expect(paths.length).toBeGreaterThan(5)
  for (const path of paths) {
    const pattern = new RegExp(`^/${path.replace(/:\w+/g, '[^/]+')}$`)
    expect(
      ROUTES.some((r) => pattern.test(r)),
      `add an example of /${path} to ROUTES in helpers.ts`,
    ).toBe(true)
  }
})

for (const path of [...ROUTES, DEV_ONLY]) {
  test(`${path}: one h1, title, unofficial notice, no errors`, async ({ page }) => {
    await stubExternal(page)
    const errors = trackErrors(page)
    await gotoReady(page, path)
    await expectSoundPage(page)
    // Scroll through, so lazy parts (the map) load and get their chance to fail.
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
    await page.waitForLoadState('networkidle')
    expect(errors).toEqual([])
  })
}

test('production build: every route loads without errors', async ({ page }) => {
  await stubExternal(page)
  const errors = trackErrors(page)
  for (const path of ROUTES) {
    await test.step(path, async () => {
      await gotoReady(page, PREVIEW_URL + path)
      await expectSoundPage(page)
      expect(errors).toEqual([])
    })
  }
  // The component gallery must not ship.
  await gotoReady(page, PREVIEW_URL + DEV_ONLY)
  await expectNotFound(page)
})

test('every service, barangay and news page renders and fits the screen', async ({ page }) => {
  test.slow()
  await stubExternal(page)
  const errors = trackErrors(page)
  for (const path of DETAIL_PAGES) {
    await test.step(path, async () => {
      await gotoReady(page, path)
      await expectSoundPage(page)
      await expect(page).not.toHaveTitle(new RegExp(ui('notFound.title')))
      expect(await horizontalOverflow(page), 'horizontal scroll').toBe(0)
      expect(errors).toEqual([])
    })
  }
})

test('unknown paths and bad slugs show the 404 page', async ({ page }) => {
  test.slow()
  const errors = trackErrors(page)
  for (const path of BAD_PATHS) {
    await test.step(path, async () => {
      await gotoReady(page, path)
      await expectNotFound(page)
      expect(await horizontalOverflow(page), 'horizontal scroll').toBe(0)
      expect(errors).toEqual([])
    })
  }
  await page
    .getByRole('main')
    .getByRole('link', { name: ui('notFound.home') })
    .click()
  await expect(page).toHaveURL(/:\d+\/$/)
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(ui('notFound.title'))
})

test('Filipino text fits the screen on every route', async ({ page }) => {
  test.slow()
  await stubExternal(page)
  await page.addInitScript(() => localStorage.setItem('bt-lang', 'fil'))
  for (const path of ROUTES) {
    await test.step(path, async () => {
      await gotoReady(page, path)
      await expect(page.locator('html')).toHaveAttribute('lang', 'fil')
      await expect(page.getByText(ui('disclaimer.text', 'fil')).first()).toBeVisible()
      expect(await horizontalOverflow(page), 'horizontal scroll').toBe(0)
    })
  }
})
