/**
 * Per-visitor limit on stored form submissions: a fixed window, counted in Postgres.
 * Many people can share one IP here (mobile carriers, barangay halls, schools), so the limit
 * is generous; Turnstile is what stops bots.
 */
import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import { neon } from '@neondatabase/serverless'
import { databaseUrl } from './db.js'

export const RATE_LIMIT = 10
export const RATE_WINDOW_SECONDS = 10 * 60
const QUERY_TIMEOUT_MS = 3000

/** One visitor = one IPv4 address, or one IPv6 /64 (a single device can use a whole /64). */
export function visitorNetwork(ip: string) {
  const mapped = /^::ffff:([\d.]+)$/i.exec(ip)
  if (mapped) return mapped[1]
  if (isIP(ip) !== 6 || ip.includes('%')) return ip
  // URL gives the canonical short form; then put back the zeros that "::" stands for.
  const [head, tail] = new URL(`http://[${ip}]`).hostname.slice(1, -1).split('::')
  const groups = (s = '') => s.split(':').filter(Boolean)
  const zeros = Array(8 - groups(head).length - groups(tail).length).fill('0')
  return [...groups(head), ...zeros, ...groups(tail)].slice(0, 4).join(':')
}

/**
 * Counts this submission. Returns 0 if it is allowed, else the seconds until it would be.
 * The key includes the window, so rows can't be linked to a visitor across windows.
 * Fails open: if the count can't be read we log it and let the (Turnstile-verified) message in.
 */
export async function rateLimitWait(
  form: string,
  ip: string | null,
  secret: string,
  now = Date.now(),
): Promise<number> {
  const url = databaseUrl()
  if (!url) return 0 // insertSubmission decides whether running without a database is OK
  const windowMs = RATE_WINDOW_SECONDS * 1000
  const start = Math.floor(now / windowMs) * windowMs
  const key = createHmac('sha256', secret)
    .update(`rate-limit:v1:${form}:${start}:${ip ? visitorNetwork(ip) : 'unknown'}`)
    .digest('hex')
  try {
    const sql = neon(url, { fetchOptions: { signal: AbortSignal.timeout(QUERY_TIMEOUT_MS) } })
    const [row] = await sql`
      INSERT INTO rate_limits (key, expires_at)
      VALUES (${key}, ${new Date(start + windowMs).toISOString()})
      ON CONFLICT (key) DO UPDATE SET count = rate_limits.count + 1
      RETURNING count`
    return row.count > RATE_LIMIT ? Math.ceil((start + windowMs - now) / 1000) : 0
  } catch (e) {
    console.error('[rate-limit] check failed, allowing:', e instanceof Error ? e.message : e)
    return 0
  }
}
