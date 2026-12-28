import { expect, test, type Page } from '@playwright/test'
import { gotoReady, ui } from './helpers'

/** By the language's own name, so more languages can be added to the switch. */
const switchTo = (page: Page, language: 'English' | 'Filipino') =>
  page
    .getByRole('banner')
    .getByRole('button', { name: new RegExp(language) })
    .click()

test('language: starts in English, survives reload and navigation, switches back', async ({
  page,
}) => {
  const html = page.locator('html')
  await gotoReady(page, '/services')
  await expect(html).toHaveAttribute('lang', 'en')
  const englishTitle = await page.title()

  await switchTo(page, 'Filipino')
  await expect(html).toHaveAttribute('lang', 'fil')
  await expect(page).not.toHaveTitle(englishTitle)

  await page.reload()
  await expect(html).toHaveAttribute('lang', 'fil')
  await expect(page.getByText(ui('disclaimer.text', 'fil')).first()).toBeVisible()

  await gotoReady(page, '/no-such-page')
  await expect(html).toHaveAttribute('lang', 'fil')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui('notFound.title', 'fil'))

  await switchTo(page, 'English')
  await expect(html).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(html).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui('notFound.title'))
})
