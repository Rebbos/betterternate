import { expect, test, type Page } from '@playwright/test'
import { gotoReady, isDrawerNav, ROUTES, searchInput, stubExternal, ui } from './helpers'

/**
 * Primary controls under 44x44px: buttons, form fields, site navigation and tel: links.
 * Not counted: breadcrumbs, links inside a sentence, and Leaflet's own map markup.
 */
const smallTargets = (page: Page, part: 'footer' | 'rest' = 'rest') =>
  page.evaluate((part) => {
    const controls = document.querySelectorAll<HTMLElement>(
      'button, [role="button"], [role="option"], input, select, textarea, header a, nav a, a[href^="tel:"]',
    )
    const small: string[] = []
    for (const control of controls) {
      if (!control.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
      if (control.closest('[aria-hidden="true"], .leaflet-container')) continue
      if (control.closest('nav ol')) continue // breadcrumb
      if (!!control.closest('footer') !== (part === 'footer')) continue
      // A checkbox or radio is as big as the label that toggles it.
      const box = control.matches('[type="checkbox"], [type="radio"]')
        ? (control.closest('label') ?? control)
        : control
      const { width, height } = box.getBoundingClientRect()
      if (width < 43.5 || height < 43.5)
        small.push(
          `${control.tagName.toLowerCase()} "${control.ariaLabel ?? control.textContent?.trim()}" ` +
            `${Math.round(width)}x${Math.round(height)}`,
        )
    }
    return small
  }, part)

test('primary controls are at least 44x44px on every route', async ({ page }) => {
  test.slow()
  await stubExternal(page)
  for (const path of ROUTES) {
    await test.step(path, async () => {
      await gotoReady(page, path)
      expect(await smallTargets(page)).toEqual([])
    })
  }
})

test('footer navigation links are at least 44x44px', async ({ page }) => {
  await gotoReady(page, '/')
  expect(await smallTargets(page, 'footer')).toEqual([])
})

test('primary controls are at least 44x44px in the menu, search and feedback', async ({ page }) => {
  await stubExternal(page)
  await gotoReady(page, '/services/cedula')
  await page.getByRole('button', { name: ui('feedback.yes'), exact: true }).click()
  await expect(page.getByRole('button', { name: ui('feedback.submit') })).toBeVisible()
  expect(await smallTargets(page), 'feedback').toEqual([])

  if (isDrawerNav(page)) {
    await page.getByRole('button', { name: ui('header.openMenu') }).click()
    await expect(page.getByRole('dialog', { name: ui('header.menu') })).toBeVisible()
    expect(await smallTargets(page), 'menu').toEqual([])
    await page.keyboard.press('Escape')
  } else {
    for (const group of await page.locator('header nav button[aria-expanded]').all()) {
      await group.click()
      expect(await smallTargets(page), 'header dropdown').toEqual([])
    }
  }

  await page.keyboard.press('Control+k')
  await searchInput(page).fill('barangay')
  await expect(page.getByRole('option').first()).toBeVisible()
  expect(await smallTargets(page), 'search').toEqual([])
})

test.describe('menu under a finger', () => {
  test.use({ hasTouch: true, isMobile: true })

  test('menu: opens in place, and the page behind it stays still', async ({ page }) => {
    test.skip(!isDrawerNav(page), 'phone menu exists below lg only')
    await stubExternal(page)
    await gotoReady(page, '/services')
    const cdp = await page.context().newCDPSession(page)
    const swipe = async () => {
      const { width, height } = page.viewportSize()!
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: y === undefined ? [] : [{ x: width / 2, y }],
        })
      await touch('touchStart', height - 100)
      for (let y = 120; y <= 280; y += 20) {
        await touch('touchMove', height - y)
        await page.waitForTimeout(16)
      }
      await touch('touchEnd')
      await page.waitForTimeout(400) // let the glide after the swipe settle
      return page.evaluate(() => scrollY)
    }
    const before = await swipe()
    expect(before, 'the swipe works at all').toBeGreaterThan(0)

    // The burger turns into the close button without moving; so do the logo and language button.
    const header = page.getByRole('banner')
    const opener = header.getByRole('button', { name: ui('header.openMenu') })
    const language = header.getByRole('button', { name: ui('header.switchLanguage') })
    const [burger, lang] = [await opener.boundingBox(), await language.boundingBox()]
    await opener.tap()
    const menu = page.getByRole('dialog', { name: ui('header.menu') })
    const close = menu.getByRole('button', { name: ui('header.closeMenu') })
    expect(await close.boundingBox()).toEqual(burger)
    const menuLanguage = menu.getByRole('button', { name: ui('header.switchLanguage') })
    expect(await menuLanguage.boundingBox()).toEqual(lang)

    expect(await swipe()).toBe(before)
    // A tap on the dimmed page closes it.
    await page.touchscreen.tap(page.viewportSize()!.width / 2, page.viewportSize()!.height - 8)
    await expect(menu).toBeHidden()
    expect(await swipe()).toBeGreaterThan(before)
  })

  test('menu: turning a tablet to the desktop layout unlocks the page', async ({ page }) => {
    test.skip(page.viewportSize()!.width !== 768, 'tablet only')
    await stubExternal(page)
    await gotoReady(page, '/services')
    await page.getByRole('button', { name: ui('header.openMenu') }).tap()
    await page.setViewportSize({ width: 1024, height: 768 })
    await page
      .getByRole('banner')
      .getByRole('link', { name: ui('nav.hotlines') })
      .tap()
    await expect(page).toHaveURL(/\/hotlines$/)
  })
})
