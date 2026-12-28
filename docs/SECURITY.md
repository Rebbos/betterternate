# Security

Better Ternate is an unofficial, community-run site. It has no logins and no payments. The
only private data it holds is what people send through the contact and feedback forms.

## Reporting a vulnerability

Email **johndoe@example.com** (sample contact, not a real inbox yet) with the page or
endpoint, the steps to reproduce, and the impact. Please don't open a public GitHub issue,
and don't test with other people's data. Give us a reasonable time to fix it before you
publish.

## Threat model

| What we protect                                  | Main threats                                               | Main defenses                                                                                                                           |
| ------------------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Names, emails and messages in Postgres           | Leaked credentials, SQL injection, data kept too long      | Server-only secrets, parameterized queries, anonymous option, deletion after 180 days                                                   |
| Trust in the content (hotlines, fees, officials) | A malicious or careless content PR, script injection       | PR review, zod schemas (`http(s)` links only), Markdown with raw HTML off, CSP                                                          |
| The form endpoints                               | Spam, flooding, forged cross-site posts                    | Turnstile checked on the server, origin check, size limit, rate limit (`server/`)                                                       |
| The build and deploy                             | A compromised npm package or GitHub Action, leaked secrets | Lockfile + `npm ci`, `npm audit` in CI, read-only CI token, no secrets in CI                                                            |
| Visitors                                         | Clickjacking, downgrade to HTTP, tracking                  | Headers below, no tracking cookies. Cloudflare and OpenStreetMap see the visitor's IP address when Turnstile, analytics or the map load |

Out of scope: the security of Vercel, Netlify, Neon, Cloudflare and GitHub themselves.
Maintainer accounts on those services need two-factor authentication.

## Security headers

Set in `vercel.json` (primary) and `netlify.toml` (backup).
`tests/unit/hosting-config.test.ts` fails if the two differ or if the rules below change, so
update that test and this page in the same PR.

| Header                       | Value                                 | Why                                                                                                                                                                        |
| ---------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Strict-Transport-Security`  | `max-age=31536000; includeSubDomains` | HTTPS only for a year. No `preload`: it takes months to undo. Before adding a custom domain, check that **all** its subdomains support HTTPS, or drop `includeSubDomains`. |
| `Cross-Origin-Opener-Policy` | `same-origin`                         | Pages on other sites that open ours, or that we open, can't control the window.                                                                                            |
| `X-Content-Type-Options`     | `nosniff`                             | The browser must not guess file types.                                                                                                                                     |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`     | Other sites learn our domain, not which page the visitor was on.                                                                                                           |
| `Permissions-Policy`         | camera, mic, location… all off        | The site uses none of them.                                                                                                                                                |
| `X-Frame-Options`            | `DENY`                                | No framing (clickjacking), for browsers without CSP `frame-ancestors`.                                                                                                     |
| `Cache-Control` on `/api/*`  | `no-store`                            | Form answers are never cached. On Netlify `netlify/functions/api.ts` sets it. The service worker ignores `/api` as well.                                                   |
| `Content-Security-Policy`    | see below                             | Only listed sources can load. Inline scripts are blocked, which limits the damage of any injection bug.                                                                    |

### Domains allowed by the CSP

| Domain                                  | Directive                              | Why                                                                                                               |
| --------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `'self'`                                | everything not listed                  | Our own files, `/api`, the service worker (`worker-src`) and the manifest                                         |
| `https://challenges.cloudflare.com`     | `script-src` `frame-src` `connect-src` | Turnstile on the forms: its script, its widget frame, and the script's own requests                               |
| `https://static.cloudflareinsights.com` | `script-src`                           | Cloudflare Web Analytics script (`public/cloudflare-analytics.js`)                                                |
| `https://cloudflareinsights.com`        | `connect-src`                          | Where that script sends its page-view reports                                                                     |
| `https://tile.openstreetmap.org`        | `img-src`                              | Map tiles on the tourism page                                                                                     |
| `data:`                                 | `img-src`                              | Small images that Vite inlines into the CSS                                                                       |
| `'unsafe-inline'`                       | `style-src` only                       | Kept for styles that third-party scripts may add. Our own pages don't need it (open finding 2). Never for scripts |

`object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'` and
`upgrade-insecure-requests` close the remaining common gaps.

## Secrets

- `VITE_*` variables end up in the browser bundle, so they are **public**. Everything else in
  `.env.example` is server-only: `TURNSTILE_SECRET_KEY`, `DATABASE_URL`,
  `DATABASE_URL_UNPOOLED`, `CRON_SECRET`.
- Locally they live in `.env.local` (gitignored). In production they live in the host's
  environment variables, marked Sensitive. Never paste them in an issue, a PR or a chat.
- Production builds on Vercel can read `DATABASE_URL` because they run the migrations. That
  makes build tools part of what we trust: review lockfile changes.
- Give preview deploys their own Neon branch and Turnstile keys, never the production ones.
- CI uses only Cloudflare's public test key and has no repository secrets.
- **If a secret leaks:** rotate it at the provider first, then update the host and redeploy.
  Deleting the commit is not enough.

Public on purpose: the Turnstile site key, the Cloudflare analytics token, and the Google
site-verification file in `public/`.

## Dependencies

CI fails on high or critical `npm audit` findings in production dependencies, and reports
(without failing) those in build and test tools.

`package.json` has one override: `workbox-build` uses `glob` 14, because the versions it asks
for have known vulnerabilities. Remove the override once `workbox-build` depends on a fixed
version. After changing it, check that `npm run build` still precaches the app.

## Open findings

Reviewed 2026-12-28. Remove a line when it is fixed.

**Medium**

1. The reporting address above is a placeholder, so nobody receives reports. Set a real one, or
   turn on GitHub's private vulnerability reporting.
   **Low**

2. `style-src 'unsafe-inline'` can probably go. A local build shows no violations without it, but
   the real Turnstile widget has to be checked on a preview deploy first.
3. `CODEOWNERS` has placeholder usernames and old paths, so it doesn't request any reviews.
4. The canonical URL, sitemap and analytics still point at the Netlify backup
   (`src/lib/site.ts`, `index.html`, `public/`). When they move to the primary domain, also change
   the hostname in `netlify/edge-functions/seo_headers.ts`, or search engines will index both.

**To confirm in the dashboards** (can't be seen from the code)

- Preview deploys don't use the production database or Turnstile secret.
- Vercel sends `X-Robots-Tag: noindex` on preview URLs. It does so by default, but not for a
  custom domain assigned to a preview branch.
- GitHub secret scanning, push protection and branch protection on `main` are on.
