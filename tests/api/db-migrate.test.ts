// @vitest-environment node
/** Runs scripts/db-migrate.ts against a fake Neon driver. */
import { readdirSync } from 'node:fs'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

type Query = { text: string; params?: unknown[] }
let applied: string[] = []
let direct: string[] = []
const transaction = vi.fn<(queries: Query[]) => Promise<unknown[]>>()

vi.mock('@neondatabase/serverless', () => ({
  neon: () => ({
    // Like the real driver, a query only runs when awaited; inside transaction() it doesn't.
    query: (text: string, params?: unknown[]) => ({
      text,
      params,
      then(resolve: (rows: unknown) => void) {
        direct.push(text)
        resolve(text.startsWith('SELECT') ? applied.map((name) => ({ name })) : [])
      },
    }),
    transaction,
  }),
}))

const files = readdirSync('migrations')
  .filter((f) => f.endsWith('.sql'))
  .sort()

beforeEach(() => {
  applied = []
  direct = []
  transaction.mockReset().mockResolvedValue([])
  vi.resetModules()
  vi.stubEnv('DATABASE_URL', 'postgres://test.invalid/db')
  vi.spyOn(process, 'loadEnvFile').mockImplementation(() => {}) // never read a real .env.local
  vi.spyOn(console, 'log').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const migrate = () => import('../../scripts/db-migrate')

test('each file is one transaction that includes its tracking row', async () => {
  await migrate()
  expect(transaction).toHaveBeenCalledTimes(files.length)
  files.forEach((file, i) => {
    const [track, ...statements] = transaction.mock.calls[i][0]
    expect(track).toMatchObject({
      text: 'INSERT INTO schema_migrations (name) VALUES ($1)',
      params: [file],
    })
    expect(statements.length).toBeGreaterThan(0)
    for (const s of statements) expect(s.text).toMatch(/^(CREATE|ALTER) /)
  })
  // Nothing but the bookkeeping runs outside a transaction.
  expect(direct).toEqual([
    expect.stringContaining('CREATE TABLE IF NOT EXISTS schema_migrations'),
    'SELECT name FROM schema_migrations',
  ])
})

test('already applied files are skipped', async () => {
  applied = files.slice(0, 2)
  await migrate()
  expect(transaction.mock.calls.map(([q]) => q[0].params)).toEqual(files.slice(2).map((f) => [f]))
})

test('a failed migration stops the run, so the deploy fails', async () => {
  transaction.mockRejectedValueOnce(new Error('syntax error'))
  await expect(migrate()).rejects.toThrow('syntax error')
  expect(transaction).toHaveBeenCalledOnce()
})
