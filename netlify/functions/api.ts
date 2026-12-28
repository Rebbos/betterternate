// Netlify Function: serves the same /api handlers that Vercel runs from /api.
import { POST as contact } from '../../api/contact.js'
import { POST as feedback } from '../../api/feedback.js'
import { GET as health } from '../../api/health.js'

type Handler = (req: Request) => Response | Promise<Response>

const routes: Record<string, Partial<Record<string, Handler>>> = {
  '/api/contact': { POST: contact },
  '/api/feedback': { POST: feedback },
  '/api/health': { GET: health },
}

/**
 * The handlers read the visitor's IP from x-real-ip, which Vercel's edge always overwrites.
 * Netlify passes a client's x-real-ip through, so replace it with Netlify's own header.
 */
function withTrustedIp(req: Request) {
  const headers = new Headers(req.headers)
  const ip = headers.get('x-nf-client-connection-ip')
  if (ip) headers.set('x-real-ip', ip)
  else headers.delete('x-real-ip')
  return new Request(req, { headers })
}

export default async (req: Request) => {
  const handler = routes[new URL(req.url).pathname]?.[req.method]
  const res = handler
    ? await handler(withTrustedIp(req))
    : Response.json({ ok: false, error: 'method_not_allowed' }, { status: 405 })
  // API answers must never be cached or type-sniffed. netlify.toml [[headers]] rules don't apply to
  // function responses, so set them here. Copy first: a Response's headers can be immutable.
  const out = new Response(res.body, res)
  out.headers.set('Cache-Control', 'no-store')
  out.headers.set('X-Content-Type-Options', 'nosniff')
  return out
}

// Must be a literal: Netlify reads this statically at deploy time (keep in sync with routes).
export const config = { path: ['/api/contact', '/api/feedback', '/api/health'] }
