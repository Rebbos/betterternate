# Redesign handoff

Working notes so any session can pick this up. Branch: `claude/vibrant-knuth-gga8hz`.
Update the status table with every commit.

## Goal

Redo the site using the BetterGov.ph / Better LGU format (page structure, information
layout) with a modern look of our own, then harden and test it. Rules in `CLAUDE.md` still
apply: no Kapwa, tokens only, John Doe placeholders, EN + FIL strings, same stack.

## Workstreams and file ownership

Each stream edits only its own files, so they can run in parallel.

| Stream   | Owns                                                                                                                                           | Status                                                                                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend  | `server/`, `api/`, `netlify/functions/`, `migrations/`, `scripts/db-migrate.ts`, `src/lib/forms.ts`, `tests/api/`                              | Done                                                                                                                                                     |
| Security | `vercel.json`, `netlify.toml`, `netlify/edge-functions/`, `package*.json`, `.github/`, `docs/SECURITY.md`, `tests/unit/hosting-config.test.ts` | Done                                                                                                                                                     |
| QA       | `tests/e2e/`, `playwright.config.ts`, `lighthouserc.json`, `docs/QA.md`                                                                        | In progress                                                                                                                                              |
| UI/UX    | `src/components/`, `src/routes/`, `src/styles/`, `src/i18n/`, `tests/unit/{home,layout}.test.tsx`                                              | Home, government, barangay, tourism, news, transparency, about and 404 done; services, hotlines and contact in progress (design rules: `docs/DESIGN.md`) |

## Baseline (before any change, commit 0636501)

- Lint and typecheck clean; 79 unit/API tests pass. Browser tests: see `docs/QA.md`.
- `npm audit`: 1 critical (cross-spawn), 4 moderate (glob, minimatch, workbox-build,
  vite-plugin-pwa).

## Open decisions for the owner

- Primary domain: canonical URLs, sitemap and analytics still point at the Netlify backup
  (`src/lib/site.ts`, `index.html`, `public/`, `scripts/generate-*.cjs`).
- A real contact for vulnerability reports (`docs/SECURITY.md`).
- Whether to show the national 911 number; rule 5 keeps every number a placeholder for now.

Migration `0003_rate_limits.sql` runs by itself on the next production deploy from `main`.

## Reference study

Done. Findings and design rules are in `docs/DESIGN.md`.
