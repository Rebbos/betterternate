# Better Ternate

A community-run, **unofficial** information portal for the Municipality of Ternate, Cavite,
Philippines. It organizes local government information by what people need to do
("Get a barangay clearance", "Call the fire station") in English and Filipino, and works
well on cheap Android phones on slow mobile data, even offline for hotlines.

> **This is NOT the official website of the Municipality of Ternate.** Every page says so
> and links to official channels. Most content is currently **sample data**: names are
> "John Doe" placeholders and every placeholder record is marked `"sample": true`.

Inspired by [BetterGov.ph](https://bettergov.ph) and its LGU forks, with its own visual
identity.

## Stack

| Area     | Choice                                                                     |
| -------- | -------------------------------------------------------------------------- |
| App      | React 19, TypeScript, Vite, React Router (lazy routes)                     |
| Styling  | Tailwind CSS v4 driven entirely by design tokens (`src/styles/tokens.css`) |
| Language | react-i18next, English + Filipino (`src/i18n/locales`)                     |
| Content  | Markdown + JSON in `/content`, validated with zod at build time            |
| Search   | fuse.js over a prebuilt index; works offline                               |
| Offline  | Service worker (vite-plugin-pwa) precaches the app, content and search     |
| Hosting  | Vercel (static site + `/api` functions + cron); Netlify kept as a backup   |
| Forms    | Cloudflare Turnstile (verified server-side) → Postgres (Neon)              |
| Tests    | Vitest + Testing Library, Playwright + axe, Lighthouse CI                  |

## Local setup

Requires Node 22+.

```sh
npm install
cp .env.example .env.local   # test keys; works without any accounts
npm run dev                  # http://localhost:5173 (site AND /api)
```

`npm run dev` also runs the form API (`/api/*`) locally. Without `DATABASE_URL`, submitted
forms are **logged to the terminal instead of stored**, so you don't need a database to
work on the site.

### Environment variables

| Name                      | Where       | Purpose                                            |
| ------------------------- | ----------- | -------------------------------------------------- |
| `VITE_TURNSTILE_SITE_KEY` | browser     | Turnstile site key (public)                        |
| `TURNSTILE_SECRET_KEY`    | server only | Turnstile secret, used by `/api` to verify tokens  |
| `DATABASE_URL`            | server only | Postgres connection string; optional locally       |
| `NETLIFY_DATABASE_URL`    | server only | Set by Netlify DB; used if `DATABASE_URL` is empty |
| `CRON_SECRET`             | server only | Protects `/api/purge-old` on Vercel                |

`.env.example` ships Cloudflare's published **always-pass test keys**
(`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`): the widget passes
without interaction and siteverify always says yes. Useful variants: `2x…` keys always
fail, `3x…` force an interactive challenge. **Never deploy with test keys**: that turns
bot protection off.

### Scripts

| Command                    | What it does                                                      |
| -------------------------- | ----------------------------------------------------------------- |
| `npm run dev`              | Dev server with hot reload + local `/api`                         |
| `npm run build`            | Validate content → build search index → typecheck → build         |
| `npm run preview`          | Serve the production build (service worker active)                |
| `npm run validate:content` | Check everything in `/content` against the schemas                |
| `npm run lint` / `format`  | ESLint / Prettier                                                 |
| `npm run typecheck`        | TypeScript                                                        |
| `npm test`                 | Unit + API tests (Vitest)                                         |
| `npm run test:e2e`         | Browser tests at 4 viewports + axe accessibility (Playwright)     |
| `npm run lhci`             | Lighthouse CI with mobile budgets (needs Chrome or `CHROME_PATH`) |
| `npm run db:migrate`       | Apply `migrations/*.sql` to `DATABASE_URL`                        |

## Deploying to Vercel (primary)

Every push to `main` deploys to production through Vercel's Git integration, and every pull
request gets a preview. Production deploys run the database migrations before the build.

1. **Import the repo** in Vercel (_Add New → Project_). Build settings come from `vercel.json`.
2. **Add a database:** connect Neon from the project's _Storage_ tab, which sets `DATABASE_URL`.
   Set the function region to Singapore (`sin1`). Give previews their own Neon branch.
3. **Add the environment variables**, marking all but the first as Sensitive:
   - `VITE_TURNSTILE_SITE_KEY`: the site key (needed at build time)
   - `TURNSTILE_SECRET_KEY`: the real secret. Production refuses Cloudflare's test secrets.
   - `CRON_SECRET`: any long random string; protects the daily `/api/purge-old`
4. **Redeploy**, then run the checks under the Netlify steps with your Vercel address.

Security headers and allowed domains are explained in [docs/SECURITY.md](docs/SECURITY.md).

## Backup host: Netlify (one-time setup)

The backup deploys use **Netlify's Git integration**: every push to `main` deploys to production, and
every pull request gets its own deploy preview. GitHub Actions (`.github/workflows/ci.yml`)
runs all the tests on each PR. `netlify.toml` holds the build settings, security headers and
SPA fallback, and `netlify/functions/api.ts` serves `/api/*` using the handlers in `/api`.

1. **Import the repo:** in Netlify, choose _Add new project → Import an existing project_
   and pick this GitHub repo. Build settings come from `netlify.toml`.
2. **Database (Neon Postgres, free, Singapore):** the Neon project is described in
   `neon.ts` (Postgres + Neon Auth, which is enabled but not used by the site yet). With
   the Neon CLI (`npm i -g neon`), link and pull its variables into `.env.local`:
   ```sh
   neon login        # or set NEON_API_KEY
   neon init         # first time only: links the project, writes neon.ts
   neon deploy       # applies neon.ts and pulls DATABASE_URL etc. into .env.local
   ```
   Then in Netlify, add `DATABASE_URL` (mark it secret) under _Site configuration →
   Environment variables_, using the **pooled** connection string (Neon console →
   _Connect_, pooling on; it's also the `DATABASE_URL` line in `.env.local`).
   - Deploy previews: to keep test submissions out of real data, create a Neon branch
     (`neon checkout preview --create`) and give `DATABASE_URL` that branch's string for
     the _Deploy previews_ context.
3. **Create the tables:** with `.env.local` filled in, run:
   ```sh
   npm run db:migrate
   ```
   It uses the direct connection (`DATABASE_URL_UNPOOLED`) when present. Run it again
   whenever a new file appears in `migrations/`; it only applies new ones.
4. **Turnstile:** in the Cloudflare dashboard, go to _Turnstile → Add widget_ and add your
   Netlify domain(s). In _Site configuration → Environment variables_, add:
   - `VITE_TURNSTILE_SITE_KEY`: the site key (needed at **build** time)
   - `TURNSTILE_SECRET_KEY`: the secret key (mark it **secret**)
5. **Redeploy** so the build picks up the variables.

**Check after deploying:**

- `https://<your-site>.netlify.app/api/health` returns `{"ok":true}`.
- Refreshing a deep link such as `/services/barangay-clearance` loads the page.
- Sending the contact form once works.
- This returns **403**:
  ```sh
  curl -X POST https://<your-site>.netlify.app/api/contact -H 'Content-Type: application/json' -d '{}'
  ```

**Reading submissions:** use Neon's SQL editor. Keep the Neon project's members to the
maintainers: submissions contain names and emails.
`SELECT * FROM submissions WHERE status = 'new' ORDER BY created_at DESC;`

**Data retention:** a daily job (`api/purge-old.ts` on Vercel, `netlify/functions/purge-old.ts` on
Netlify) deletes submissions older than 180 days (`RETENTION_DAYS` in `server/retention.ts`, stated in
the privacy notice). Its runs show under _Logs → Functions → purge-old_ in Netlify.

Security headers (CSP, nosniff, frame and permissions policies) and the SPA fallback are in
`netlify.toml`. `vercel.json` holds the same set;
`tests/unit/hosting-config.test.ts` fails if the two drift apart.

## Project structure

```
api/                 Form API handlers: contact, feedback, health, purge-old (cron)
netlify/functions/    api.ts: serves /api/* on Netlify using the handlers above
server/              Shared server code: submit handler, rate limit, retention, db.ts
content/             Volunteer-editable data
  data/*.json          hotlines, offices, officials, barangays, tourism, documents
  services/*.md        one file per service (frontmatter + notes)
  news/*.md            YYYY-MM-DD-slug.md
migrations/          Postgres schema (applied with npm run db:migrate)
public/              Static files: icons, manifest, theme-init.js, robots.txt
scripts/             validate-content, build-search-index, db-migrate, make-icons
src/
  components/ui/       Primitives (Button, Card, Badge, Alert, form controls…)
  components/layout/   Header, footer, nav, disclaimer, logo art
  components/forms/    Contact form, feedback widget, Turnstile
  components/search/   Search dialog
  i18n/locales/        en.json, fil.json (ALL UI text)
  lib/                 schemas (zod), content loaders, search, forms, formatting
  routes/              One file per page
  styles/              tokens.css (design tokens), index.css
tests/
  unit/                Vitest: components, content, schemas, search, i18n
  api/                 Vitest: API handlers (mocked Turnstile + database)
  e2e/                 Playwright: pages, navigation, search, forms, offline
```

## How theming works

All visual values live in **`src/styles/tokens.css`** as CSS variables (`--bt-*`): colors,
fonts, radii, shadows and the 44px tap size, with light and dark values. `@theme inline`
maps them to Tailwind utilities (`bg-surface`, `text-primary`, `rounded-lg`…).

Tailwind's own palette, radii, shadows and fonts are **switched off**, so components can't
hard-code a color: `bg-red-500` simply doesn't exist. To restyle the whole site, edit the
values in `tokens.css`. Keep text and background pairs at WCAG AA contrast (4.5:1) in
both modes.

The current design is "Dagat" (coastal): sea teal on sand, Bricolage Grotesque headings
(self-hosted) with the phone's system font for body text.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Found wrong information but don't code? Use the
**Report outdated info** link on any page, or open a _Data correction_ issue.

## License

Code: MIT. Content in `/content`: CC BY 4.0. See [LICENSE](LICENSE).
