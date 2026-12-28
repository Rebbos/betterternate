import { defineConfig } from '@playwright/test'

// Optional overrides for running next to another dev server, or with a preinstalled browser
// (docs/QA.md). With none set, as in CI, the defaults below apply.
const devPort = process.env.E2E_DEV_PORT ?? '5173'
const previewPort = process.env.E2E_PREVIEW_PORT ?? '4173'
const executablePath = process.env.E2E_CHROMIUM_PATH

// Every spec runs on all 4 viewports; specs skip what doesn't apply (e.g. the drawer on desktop).
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${devPort}`,
    ...(executablePath && { launchOptions: { executablePath } }),
  },
  projects: [
    { name: 'mobile-360', use: { viewport: { width: 360, height: 640 } } },
    { name: 'mobile-390', use: { viewport: { width: 390, height: 844 } } },
    { name: 'tablet-768', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'desktop-1440', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: `npm run dev -- --port ${devPort} --strictPort`,
      url: `http://localhost:${devPort}`,
      reuseExistingServer: true,
    },
    // Production build: the service worker (offline.spec.ts) only exists in builds.
    {
      command: `npm run build && npm run preview -- --port ${previewPort} --strictPort`,
      url: `http://localhost:${previewPort}`,
      reuseExistingServer: true,
      timeout: 180_000,
    },
  ],
})
