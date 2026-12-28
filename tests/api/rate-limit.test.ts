// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

// Fake Neon driver: an in-memory rate_limits table with the upsert's behaviour.
type Call = { text: string; params: unknown[] }
const calls: Call[] = []
const counts = new Map<string, number>()
let failOn: RegExp | null = null

vi.mock('@neondatabase/serverless', () => ({
  neon: () => {
    const run = async (text: string, params: unknown[]) => {
      calls.push({ text, params })
      if (failOn?.test(text)) throw new Error('db down')
      if (!text.includes('INTO rate_limits')) return []
      const key = params[0] as string
      counts.set(key, (counts.get(key) ?? 0) + 1)
      return [{ count: counts.get(key) }]
    }
    const sql = (s: TemplateStringsArray, ...params: unknown[]) => run(s.join('?'), params)
    return Object.assign(sql, { query: run })
  },
}))

const { POST: contact } = await import('../../api/contact')
const { POST: feedback } = await import('../../api/feedback')
const { RATE_LIMIT, RATE_WINDOW_SECONDS, rateLimitWait, visitorNetwork } =
  await import('../../server/rate-limit')
const { runPurge } = await import('../../server/retention')

const IP = '203.0.113.7'
const start = Date.parse('2026-12-01T00:00:00Z') // on a window boundary

beforeEach(() => {
  calls.length = 0
  counts.clear()
  failOn = null
  vi.useFakeTimers({ now: start, toFake: ['Date'] })
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-secret')
  vi.stubEnv('DATABASE_URL', 'postgres://test.invalid/db')
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) =>
      Response.json({
        success: (init.body as FormData).get('response') === 'good',
        hostname: 'example.com',
      }),
    ),
  )
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const post = (fn: (r: Request) => Promise<Response>, body: object, ip = IP) =>
  fn(
    new Request('https://example.com/api/x', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-real-ip': ip },
      body: JSON.stringify(body),
    }),
  )
const rating = { helpful: true, page_url: '/', 'cf-turnstile-response': 'good' }
const message = {
  anonymous: true,
  category: 'question',
  message: 'When is the municipal hall open?',
  'cf-turnstile-response': 'good',
}
const inserted = () => calls.filter((c) => c.text.includes('INTO submissions')).length

test('over the limit → 429 with Retry-After, nothing more stored', async () => {
  for (let i = 0; i < RATE_LIMIT; i++) expect((await post(feedback, rating)).status).toBe(200)
  vi.setSystemTime(start + 60_000)
  const res = await post(feedback, rating)
  expect(res.status).toBe(429)
  expect(await res.json()).toEqual({ ok: false, error: 'rate_limited' })
  expect(res.headers.get('retry-after')).toBe(String(RATE_WINDOW_SECONDS - 60))
  expect(inserted()).toBe(RATE_LIMIT)

  // Someone else, the other form, and the next window are unaffected.
  expect((await post(feedback, rating, '203.0.113.8')).status).toBe(200)
  expect((await post(contact, message)).status).toBe(200)
  vi.setSystemTime(start + RATE_WINDOW_SECONDS * 1000)
  expect((await post(feedback, rating)).status).toBe(200)
})

test('failed verification and invalid fields never reach the database', async () => {
  await post(feedback, { ...rating, 'cf-turnstile-response': 'bad' })
  await post(feedback, { ...rating, page_url: '//evil.example' })
  expect(calls).toHaveLength(0)
})

test('limiter query fails → fails open: logged, message still stored', async () => {
  failOn = /rate_limits/
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect((await post(contact, message)).status).toBe(200)
  expect(inserted()).toBe(1)
  expect(log).toHaveBeenCalledOnce()
})

test('stores a keyed hash, never the IP; different per window and per secret', async () => {
  const keyFor = async (secret: string, now: number) => {
    await rateLimitWait('contact', IP, secret, now)
    return calls.at(-1)!.params[0]
  }
  const key = await keyFor('a', start)
  expect(key).toMatch(/^[0-9a-f]{64}$/)
  expect(await keyFor('a', start + 1000)).toBe(key)
  expect(await keyFor('b', start)).not.toBe(key)
  expect(await keyFor('a', start + RATE_WINDOW_SECONDS * 1000)).not.toBe(key)
  expect(JSON.stringify(calls)).not.toContain(IP)
})

test('counts in one atomic statement', async () => {
  await rateLimitWait('contact', IP, 's')
  expect(calls).toHaveLength(1)
  expect(calls[0].text).toMatch(/ON CONFLICT \(key\) DO UPDATE SET count = rate_limits\.count \+ 1/)
})

test('no database (local dev) → not limited, not queried', async () => {
  vi.stubEnv('DATABASE_URL', '')
  vi.stubEnv('NETLIFY_DATABASE_URL', '')
  expect(await rateLimitWait('contact', IP, 's')).toBe(0)
  expect(calls).toHaveLength(0)
})

test.each([
  ['203.0.113.7', '203.0.113.7'],
  ['::ffff:203.0.113.7', '203.0.113.7'],
  ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2'],
  ['2001:0DB8:1:2::9', '2001:db8:1:2'],
  ['2001:db8::1', '2001:db8:0:0'],
  ['::1', '0:0:0:0'],
  ['fe80::1%eth0', 'fe80::1%eth0'],
  ['not an ip', 'not an ip'],
])('visitorNetwork(%s) → %s', (ip, network) => {
  expect(visitorNetwork(ip)).toBe(network)
})

test('daily purge deletes submissions first, then ended windows', async () => {
  await runPurge(new Date(start))
  expect(calls.map((c) => c.text)).toEqual([
    expect.stringContaining('DELETE FROM submissions'),
    'DELETE FROM rate_limits WHERE expires_at < $1',
  ])
  expect(calls[1].params).toEqual(['2026-12-01T00:00:00.000Z'])
})

test('a failing rate_limits purge is reported, after submissions were deleted', async () => {
  failOn = /rate_limits/
  await expect(runPurge()).rejects.toThrow('db down')
  expect(calls[0].text).toContain('DELETE FROM submissions')
})
