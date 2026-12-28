// @vitest-environment node
/** vercel.json and netlify.toml must send the same security headers and SPA fallback. */
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

type Rules = Record<string, Record<string, string>>

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  rewrites: { source: string; destination: string }[]
  headers: { source: string; headers: { key: string; value: string }[] }[]
}
const toml = readFileSync('netlify.toml', 'utf8')

// Vercel's "/x/(.*)" is Netlify's "/x/*". On Netlify, /api headers are set by the function
// itself (tests/api/netlify.test.ts checks no-store), so compare everything else.
const vercelRules: Rules = Object.fromEntries(
  vercel.headers
    .filter((h) => !h.source.startsWith('/api/'))
    .map((h) => [
      h.source.replace('/(.*)', '/*'),
      Object.fromEntries(h.headers.map((x) => [x.key, x.value])),
    ]),
)

/** Reads the [[headers]] blocks of netlify.toml (flat `Key = "value"` lines only). */
function netlifyRules(): Rules {
  const rules: Rules = {}
  for (const block of toml.split('[[headers]]').slice(1)) {
    const body = block.split(/^\[\[(?!headers)/m)[0]
    const path = /for\s*=\s*"([^"]+)"/.exec(body)?.[1]
    const values = body.split('[headers.values]')[1] ?? ''
    if (!path) continue
    rules[path] = Object.fromEntries(
      [...values.matchAll(/^\s*([\w-]+)\s*=\s*"(.*)"\s*$/gm)].map((m) => [m[1], m[2]]),
    )
  }
  return rules
}

test('netlify.toml sends exactly the same headers as vercel.json', () => {
  expect(netlifyRules()).toEqual(vercelRules)
})

test('both hosts fall back to index.html for app routes, but not for /api', () => {
  expect(vercel.rewrites).toContainEqual({
    source: '/((?!api/).*)',
    destination: '/index.html',
  })
  expect(toml).toMatch(/from = "\/\*"\s+to = "\/index.html"\s+status = 200/)
  // On Netlify, functions with a config.path take priority over the /* fallback.
  expect(readFileSync('netlify/functions/api.ts', 'utf8')).toMatch(/path: \[\s*'\/api\//)
})

const headers = vercelRules['/*']
const csp = Object.fromEntries(
  headers['Content-Security-Policy'].split(';').map((directive) => {
    const [name, ...sources] = directive.trim().split(/\s+/)
    return [name, sources]
  }),
)

test('HSTS is long-lived but not preloaded (preload is hard to undo)', () => {
  const hsts = headers['Strict-Transport-Security']
  expect(Number(/max-age=(\d+)/.exec(hsts)?.[1])).toBeGreaterThanOrEqual(31536000)
  expect(hsts).not.toMatch(/preload/i)
})

test('the page is isolated from cross-origin windows and frames', () => {
  expect(headers['Cross-Origin-Opener-Policy']).toBe('same-origin')
  expect(headers['X-Frame-Options']).toBe('DENY')
  expect(csp['frame-ancestors']).toEqual(["'none'"])
})

test('CSP allows only the scripts and third parties listed in docs/SECURITY.md', () => {
  const turnstile = 'https://challenges.cloudflare.com'
  expect(csp['default-src']).toEqual(["'self'"])
  expect(csp['script-src']).toEqual([
    "'self'",
    turnstile,
    'https://static.cloudflareinsights.com', // analytics script
  ])
  expect(csp['connect-src']).toEqual([
    "'self'",
    turnstile,
    'https://cloudflareinsights.com', // analytics reports
  ])
  expect(csp['frame-src']).toEqual([turnstile])
  expect(csp['img-src']).toEqual(["'self'", 'data:', 'https://tile.openstreetmap.org'])
  expect(csp['worker-src']).toEqual(["'self'"]) // service worker
  expect(csp['object-src']).toEqual(["'none'"])
  expect(csp['base-uri']).toEqual(["'self'"])
  expect(csp['form-action']).toEqual(["'self'"])
})

test('Vercel never caches /api responses', () => {
  expect(vercel.headers.find((h) => h.source === '/api/(.*)')?.headers).toContainEqual({
    key: 'Cache-Control',
    value: 'no-store',
  })
})
