import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import seoMetadata from '@/data/seo-metadata.json'
import { PRODUCTION_URL } from '@/lib/site'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.append(el)
  }
  el.content = content
}

function setLinkRel(key: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${key}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', key)
    document.head.append(el)
  }
  el.href = href
}

type SeoEntry = {
  title: string
  description: string
}

type SeoMetadata = {
  en: Record<string, SeoEntry>
  fil: Record<string, SeoEntry>
}

const metadata = seoMetadata as SeoMetadata

function routeKey(pathname: string) {
  if (pathname === '/') return 'home'
  if (/^\/services\/[^/]+/.test(pathname)) return 'service-detail'
  if (/^\/barangays\/[^/]+/.test(pathname)) return 'barangay-detail'
  if (/^\/news\/[^/]+/.test(pathname)) return 'news-detail'

  const known = [
    'services',
    'hotlines',
    'government',
    'barangays',
    'transparency',
    'tourism',
    'chavacano',
    'news',
    'contact',
    'about',
  ]
  const key = pathname.replace(/^\//, '').split('/')[0]
  return known.includes(key) ? key : 'not-found'
}

function titleWithinLimit(pageTitle: string, site: string) {
  const suffix = ` — ${site}`
  if (pageTitle.length + suffix.length <= 60) return `${pageTitle}${suffix}`
  if (suffix.length >= 60) return suffix.slice(0, 60).trimEnd()
  return `${pageTitle.slice(0, 60 - suffix.length).trimEnd()}${suffix}`
}

function descriptionWithinLimit(description: string) {
  return description.length <= 155 ? description : `${description.slice(0, 152).trimEnd()}...`
}

/**
 * Per-page <title>, description and Open Graph tags (updates the defaults in index.html).
 */
export function usePageMeta(
  title?: string,
  description?: string,
  breadcrumbs?: Array<{ name: string; item: string }>,
) {
  const { t, i18n } = useTranslation()
  const routeLocation = useLocation()
  const site = t('site.name')
  const lang = i18n.resolvedLanguage?.startsWith('fil') ? 'fil' : 'en'
  const route = routeKey(routeLocation.pathname)
  const routeMetadata = metadata[lang][route] ?? metadata.en[route]
  const pageTitle = title ?? routeMetadata?.title ?? site
  const fullTitle = pageTitle === site ? site : titleWithinLimit(pageTitle, site)
  const rawDescription = description ?? routeMetadata?.description ?? t('site.tagline')
  const desc = descriptionWithinLimit(rawDescription)

  useLayoutEffect(() => {
    const canonicalUrl = `${PRODUCTION_URL}${routeLocation.pathname}`
    const socialTitle = route === 'home' ? 'Introducing Better Ternate' : fullTitle

    document.title = fullTitle
    document.documentElement.lang = lang
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', socialTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', site)
    setMeta('property', 'og:locale', lang === 'fil' ? 'fil_PH' : 'en_PH')
    setMeta('property', 'og:image', `${PRODUCTION_URL}/share-image.png`)
    setMeta('property', 'og:image:width', '1200')
    setMeta('property', 'og:image:height', '630')
    setMeta('property', 'og:image:type', 'image/png')
    setMeta(
      'property',
      'og:image:alt',
      'Better Ternate community portal - Unofficial community site',
    )
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', socialTitle)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', `${PRODUCTION_URL}/share-image.png`)
    setMeta(
      'name',
      'twitter:image:alt',
      'Better Ternate community portal - Unofficial community site',
    )
    setLinkRel('canonical', canonicalUrl)

    if (breadcrumbs) {
      let breadcrumbScript = document.head.querySelector<HTMLScriptElement>(
        'script[data-schema="breadcrumb"]',
      )
      if (!breadcrumbScript) {
        breadcrumbScript = document.createElement('script')
        breadcrumbScript.type = 'application/ld+json'
        breadcrumbScript.dataset.schema = 'breadcrumb'
        document.head.append(breadcrumbScript)
      }
      breadcrumbScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((entry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: entry.name,
          item: entry.item,
        })),
      })
    } else {
      document.head.querySelector('script[data-schema="breadcrumb"]')?.remove()
    }
  }, [fullTitle, desc, lang, route, routeLocation.pathname, site, breadcrumbs])
}
