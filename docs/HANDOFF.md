# Redesign handoff

Working notes so any session can pick this up. Branch: `claude/vibrant-knuth-gga8hz`.
Update the status table with every commit.

## Goal

Redo the site using the BetterGov.ph / Better LGU format (page structure, information
layout) with a modern look of our own, then harden and test it. Rules in `CLAUDE.md` still
apply: no Kapwa, tokens only, John Doe placeholders, EN + FIL strings, same stack.

## Workstreams and file ownership

Each stream edits only its own files, so they can run in parallel.

| Stream   | Owns                                                                                                                                           | Status                                                                           |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Backend  | `server/`, `api/`, `netlify/functions/`, `migrations/`, `scripts/db-migrate.ts`, `src/lib/forms.ts`, `tests/api/`                              | In progress                                                                      |
| Security | `vercel.json`, `netlify.toml`, `netlify/edge-functions/`, `package*.json`, `.github/`, `docs/SECURITY.md`, `tests/unit/hosting-config.test.ts` | In progress                                                                      |
| QA       | `tests/e2e/`, `playwright.config.ts`, `lighthouserc.json`, `docs/QA.md`                                                                        | In progress                                                                      |
| UI/UX    | `src/components/`, `src/routes/`, `src/styles/`, `src/i18n/`, `tests/unit/{home,layout}.test.tsx`                                              | Foundation + Home done; inner pages in progress (design rules: `docs/DESIGN.md`) |

## Baseline (before any change, commit 0636501)

- Lint and typecheck clean; 79 unit/API tests pass. Browser tests: see `docs/QA.md`.
- `npm audit`: 1 critical (cross-spawn), 4 moderate (glob, minimatch, workbox-build,
  vite-plugin-pwa).

## Known gaps to close

- Body-size limit trusts `Content-Length`; a chunked request skips it.
- No rate limiting on the public forms.
- Turnstile `hostname` / `action` are not checked.
- No `Strict-Transport-Security` or `Cross-Origin-Opener-Policy` header.
- README still calls Netlify the primary host; it is Vercel.

## Reference study

Done. Findings and design rules are in `docs/DESIGN.md`.
