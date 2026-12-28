import { expect, test, type Locator, type Page } from '@playwright/test'
import { gotoReady, isDrawerNav, searchInput, ui } from './helpers'

/** Presses Tab until `target` has focus: proves a keyboard user can get there. */
async function tabTo(page: Page, target: Locator, key = 'Tab') {
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press(key)
    if (await target.evaluate((el) => el === document.activeElement)) return
  }
  throw new Error(`Not reachable with ${key}: ${target}`)
}

/** Focus may leave for the browser's own UI (activeElement = body), never for the page behind. */
const focusIsBehindDialog = (page: Page) =>
  page.evaluate(
    () => document.activeElement !== document.body && !document.activeElement?.closest('dialog'),
  )

test('skip link: next Tab lands inside the main content', async ({ page }) => {
  await gotoReady(page, '/services')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: ui('skipLink') })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => !!document.activeElement?.closest('main'))).toBe(true)
})

test('site menu: a page can be reached with the keyboard alone', async ({ page }) => {
  await gotoReady(page, '/')
  let scope: Locator = page.getByRole('banner')
  if (isDrawerNav(page)) {
    await tabTo(page, page.getByRole('button', { name: ui('header.openMenu') }))
    await page.keyboard.press('Enter')
    scope = page.getByRole('dialog', { name: ui('header.menu') })
    await expect(scope).toBeVisible()
  }
  await tabTo(page, scope.getByRole('link', { name: ui('nav.hotlines'), exact: true }))
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/hotlines$/)
  await expect(page.getByRole('heading', { level: 1, name: ui('pages.hotlines') })).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('menu: Shift+Tab stays inside; the close button returns focus', async ({ page }) => {
  test.skip(!isDrawerNav(page), 'drawer exists below lg only')
  await gotoReady(page, '/')
  const opener = page.getByRole('button', { name: ui('header.openMenu') })
  await opener.focus()
  await page.keyboard.press('Space')
  const menu = page.getByRole('dialog', { name: ui('header.menu') })
  await expect(menu).toBeVisible()
  const close = menu.getByRole('button', { name: ui('header.closeMenu') })
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Shift+Tab')
    expect(await focusIsBehindDialog(page)).toBe(false)
  }
  await tabTo(page, close)
  await page.keyboard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(opener).toBeFocused()
})

test('header dropdowns: open, step into, and Escape closes with focus back', async ({ page }) => {
  test.skip(isDrawerNav(page), 'the header shows its links from lg up')
  await gotoReady(page, '/')
  const groups = page.getByRole('banner').locator('nav button[aria-expanded]')
  for (let i = 0; i < (await groups.count()); i++) {
    const group = groups.nth(i)
    const list = page.locator(`[id="${await group.getAttribute('aria-controls')}"]`)
    await expect(list).toBeHidden()
    await group.focus()
    await page.keyboard.press('Enter')
    await expect(group).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Tab')
    await expect(list.getByRole('link').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
    await expect(group).toBeFocused()
    // Tabbing past an open list closes it, so it never covers what has focus.
    await page.keyboard.press('Space')
    await expect(list).toBeVisible()
    for (let n = await list.getByRole('link').count(); n >= 0; n--) await page.keyboard.press('Tab')
    await expect(list).toBeHidden()
  }
})

test('search: opened by keyboard, Escape closes it and returns focus', async ({ page }) => {
  await gotoReady(page, '/hotlines')
  // Header button on wide screens, bottom bar on phones: whichever is shown.
  const opener = page.getByRole('button', { name: ui('header.search') }).first()
  await tabTo(page, opener)
  await page.keyboard.press('Enter')
  await expect(searchInput(page)).toBeFocused()

  await page.keyboard.type('cedula')
  await expect(page.getByRole('option').first()).toBeVisible()
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(await focusIsBehindDialog(page)).toBe(false)
  }

  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()

  // Reopens clean, and Enter opens the active result.
  await page.keyboard.press('Enter')
  await expect(searchInput(page)).toHaveValue('')
  await page.keyboard.type('cedula')
  await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/services\/cedula$/)
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('search: reopening right after closing works', async ({ page }) => {
  await gotoReady(page, '/hotlines')
  await page
    .getByRole('button', { name: ui('header.search') })
    .first()
    .click()
  await expect(searchInput(page)).toBeFocused()
  // Same task, so this lands before the dialog's own `close` event, as on a slow phone.
  await page.evaluate(async () => {
    document
      .querySelector('dialog input')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await Promise.resolve()
    ;(document.activeElement as HTMLElement).click()
  })
  await expect(searchInput(page)).toBeVisible()
})

test('search: the Ctrl+K shortcut returns focus to where it was', async ({ page }) => {
  await gotoReady(page, '/services')
  const link = page.getByRole('main').getByRole('link').first()
  await link.focus()
  await page.keyboard.press('Control+k')
  await expect(searchInput(page)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(link).toBeFocused()
})

test('search: no results is announced, and Enter then does nothing', async ({ page }) => {
  await gotoReady(page, '/services')
  await page.keyboard.press('Control+k')
  await searchInput(page).fill('zzzzqqqq')
  await expect(page.getByRole('dialog').getByRole('status')).toContainText('0')
  await expect(page.getByRole('option')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/services$/)
  await expect(searchInput(page)).toBeFocused()
})

test('following a link moves focus to the new page heading', async ({ page }) => {
  await gotoReady(page, '/services')
  await page.getByRole('main').getByRole('link', { name: 'Get a barangay clearance' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Get a barangay clearance')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: 'Services' })).toBeFocused()
})
