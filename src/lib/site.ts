export const REPO_URL = 'https://github.com/Rebbos/betterternate'
export const PRODUCTION_URL = 'https://betterternate.netlify.app'
export const REPORT_URL = `${REPO_URL}/issues/new?template=data_correction.md`
export const BUDGET_URL = 'https://budget.bettergov.ph'
export const APICS_TERNATE_URL = 'https://apics-online.info/contributions/44'
export const OSM_COPYRIGHT_URL = 'https://www.openstreetmap.org/copyright'

/** Every page, for the mobile drawer. The desktop header uses HEADER_NAV. */
export const NAV_ITEMS = [
  { to: '/services', key: 'nav.services' },
  { to: '/hotlines', key: 'nav.hotlines' },
  { to: '/government', key: 'nav.government' },
  { to: '/barangays', key: 'nav.barangays' },
  { to: '/tourism', key: 'nav.tourism' },
  { to: '/chavacano', key: 'nav.chavacano' },
  { to: '/news', key: 'nav.news' },
  { to: '/transparency', key: 'nav.transparency' },
  { to: '/about', key: 'nav.about' },
  { to: '/contact', key: 'nav.contact' },
] as const

type NavLinkItem = { to: string; key: string }
type NavGroup = { key: string; items: readonly NavLinkItem[] }

/** Desktop header: plain links and dropdown groups. */
export const HEADER_NAV: readonly (NavLinkItem | NavGroup)[] = [
  { to: '/services', key: 'nav.services' },
  { to: '/hotlines', key: 'nav.hotlines' },
  {
    key: 'nav.localGovernment',
    items: [
      { to: '/government', key: 'nav.officials' },
      { to: '/barangays', key: 'nav.barangays' },
      { to: '/transparency', key: 'nav.transparency' },
    ],
  },
  {
    key: 'nav.discover',
    items: [
      { to: '/tourism', key: 'nav.tourism' },
      { to: '/chavacano', key: 'nav.chavacano' },
      { to: '/news', key: 'nav.news' },
      { to: '/about', key: 'nav.about' },
    ],
  },
]

/** Government and network sites linked from the footer. */
export const GOV_LINKS = [
  { href: 'https://www.gov.ph', label: 'GOV.PH' },
  { href: 'https://www.foi.gov.ph', key: 'footer.foi' },
  { href: 'https://bettergov.ph', label: 'BetterGov.ph' },
] as const
