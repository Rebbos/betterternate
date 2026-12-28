/**
 * Shared handler for the public form endpoints (api/contact.ts, api/feedback.ts).
 * Lives outside /api so Vercel doesn't turn it into a route.
 */
import type { z } from 'zod'
import { HONEYPOT, TOKEN_FIELD } from '../src/lib/forms.js'
import { insertSubmission, type Row } from './db.js'
import { rateLimitWait } from './rate-limit.js'

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const SITEVERIFY_TIMEOUT_MS = 5000
const MAX_TOKEN_LENGTH = 2048 // Cloudflare's documented maximum
const MAX_BODY_BYTES = 16 * 1024
/** Cloudflare's public test secrets: siteverify answers them with a fixed example hostname. */
const TEST_SECRET = /^[123]x0+AA$/

const fail = (status: number, error: string, extra?: object, headers?: HeadersInit) =>
  Response.json({ ok: false, error, ...extra }, { status, headers })

/**
 * The hosts this request was sent to. Both sources are needed: the dev server builds the URL
 * as plain "localhost" and only the Host header has the port. A web page can't fake either.
 */
function requestHosts(request: Request): URL[] {
  const host = request.headers.get('host')
  return [request.url, ...(host ? [`http://${host}`] : [])]
    .filter((u) => URL.canParse(u))
    .map((u) => new URL(u))
}

/** Browsers always send Origin on a POST. Without one it isn't a browser: Turnstile decides. */
function isCrossSite(request: Request) {
  const origin = request.headers.get('origin')
  if (origin === null) return false
  if (!URL.canParse(origin)) return true // includes the opaque origin "null"
  const { host } = new URL(origin)
  return !requestHosts(request).some((u) => u.host === host)
}

/** Reads the body as text, or returns null as soon as it passes MAX_BODY_BYTES. */
async function readBody(request: Request): Promise<string | null> {
  // Early exit only: the header can be missing or wrong, so the bytes are counted below.
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return null
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) return null // leaving the loop cancels the stream
    chunks.push(chunk)
  }
  return new TextDecoder().decode(Buffer.concat(chunks))
}

/**
 * Server-side Turnstile check. Tokens are single-use; the client must reset its widget after.
 * The token must have been issued on one of `hostnames`, i.e. on this site.
 */
export async function verifyTurnstile(
  token: string,
  secret: string,
  ip: string | null,
  hostnames: string[],
) {
  if (token.length > MAX_TOKEN_LENGTH) return false
  const body = new FormData()
  body.append('secret', secret)
  body.append('response', token)
  if (ip) body.append('remoteip', ip)
  try {
    const res = await fetch(SITEVERIFY, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    })
    if (!res.ok) return false
    const data: { success?: boolean; hostname?: string } = await res.json()
    if (data.success !== true) return false
    if (TEST_SECRET.test(secret) || hostnames.includes(data.hostname ?? '')) return true
    console.warn(
      `[turnstile] token issued on "${data.hostname}", expected ${hostnames.join(' or ')}`,
    )
    return false
  } catch {
    return false // fail closed: if Cloudflare can't be reached, nothing gets in
  }
}

/**
 * Builds a POST handler: origin → type → size → JSON → honeypot → Turnstile → schema →
 * rate limit → store. The limit comes last, so only real submissions touch the database and
 * junk from one phone can't use up the allowance of everyone behind the same mobile IP.
 */
export function handleSubmission<S extends z.ZodType>(
  schema: S,
  toRow: (data: z.output<S>) => Row,
) {
  return async (request: Request): Promise<Response> => {
    try {
      if (isCrossSite(request)) return fail(403, 'forbidden')
      const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
      if (type !== 'application/json') return fail(415, 'unsupported_media_type')

      let body: Record<string, unknown>
      try {
        const text = await readBody(request)
        if (text === null) return fail(413, 'too_large')
        const parsed: unknown = JSON.parse(text)
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw 0
        body = parsed as Record<string, unknown>
      } catch {
        return fail(400, 'invalid_json')
      }

      const { [TOKEN_FIELD]: token, [HONEYPOT]: honeypot, ...fields } = body
      if (honeypot) return fail(400, 'rejected')
      if (typeof token !== 'string' || !token) return fail(403, 'verification_failed')
      const secret = process.env.TURNSTILE_SECRET_KEY
      // A test secret lets everyone through, so in production it counts as not configured.
      if (!secret || (process.env.VERCEL_ENV === 'production' && TEST_SECRET.test(secret))) {
        console.error('[turnstile] TURNSTILE_SECRET_KEY is missing or is a test key')
        return fail(500, 'misconfigured')
      }

      // Visitor IP. Vercel's edge sets x-real-ip and overwrites any value the client sent;
      // netlify/functions/api.ts does the same from Netlify's own header.
      const ip = request.headers.get('x-real-ip')
      const hostnames = [...new Set(requestHosts(request).map((u) => u.hostname))]
      if (!(await verifyTurnstile(token, secret, ip, hostnames)))
        return fail(403, 'verification_failed')

      const result = schema.safeParse(fields)
      if (!result.success)
        return fail(400, 'invalid', {
          fields: [...new Set(result.error.issues.map((i) => i.path[0]))],
        })

      const row = toRow(result.data)
      const wait = await rateLimitWait(row.type, ip, secret)
      if (wait) return fail(429, 'rate_limited', undefined, { 'Retry-After': String(wait) })

      await insertSubmission(row)
      return Response.json({ ok: true })
    } catch (e) {
      // Message only: a Postgres error's "detail" can quote the row, with the name and email.
      console.error('[submit]', e instanceof Error ? e.message : e)
      return fail(500, 'server_error')
    }
  }
}
