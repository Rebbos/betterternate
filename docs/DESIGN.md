# Design: BetterGov format, Better Ternate look

From a study of bettergov.ph, betternaic.org, betterlb.org, betterindang.org and
lgu.bettergov.ph (28 December 2026). We borrow their **format** (what goes where). The look
stays ours: "Dagat" sea teal and sand, not Kapwa blue.

## What the reference sites share

| Pattern                                                   | Ours                                |
| --------------------------------------------------------- | ----------------------------------- |
| Utility strip: unofficial notice + hotlines               | `DisclaimerBanner`                  |
| Grouped navigation, search, one contact button            | `Header`, `NavMenu`, `MobileNav`    |
| Full-width hero: task-led title, search, popular services | `Home` hero                         |
| Quick access panel beside the hero                        | `Home`, "Quick links"               |
| Services by category with icon, summary and count         | `CategoryCard` on Home and Services |
| Emergency band                                            | `Home`                              |
| Officials, news, report prompt, four-column footer        | `Home`, `Footer`                    |
| Coloured banner with breadcrumbs on inner pages           | `PageHeader`                        |
| Service page: requirements, steps, fees, where to go      | `ServiceDetail`                     |

Left out on purpose: weather and currency widgets, carousels, tickers, cookie banners, AI
buttons and scroll-reveal sections (they cost data, or hide content until a script runs).

## Rules

- Colours, fonts, radii and shadows come only from `src/styles/tokens.css`.
- `hero-*` is the dark banner, `accent` is the single main action on a banner, `emergency`
  is only for hotlines. Everything else uses `surface`, `border` and `primary`.
- `PageHeader` is full width: render it **outside** `Container`.
- Sections alternate plain and `bg-surface` bands. Cards sit on `bg-bg` with a border.
- Card titles are links; the whole card is clickable through `after:absolute after:inset-0`.
- Placeholder records always show `SampleBadge`.
- No empty categories, invented statistics or stock photos.
