import { chromium, expect, test } from '@playwright/test'
import { ROUTES, stubTurnstile } from './helpers'

// The browser's own text-size setting, not zoom. One phone size is enough. Body text uses each
// device's own font, so extra letter spacing stands in for the widest ones.
test('no page scrolls sideways at 200% text size', async ({ baseURL }, info) => {
  test.skip(info.project.name !== 'mobile-360', 'phone layout only')
  const browser = await chromium.launch({
    ...info.project.use.launchOptions,
    args: ['--blink-settings=defaultFontSize=32'],
  })
  const page = await browser.newPage({ baseURL, viewport: { width: 360, height: 780 } })
  await stubTurnstile(page)
  const wide: string[] = []
  for (const route of ROUTES) {
    await page.goto(route)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await page.addStyleTag({ content: 'body { letter-spacing: 0.08em }' })
    if (route === '/contact') await page.waitForFunction(() => 'turnstile' in window)
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (extra > 0) wide.push(`${route}: ${extra}px`)
  }
  await browser.close()
  expect(wide).toEqual([])
})
