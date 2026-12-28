/**
 * Data retention (Data Privacy Act, RA 10173): submissions hold names and emails, so we
 * keep them only as long as needed. Run daily by Vercel Cron (api/purge-old.ts) and,
 * on the Netlify backup, netlify/functions/purge-old.ts.
 * If you change RETENTION_DAYS, update the privacy notice (about.privacyForms) too.
 */
import { neon } from '@neondatabase/serverless'
import { databaseUrl } from './db.js'

export const RETENTION_DAYS = 180

/** Rows created before this moment are deleted. */
export const retentionCutoff = (now: Date, days = RETENTION_DAYS) =>
  new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

type Query = (text: string, params: unknown[]) => Promise<unknown[]>

/** Deletes submissions older than the retention period. Returns how many were deleted. */
export async function purgeOldSubmissions(query: Query, now = new Date()) {
  const rows = await query('DELETE FROM submissions WHERE created_at < $1 RETURNING id', [
    retentionCutoff(now).toISOString(),
  ])
  return rows.length
}

/** Deletes rate-limit counters whose window has ended (server/rate-limit.ts). */
export const purgeRateLimits = (query: Query, now = new Date()) =>
  query('DELETE FROM rate_limits WHERE expires_at < $1', [now.toISOString()])

/** Connects and purges. Submissions go first: their deletion is the promise we make to people. */
export async function runPurge(now = new Date()) {
  const url = databaseUrl()
  if (!url) throw new Error('DATABASE_URL is not set')
  const sql = neon(url)
  const query: Query = (text, params) => sql.query(text, params) as Promise<unknown[]>
  const deleted = await purgeOldSubmissions(query, now)
  await purgeRateLimits(query, now)
  return deleted
}
