# Quality assurance

Browser tests live in `tests/e2e/` and run on every pull request, at 360, 390, 768 and 1440px
wide. Turnstile, `/api` and map tiles are stubbed: no test sends a real form.

## Running

```sh
npx playwright test                         # everything; starts its own servers
npx playwright test keyboard --project=mobile-360
```

`VITE_TURNSTILE_SITE_KEY` must be set (use the test key in `.env.example`), or the form tests fail.

Optional, for running beside another dev server or with a preinstalled browser. With none set,
as in CI, the defaults apply:

| Variable            | Default                     |
| ------------------- | --------------------------- |
| `E2E_DEV_PORT`      | `5173`                      |
| `E2E_PREVIEW_PORT`  | `4173`                      |
| `E2E_CHROMIUM_PATH` | the browser Playwright pins |

A server already listening on those ports is reused, so make sure it serves this checkout.

## What is covered

| Spec                 | Checks                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `routes`             | Every route and content page: one h1, title, notice, no errors; 404s; Filipino text fits |
| `pages`              | axe and no sideways scroll per route; titles and descriptions; lazy map                  |
| `a11y`               | axe at 1280px and with menu, search and forms open; stays light on dark systems          |
| `keyboard`           | Skip link, menu, header dropdowns and search without a mouse; focus return; Escape       |
| `touch`              | Main controls at least 44x44px                                                           |
| `language`           | Choice survives reload and navigation; `<html lang>`                                     |
| `forms`              | Sending, validation, anonymous, Turnstile unavailable                                    |
| `large-text`         | No page scrolls sideways at 200% text size (360px)                                       |
| `form-errors`        | 403, 413, 429, 500 and offline keep the text; retry works; double submit sends once      |
| `service-categories` | Empty, unknown and blank `?category=`                                                    |
| `navigation`         | Menus, filters, breadcrumbs, tap-to-call                                                 |
| `search`             | Results, arrow keys, opening from each place                                             |
| `offline`            | Hotlines and search with no connection                                                   |

New routes must be added to `ROUTES` in `helpers.ts`; a test fails until they are.

## Results, 28 December 2026

Chromium 1243 (preinstalled; the project pins 1255), local servers.

| Run                                                    | Passed | Failed | Skipped |
| ------------------------------------------------------ | -----: | -----: | ------: |
| Baseline: original suite on the old design (`8ff4f3e`) |    132 |      0 |       8 |
| Full suite on the final redesign (`db4be6f`)           |    321 |      0 |      15 |

- Lighthouse (mobile, local build of `db4be6f`): 100 for performance, accessibility, best practices
  and SEO on `/`, `/services`, `/services/barangay-clearance`, `/hotlines` and `/chavacano`. Main
  content shows in about 1 second and each page is about 200 to 215 KB.
- Skips are tests that only apply to some widths.
- The baseline had no failures, so there are no causes to list. In later runs, two failures came
  from the tests: the 14-page dark scan hit the 30 second limit on a busy machine (since removed),
  and one search test pressed Ctrl+K before the page was listening (`gotoReady` now waits).

## Check by hand

Automation can't cover these. Do them before a release, on the deployed site.

**Real form submission (a person must solve Turnstile)**

- [ ] Send the contact form with an email address, and once anonymously. Use placeholder details.
- [ ] Send feedback from a service page.
- [ ] Both show the success message and arrive in the database; the anonymous one has no name or
      email.

**Low-end Android phone on mobile data**

- [ ] Home, a service and Hotlines are readable within a few seconds on a first visit.
- [ ] Menu, search and typing keep up. The keyboard doesn't cover the field in use.
- [ ] A hotline's Call button opens the dialer with the right number.
- [ ] Turn on airplane mode after one visit: Hotlines still opens and shows the offline notice.
- [ ] With the phone's largest text size, nothing is cut off.

**Screen reader (TalkBack on Android, NVDA on Windows)**

- [ ] The unofficial notice and page heading are read first on each page.
- [ ] After following a menu link, it is clear that a new page opened.
- [ ] Menu, dropdowns and search say whether they are open; search reads the result count.
- [ ] Form errors and the "sent" message are read without moving focus.
- [ ] In Filipino, the text is read with a Filipino voice if one is installed.

## Passes here, fails on GitHub?

Body text uses each device's own font, so widths differ between machines. GitHub's font is wider
than most. The `large-text` test adds letter spacing to cover this; when a layout test fails only on
GitHub, rerun it with a wide system font such as DejaVu Sans before assuming the test is wrong.
