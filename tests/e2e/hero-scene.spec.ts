import { expect, test, type Page } from '@playwright/test'
import { gotoReady, ui } from './helpers'

const boatX = (page: Page) =>
  page.locator('.bt-scene [class*="animate-drift"]').evaluate((el) => {
    return el.getBoundingClientRect().x
  })

test('home scene moves, and its button pauses and resumes it', async ({ page }) => {
  await gotoReady(page, '/')
  const start = await boatX(page)
  await expect.poll(() => boatX(page)).not.toBe(start)

  await page.getByRole('button', { name: ui('home.pauseMotion') }).click()
  const play = page.getByRole('button', { name: ui('home.playMotion') })
  await expect(play).toBeVisible()
  const paused = await boatX(page)
  await page.waitForTimeout(500)
  // Slower machines report a rounding difference far below one pixel.
  expect(await boatX(page)).toBeCloseTo(paused, 1)

  await play.click()
  await expect.poll(() => boatX(page)).not.toBe(paused)
})

test('home scene holds still when the device asks for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoReady(page, '/')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await expect(page.getByRole('button', { name: ui('home.pauseMotion') })).toBeHidden()
})
