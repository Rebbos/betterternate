import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { gotoReady, horizontalOverflow, seriousA11yViolations, trackErrors, ui } from './helpers'

const files = readdirSync('content/services').filter((f) => f.endsWith('.md'))
const TOTAL = files.length
const used = files.map(
  (f) => /^category: *(\S+)/m.exec(readFileSync(`content/services/${f}`, 'utf8'))![1],
)
const listed = Object.keys(
  JSON.parse(readFileSync('src/i18n/locales/en.json', 'utf8')).categories as object,
)
/** A real category nobody has written a guide for (undefined once they all have one). */
const EMPTY = listed.find((c) => !used.includes(c))

const guides = (page: Page) => page.locator('main a[href^="/services/"]')

async function expectShowAllWorks(page: Page) {
  await page.getByRole('button', { name: ui('services.showAll') }).click()
  await expect(page).toHaveURL(/\/services$/)
  await expect.poll(() => guides(page).count()).toBeGreaterThanOrEqual(TOTAL)
}

test('services: a category with no guides says so and offers all services', async ({ page }) => {
  test.skip(!EMPTY, 'every category has a guide')
  await gotoReady(page, `/services?category=${EMPTY}`)
  await expect(page.getByRole('heading', { name: ui(`categories.${EMPTY}`) })).toBeVisible()
  await expect(page.getByText(ui('services.emptyTitle'))).toBeVisible()
  await expect(guides(page)).toHaveCount(0)
  await expect(
    page.getByRole('main').getByRole('link', { name: ui('services.suggest') }),
  ).toHaveAttribute('href', '/contact?category=suggestion')
  expect(await horizontalOverflow(page), 'horizontal scroll').toBe(0)
  expect(await seriousA11yViolations(page)).toEqual([])
  await expectShowAllWorks(page)
})

test('services: an unknown category explains itself and offers all services', async ({ page }) => {
  const errors = trackErrors(page)
  for (const value of ['no-such-category', 'HEALTH', 'constructor', '%3Cimg%20src%3Dx%3E']) {
    await test.step(value, async () => {
      await gotoReady(page, `/services?category=${value}`)
      await expect(page.getByRole('heading', { name: ui('services.unknownTitle') })).toBeVisible()
      await expect(page.getByText(ui('services.unknownText'))).toBeVisible()
      await expect(guides(page)).toHaveCount(0)
      // No raw i18n key such as "categories.no-such-category".
      await expect(page.getByRole('main')).not.toContainText('categories.')
      expect(errors).toEqual([])
    })
  }
  expect(await seriousA11yViolations(page)).toEqual([])
  await expectShowAllWorks(page)
})

test('services: a blank category lists every guide', async ({ page }) => {
  await gotoReady(page, '/services?category=')
  await expect(page.getByRole('heading', { name: ui('services.allTitle') })).toBeVisible()
  expect(await guides(page).count()).toBeGreaterThanOrEqual(TOTAL)
})
