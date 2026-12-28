import { TOKEN_FIELD } from './forms'

export type SubmitError = 'verification' | 'invalid' | 'rate-limited' | 'network' | 'server'

/** Statuses the person can act on; anything else is our fault ('server'). */
const ERRORS: Record<number, SubmitError | undefined> = {
  400: 'invalid',
  403: 'verification',
  413: 'invalid', // message too long
  429: 'rate-limited',
}

/** POSTs JSON to a form endpoint. Resolves on { ok: true }, otherwise throws a SubmitError. */
export async function postForm(url: string, data: object, token: string): Promise<void> {
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, [TOKEN_FIELD]: token }),
    })
  } catch {
    throw 'network' satisfies SubmitError
  }
  if (res.ok) return
  throw ERRORS[res.status] ?? ('server' satisfies SubmitError)
}
