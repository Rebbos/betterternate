// @vitest-environment node
/** What the form endpoints refuse before (or while) verifying Turnstile. */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { Row } from '../../server/db'

const rows: Row[] = []
vi.mock('../../server/db', async (original) => ({
  ...(await original<typeof import('../../server/db')>()),
  insertSubmission: vi.fn(async (r: Row) => void rows.push(r)),
}))

const { POST: feedback } = await import('../../api/feedback')

let siteverify: ReturnType<typeof vi.fn>
beforeEach(() => {
  rows.length = 0
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-secret')
  vi.stubEnv('DATABASE_URL', '')
  vi.stubEnv('NETLIFY_DATABASE_URL', '')
  siteverify = vi.fn(async () => Response.json({ success: true, hostname: 'example.com' }))
  vi.stubGlobal('fetch', siteverify)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const valid = { helpful: true, page_url: '/', 'cf-turnstile-response': 'good' }

function send({
  url = 'https://example.com/api/feedback',
  headers = {},
  body = valid,
}: { url?: string; headers?: Record<string, string>; body?: object } = {}) {
  return feedback(
    new Request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    }),
  )
}

async function expectRefused(res: Response, status: number, error: string) {
  expect(res.status).toBe(status)
  expect(await res.json()).toEqual({ ok: false, error })
  expect(rows).toHaveLength(0)
}

describe('body size', () => {
  /** A body with no Content-Length (chunked), or with one that lies. */
  function stream(kilobytes: number, headers: Record<string, string> = {}) {
    let sent = 0
    const cancel = vi.fn()
    const body = new ReadableStream<Uint8Array>({
      pull(c) {
        if (sent++ < kilobytes) c.enqueue(new Uint8Array(1024).fill(0x20))
        else c.close()
      },
      cancel,
    })
    const request = new Request('https://example.com/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body,
      duplex: 'half',
    } as RequestInit)
    return { request, cancel, sent: () => sent }
  }

  test('declared too large → 413', async () => {
    await expectRefused(await send({ headers: { 'content-length': '16385' } }), 413, 'too_large')
  })

  test('chunked → 413, and reading stops soon after 16 KB', async () => {
    const { request, cancel, sent } = stream(1000)
    await expectRefused(await feedback(request), 413, 'too_large')
    expect(cancel).toHaveBeenCalledOnce()
    expect(sent()).toBeLessThan(25)
  })

  test('Content-Length smaller than the real body → 413', async () => {
    const { request } = stream(17, { 'content-length': '10' })
    await expectRefused(await feedback(request), 413, 'too_large')
  })

  test('exactly 16 KB is read (then refused as JSON, not as too large)', async () => {
    await expectRefused(await feedback(stream(16).request), 400, 'invalid_json')
  })

  test('no body → 400', async () => {
    const request = new Request('https://example.com/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
    await expectRefused(await feedback(request), 400, 'invalid_json')
  })

  test('non-ASCII text split across chunks arrives intact', async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({ ...valid, comment: 'Piña ₱0 ñ' }))
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        for (const b of bytes) c.enqueue(Uint8Array.of(b))
        c.close()
      },
    })
    const res = await feedback(
      new Request('https://example.com/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        duplex: 'half',
      } as RequestInit),
    )
    expect(res.status).toBe(200)
    expect(rows[0].message).toBe('Piña ₱0 ñ')
  })
})

describe('content type', () => {
  test.each(['text/plain', 'application/x-www-form-urlencoded', 'application/jsonp', ''])(
    '"%s" → 415',
    async (type) => {
      const res = await send({ headers: { 'Content-Type': type } })
      await expectRefused(res, 415, 'unsupported_media_type')
    },
  )

  test('parameters and case are fine', async () => {
    const res = await send({ headers: { 'Content-Type': 'Application/JSON; charset=utf-8' } })
    expect(res.status).toBe(200)
  })
})

describe('origin', () => {
  test.each([
    'https://evil.example',
    'https://example.com.evil.example',
    'https://example.com:8443',
    'null',
    'garbage',
  ])('%s → 403', async (origin) => {
    await expectRefused(await send({ headers: { origin } }), 403, 'forbidden')
    expect(siteverify).not.toHaveBeenCalled()
  })

  test('same host → allowed; no Origin (not a browser) → left to Turnstile', async () => {
    expect((await send({ headers: { origin: 'https://example.com' } })).status).toBe(200)
    expect((await send()).status).toBe(200)
  })

  // vite.config.ts builds the URL without the port, but copies the real Host header.
  test('dev server: matched through the Host header', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', '1x0000000000000000000000000000000AA')
    const url = 'http://localhost/api/feedback'
    const host = 'localhost:5173'
    const ok = await send({ url, headers: { host, origin: 'http://localhost:5173' } })
    expect(ok.status).toBe(200)
    const bad = await send({ url, headers: { host, origin: 'http://localhost:9999' } })
    expect(bad.status).toBe(403)
  })
})

describe('Turnstile', () => {
  test.each([['evil.example'], [undefined]])(
    'token issued on another site (%s) → 403',
    async (hostname) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      siteverify.mockResolvedValue(Response.json({ success: true, hostname }))
      await expectRefused(await send(), 403, 'verification_failed')
      expect(warn).toHaveBeenCalledOnce()
    },
  )

  test("Cloudflare's test secret skips only the hostname check", async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', '1x0000000000000000000000000000000AA')
    const url = 'http://localhost/api/feedback'
    expect((await send({ url })).status).toBe(200) // siteverify said "example.com"
    siteverify.mockResolvedValue(Response.json({ success: false }))
    expect((await send({ url })).status).toBe(403)
  })

  test('token over 2048 characters → 403 without calling Cloudflare', async () => {
    const token = (n: number) => ({ ...valid, 'cf-turnstile-response': 'x'.repeat(n) })
    await expectRefused(await send({ body: token(2049) }), 403, 'verification_failed')
    expect(siteverify).not.toHaveBeenCalled()
    expect((await send({ body: token(2048) })).status).toBe(200)
  })

  test('siteverify hangs → timeout → 403 (fail closed)', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort())
    siteverify.mockImplementation(async (_url: string, init: RequestInit) => {
      init.signal!.throwIfAborted()
      return Response.json({ success: true, hostname: 'example.com' })
    })
    await expectRefused(await send(), 403, 'verification_failed')
    expect(timeout).toHaveBeenCalledWith(5000)
  })
})

test('production refuses a Turnstile test secret, which would let every bot in', async () => {
  vi.stubEnv('TURNSTILE_SECRET_KEY', '1x0000000000000000000000000000000AA')
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.spyOn(console, 'error').mockImplementation(() => {})
  await expectRefused(await send(), 500, 'misconfigured')
  expect(siteverify).not.toHaveBeenCalled()
})
