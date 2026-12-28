// @vitest-environment node
import { afterEach, expect, test, vi } from 'vitest'
import { insertSubmission } from '../../server/db'
import { contactSchema, feedbackSchema } from '../../src/lib/forms'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const badPaths = [
  '//evil.example',
  '/\\evil.example',
  '/\t/evil.example',
  '/a\nb',
  '/a\0b',
  'https://evil.example',
  'javascript:alert(1)',
  '',
  `/${'a'.repeat(300)}`,
]

test.each(badPaths)('feedback refuses page_url %j', (page_url) => {
  expect(feedbackSchema.safeParse({ helpful: true, page_url }).success).toBe(false)
})

test.each(['/', '/services/cedula', '/search?q=a&b=//c#top', '/balita/pi%C3%B1a'])(
  'feedback accepts page_url %s',
  (page_url) => {
    expect(feedbackSchema.parse({ helpful: true, page_url }).page_url).toBe(page_url)
  },
)

test.each(badPaths)('contact drops page_url %j but keeps the message', (page_url) => {
  const message = 'When is the municipal hall open?'
  const data = contactSchema.parse({ anonymous: true, category: 'question', message, page_url })
  expect(data).toMatchObject({ message, page_url: undefined })
})

test('local dev log hides the name and email', async () => {
  vi.stubEnv('DATABASE_URL', '')
  vi.stubEnv('NETLIFY_DATABASE_URL', '')
  vi.stubEnv('BT_LOCAL_API', '1')
  const log = vi.spyOn(console, 'info').mockImplementation(() => {})
  await insertSubmission({
    type: 'contact',
    category: 'question',
    message: 'Hello there',
    name: 'John Doe',
    email: 'johndoe@example.com',
  })
  const out = JSON.stringify(log.mock.calls)
  expect(out).toContain('Hello there')
  expect(out).not.toMatch(/John Doe|johndoe/)
})

test('deployed without a database → throws instead of dropping the message', async () => {
  for (const k of ['DATABASE_URL', 'NETLIFY_DATABASE_URL', 'BT_LOCAL_API', 'NETLIFY_DEV'])
    vi.stubEnv(k, '')
  const row = { type: 'contact', category: 'question', message: 'Hello there' } as const
  await expect(insertSubmission(row)).rejects.toThrow('DATABASE_URL is not set')
})
