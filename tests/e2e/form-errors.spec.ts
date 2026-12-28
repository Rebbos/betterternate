import { expect, test, type Page } from '@playwright/test'
import { gotoReady, PREVIEW_URL, stubExternal, ui } from './helpers'

const NAME = 'John Doe'
const EMAIL = 'johndoe@example.com'
const MESSAGE = 'The cedula page is missing a step.'
const COMMENT = 'Which window do I go to?'

/** Each status tells the person what to do next: retry, shorten it, wait, or come back later. */
const ERRORS = [
  [403, 'forms.errors.verification'],
  [413, 'forms.errors.invalid'],
  [429, 'forms.errors.rate-limited'],
  [500, 'forms.errors.server'],
] as const

const FORMS = [
  {
    name: 'contact',
    path: '/contact',
    api: '**/api/contact',
    submit: () => ui('contact.submit'),
    success: () => ui('contact.successTitle'),
    async fill(page: Page) {
      await page.getByRole('textbox', { name: ui('contact.name') }).fill(NAME)
      await page.getByRole('textbox', { name: ui('contact.email') }).fill(EMAIL)
      await page.getByRole('combobox', { name: ui('contact.category') }).selectOption('correction')
      await page.getByRole('textbox', { name: ui('contact.message') }).fill(MESSAGE)
    },
    async expectKept(page: Page) {
      await expect(page.getByRole('textbox', { name: ui('contact.name') })).toHaveValue(NAME)
      await expect(page.getByRole('textbox', { name: ui('contact.email') })).toHaveValue(EMAIL)
      await expect(page.getByRole('combobox', { name: ui('contact.category') })).toHaveValue(
        'correction',
      )
      await expect(page.getByRole('textbox', { name: ui('contact.message') })).toHaveValue(MESSAGE)
    },
  },
  {
    name: 'feedback',
    path: '/services/cedula',
    api: '**/api/feedback',
    submit: () => ui('feedback.submit'),
    success: () => ui('feedback.thanks'),
    async fill(page: Page) {
      await page.getByRole('button', { name: ui('feedback.no'), exact: true }).click()
      await page.getByRole('textbox', { name: ui('feedback.commentNo') }).fill(COMMENT)
    },
    async expectKept(page: Page) {
      await expect(page.getByRole('textbox', { name: ui('feedback.commentNo') })).toHaveValue(
        COMMENT,
      )
      await expect(
        page.getByRole('button', { name: ui('feedback.no'), exact: true }),
      ).toHaveAttribute('aria-pressed', 'true')
    },
  },
]

const status = (page: Page, text: string) => page.getByRole('status').filter({ hasText: text })

for (const form of FORMS) {
  for (const [code, message] of ERRORS) {
    test(`${form.name}: a ${code} keeps the text, and a retry sends a new token`, async ({
      page,
    }) => {
      await stubExternal(page)
      const tokens: string[] = []
      let failing = true
      await page.route(form.api, (route) => {
        tokens.push(route.request().postDataJSON()['cf-turnstile-response'])
        return failing
          ? route.fulfill({ status: code, json: { ok: false, error: 'stubbed' } })
          : route.fulfill({ json: { ok: true } })
      })
      await gotoReady(page, form.path)
      await form.fill(page)
      const submit = page.getByRole('button', { name: form.submit() })
      await submit.click()
      await expect(status(page, ui('forms.errorTitle'))).toContainText(ui(message))
      await form.expectKept(page)

      failing = false
      await submit.click()
      await expect(status(page, form.success())).toBeVisible()
      await expect(status(page, ui('forms.errorTitle'))).toHaveCount(0)
      expect(tokens).toEqual(['token-1', 'token-2'])
    })
  }

  test(`${form.name}: a double submit sends one request`, async ({ page }) => {
    await stubExternal(page)
    let sent = 0
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(form.api, async (route) => {
      sent++
      await held // a slow phone connection: plenty of time to tap again
      await route.fulfill({ json: { ok: true } })
    })
    await gotoReady(page, form.path)
    await form.fill(page)
    await page.getByRole('button', { name: form.submit() }).dblclick()
    await expect.poll(() => sent).toBe(1)
    const busy = page.getByRole('button', { name: ui('forms.sending') })
    await expect(busy).toBeDisabled()
    await busy.click({ force: true })
    if (form.name === 'contact')
      await page.getByRole('textbox', { name: ui('contact.email') }).press('Enter')
    release()
    await expect(status(page, form.success())).toBeVisible()
    expect(sent).toBe(1)
  })
}

// Really offline, so against the production build: Vite's dev client reloads on reconnect.
test.describe('offline', () => {
  test.use({ baseURL: PREVIEW_URL, serviceWorkers: 'block' })

  for (const form of FORMS) {
    test(`${form.name}: offline keeps the text, and sends once back online`, async ({
      page,
      context,
    }) => {
      await stubExternal(page)
      await gotoReady(page, form.path)
      await form.fill(page)
      const submit = page.getByRole('button', { name: form.submit() })
      await expect(submit).toBeEnabled()

      await context.setOffline(true)
      await expect(status(page, ui('offline.banner'))).toBeVisible()
      await submit.click()
      await expect(status(page, ui('forms.errors.network'))).toBeVisible()
      await form.expectKept(page)

      await context.setOffline(false)
      await expect(status(page, ui('offline.banner'))).toHaveCount(0)
      await page.route(form.api, (route) => route.fulfill({ json: { ok: true } }))
      await submit.click()
      await expect(status(page, form.success())).toBeVisible()
    })
  }
})
