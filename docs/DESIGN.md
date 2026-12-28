# Design: BetterGov format, Better Ternate look

From a study of bettergov.ph, betternaic.org, betterlb.org, betterindang.org and
lgu.bettergov.ph (28 December 2026). We borrow their **format** (what goes where). The look
stays ours: Ternate's blue and red with white between them (see Colour), our own type and artwork.

## What the reference sites share

| Pattern                                                   | Ours                                |
| --------------------------------------------------------- | ----------------------------------- |
| Utility strip: unofficial notice + hotlines               | `DisclaimerBanner`                  |
| Grouped navigation, search, one contact button            | `Header`, `NavMenu`, `MobileNav`    |
| Full-width hero: task-led title, search, popular services | `Home` hero                         |
| Quick access row under the hero                           | `Home`, "Quick links"               |
| Services by category with a one-line summary              | `CategoryCard` on Home and Services |
| Emergency band                                            | `Home`                              |
| Officials, news, report prompt, four-column footer        | `Home`, `Footer`                    |
| Coloured banner on inner pages                            | `PageHeader`                        |
| Service page: requirements, steps, fees, where to go      | `ServiceDetail`                     |

Left out on purpose: weather and currency widgets, carousels, tickers, cookie banners, AI
buttons and scroll-reveal sections (they cost data, or hide content until a script runs).

## Rules

- Colours, fonts, radii and shadows come only from `src/styles/tokens.css`.
- `hero-*` is the blue banner, `accent` (red) is the search button, `emergency` is only for
  hotlines. Everything else uses `surface`, `border` and `primary`.
- `PageHeader` is full width: render it **outside** `Container`.
- Sections alternate plain and `bg-surface` bands. Cards sit on `bg-bg` with a border.
- Card titles are links; the whole card is clickable through `after:absolute after:inset-0`.
- Placeholder records always show `SampleBadge`.
- No empty categories, invented statistics or stock photos.

## Colour

The owner asked for the blue and red the municipality uses, with white as the neutral so the two
don't clash.

- White does most of the work: page, header, cards.
- Blue is the main colour: banners, links, buttons, icons, footer.
- Red is small and means "act": the search button and emergency numbers.
- **Red never touches blue.** Put it on a white panel (see the search boxes) or outline it on white.
- The hero scene uses natural colours (`art-*` tokens: green peak, blue-green sea, golden sun).
  Use them nowhere else. Never make the sun red: with rays it would read as the Rising Sun flag.
- We share the colours, not the municipal seal, so the "unofficial" notice stays on every page.

## Personality

The owner liked Carmona and Trece Martires most. What they share: one strong colour, a short
centred headline with one accent, and a drawing that belongs to that town. Ours is the bay
with Pico de Loro (the beak-shaped peak and its rock pillar), a bangka and sun rays:
`HeroScene`.
The boat rocks and gulls fly by; motion uses `transform` only, stops for reduced-motion devices,
and has a pause button (required by WCAG 2.2.2, so keep it). It is drawn for this site, stays one size at
every width, and adds no image download. Keep it for the home hero; inner pages stay plain.

The home page shows an advisory above the hero only while a news post has `category: advisory`
and a future `expires` date. Save that for real, urgent notices.

## Comparison with other Better LGU sites

Home pages opened in Chromium at 360px on 28 December 2026, 4 to 8 seconds after load. Ours was
a local production build. Weather, map and analytics hosts were blocked, so some of the other
sites weigh more in real use. "Errors" are places failing automated WCAG 2.1 A/AA checks (axe).
"Small targets" are links and buttons under 44px tall, not counting links inside text.

| Site           | Download | Errors | Small targets | Worth learning from                                    |
| -------------- | -------- | ------ | ------------- | ------------------------------------------------------ |
| Better Ternate | 205 KB   | 0      | 1 of 60       |                                                        |
| Bacoor         | 197 KB   | 2      | 7 of 63       | "What brings you here?" lists tasks, not site sections |
| Carmona        | 267 KB   | 0      | 1 of 61       | Hotlines show their source and the date checked        |
| Naic           | 303 KB   | 0      | 8 of 52       | Plain wording, large text option                       |
| Quezon City    | 367 KB   | 7      | 5 of 74       | Town facts with the source named                       |
| Solano         | 467 KB   | 3      | 31 of 90      | Third language (Ilocano)                               |
| Makati         | 657 KB   | 0      | 0 of 68       | Very quiet first screen: a question and a search box   |
| Tanza          | 987 KB   | 0      | 26 of 67      | Popular services inside the search card                |
| Indang         | 1.1 MB   | 11     | 37 of 87      | Deep service categories                                |
| Trece Martires | 1.6 MB   | 5      | 35 of 64      | Strong, simple headline                                |
| Los Baños      | 2.0 MB   | 38     | 27 of 54      | History timeline                                       |
| BetterGov.ph   | 2.8 MB   | 11     | 14 of 73      | Most-requested services with time and fee              |

Common problems to avoid: scrolling hotline tickers that can't be read or tapped easily, three
stacked bars above the page on phones, headlines that only say "Welcome", and AI buttons
covering content.

Not compared: Calatagan (hosting paused); Cavite City, Tagaytay, Dasmariñas and Baler (they
redirect to addresses the session couldn't reach).

## Keep it simple

The site should answer one question per page, so cut before adding.

- **Say it once.** A home section must not repeat a page that is already one tap away. Home has
  search, common tasks, four quick links, service categories, emergency numbers and news.
- **One sample notice per list.** Wrap lists in `SampleScope`: while every record is a placeholder
  it shows one notice; once a real record is added, the badges return on the samples. Never show
  a fake number without one or the other.
- **Two moving things at most:** the boat, and the pair of gulls.
- **Unofficial notice:** the top banner covers every page, so don't repeat it in the footer.
- **Corrections** go to the contact form from the footer; residents don't need a GitHub account.

## Keep it plain

Avoid the look of a generic template. Before adding decoration, ask what it tells a resident.

- **Icons only where they help:** calling, email, external links, the menu and quick links. Not
  beside every heading, in tinted tiles, or as blank portraits for people without a photo.
- **Lists are ruled rows,** not a grid of cards. A box is for something that must stand apart:
  the emergency numbers, a form, an office's contact details.
- **Small corners, no shadows** on the page itself. Shadows are for things that float above it
  (menus, dialogs, the search box on the blue banner).
- **Breadcrumbs only on pages two levels deep.**
- **Character comes from Ternate:** the Pico de Loro scene, Chavacano, and the town's blue and red.

## Phone menu

- Below `lg` the menu opens exactly over the header: the logo and language button stay put, the
  burger becomes the close button in the same spot, and the links unroll underneath.
- It uses the same groups as the desktop menu (`HEADER_NAV`), in two columns, and fits a 360×640
  phone without scrolling. At large text sizes it becomes one column and scrolls inside itself.
- It closes on X, Escape, a tap outside, choosing a page, or turning a tablet to the desktop layout.

Also required: pages must not scroll sideways at 200% text size, following a link moves focus to
the new page's heading, and Send works before the security check has finished.
