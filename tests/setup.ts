import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'

// Browser-only setup; tests/functions run in the node environment.
if (typeof window !== 'undefined') {
  const { cleanup, configure } = await import('@testing-library/react')
  await import('@/i18n')

  // RTL only auto-cleans when vitest globals are on; we import explicitly instead.
  afterEach(cleanup)

  // Routes are lazy: the first render in a file also compiles the page, which can pass the 1s
  // default on a busy machine or CI runner. Must stay under vitest's 5s test timeout.
  configure({ asyncUtilTimeout: 4000 })

  // jsdom has no scrolling; ScrollRestoration calls this on every navigation.
  window.scrollTo = () => {}
}
