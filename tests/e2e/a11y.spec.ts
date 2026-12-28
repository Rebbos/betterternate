import { expect, test } from '@playwright/test'
import {
  gotoReady,
  horizontalOverflow,
  isDrawerNav,
  ROUTES,
  searchInput,
  seriousA11yViolations,
  stubExternal,
  ui,
} from './helpers'

// pages.spec.ts scans every page at the project viewports (360, 390, 768, 1440).
test('every route passes axe and fits at 1280px', async ({ page }) => {
  test.skip(page.viewportSize()!.width !== 1440, 'sets its own width, so once is enough')
  test.slow()
  await page.setViewportSize({ width: 1280, height: 800 })
  await stubExternal(page)
  for (const path of ROUTES) {
    await test.step(path, async () => {
      await gotoReady(page, path)
      expect(await horizontalOverflow(page), 'horizontal scroll').toBe(0)
      expect(await seriousA11yViolations(page)).toEqual([])
    })
  }
})

test('menu, search, form errors and feedback pass axe when open', async ({ page }) => {
  test.slow()
  await stubExternal(page)
  await page.emulateMedia({ reducedMotion: 'reduce' }) // don't scan halfway through a slide-in
  await gotoReady(page, '/')
  if (isDrawerNav(page)) {
    await page.getByRole('button', { name: ui('header.openMenu') }).click()
    await expect(page.getByRole('dialog', { name: ui('header.menu') })).toBeVisible()
    expect(await seriousA11yViolations(page), 'menu').toEqual([])
    await page.keyboard.press('Escape')
  } else {
    for (const group of await page.locator('header nav button[aria-expanded]').all()) {
      await group.click()
      expect(await seriousA11yViolations(page), 'header dropdown').toEqual([])
    }
  }

  await page.keyboard.press('Control+k')
  await searchInput(page).fill('barangay')
  await expect(page.getByRole('option').first()).toBeVisible()
  expect(await seriousA11yViolations(page), 'search').toEqual([])

  await gotoReady(page, '/contact')
  await page.getByRole('button', { name: ui('contact.submit') }).click()
  await expect(page.getByText(ui('contact.errors.message'))).toBeVisible()
  expect(await seriousA11yViolations(page), 'form errors').toEqual([])

  await page.route('**/api/contact', (route) => route.fulfill({ status: 500, json: {} }))
  await page.getByRole('textbox', { name: ui('contact.email') }).fill('johndoe@example.com')
  await page.getByRole('textbox', { name: ui('contact.message') }).fill('A long enough message.')
  await page.getByRole('button', { name: ui('contact.submit') }).click()
  await expect(page.getByText(ui('forms.errorTitle'))).toBeVisible()
  expect(await seriousA11yViolations(page), 'failed submit').toEqual([])

  await gotoReady(page, '/services/cedula')
  await page.getByRole('button', { name: ui('feedback.no'), exact: true }).click()
  await expect(page.getByRole('button', { name: ui('feedback.submit') })).toBeEnabled()
  expect(await seriousA11yViolations(page), 'feedback').toEqual([])
})

test('the site stays light when the system prefers dark', async ({ page }) => {
  const colors = () =>
    page.evaluate(() => {
      const { backgroundColor, color } = getComputedStyle(document.body)
      return { backgroundColor, color }
    })
  await page.emulateMedia({ colorScheme: 'light' })
  await gotoReady(page, '/')
  const light = await colors()
  await page.emulateMedia({ colorScheme: 'dark' })
  await gotoReady(page, '/')
  expect(await colors()).toEqual(light)
})
