import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ExternalLink,
  Flag,
  Landmark,
  Map as MapIcon,
  Trees,
  Umbrella,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader'
import { Group } from '@/components/town/Group'
import { Container } from '@/components/ui/Container'
import { SampleBadge, SampleScope } from '@/components/ui/SampleBadge'
import { Skeleton } from '@/components/ui/Skeleton'
import { getTourismSpots } from '@/lib/content'
import { pick } from '@/lib/format'
import type { TourismSpot } from '@/lib/schemas'

const TourismMap = lazy(() => import('@/components/TourismMap'))

/** Also the display order. */
const CATEGORIES: [TourismSpot['category'], LucideIcon][] = [
  ['beach', Umbrella],
  ['nature', Trees],
  ['heritage', Landmark],
  ['landmark', Flag],
  ['food', Utensils],
]

const osmLink = (lat: number, lng: number) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`

/** True once the element scrolls near the viewport (then stays true). */
function useNearViewport<T extends Element>() {
  const ref = useRef<T>(null)
  // No IntersectionObserver (old browsers, jsdom): just show the map.
  const [near, setNear] = useState(() => !('IntersectionObserver' in window))
  useEffect(() => {
    if (!ref.current || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      rootMargin: '200px',
    })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [near])
  return [ref, near] as const
}

export default function Tourism() {
  const { t, i18n } = useTranslation()
  const spots = getTourismSpots()
  const groups = CATEGORIES.map(([category, Icon]) => ({
    category,
    Icon,
    items: spots.filter((s) => s.category === category),
  })).filter((g) => g.items.length)
  const [mapRef, showMap] = useNearViewport<HTMLDivElement>()

  return (
    <>
      <PageHeader title={t('pages.tourism')} description={t('tourism.lead')} />
      <SampleScope items={spots}>
        <Container className="grid gap-x-8 gap-y-10 py-8 md:py-12 lg:grid-cols-[3fr_2fr]">
          <div className="grid content-start gap-x-4 gap-y-8 sm:grid-cols-2">
            {groups.map(({ category, Icon, items }) => (
              <Group key={category} Icon={Icon} title={t(`tourism.categories.${category}`)}>
                <ul className="space-y-4">
                  {items.map((s) => (
                    <li
                      key={s.slug}
                      className="flex flex-col items-start rounded-lg border border-border bg-bg p-5 shadow-sm"
                    >
                      <h3 className="text-lg font-bold">{s.name}</h3>
                      <p className="mt-1 mb-3 text-sm text-muted">
                        {pick(i18n.language, s.description_en, s.description_fil)}
                      </p>
                      <SampleBadge sample={s.sample} />
                      <a
                        href={osmLink(s.lat, s.lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t('tourism.openMap')}: ${s.name}`}
                        className="mt-1 inline-flex min-h-tap items-center gap-2 text-sm font-medium text-primary underline"
                      >
                        <ExternalLink aria-hidden className="size-4 shrink-0" />
                        {t('tourism.openMap')}
                      </a>
                    </li>
                  ))}
                </ul>
              </Group>
            ))}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <Group Icon={MapIcon} title={t('tourism.map')}>
              <p className="mb-3 text-sm text-muted">{t('tourism.mapLead')}</p>
              {/* Fixed height reserves space so the lazy map doesn't shift the layout;
                `isolate` keeps Leaflet's z-indexes below the sticky header. */}
              <div
                ref={mapRef}
                className="isolate h-80 overflow-hidden rounded-lg border border-border bg-surface md:h-[28rem]"
              >
                {showMap && (
                  <Suspense fallback={<Skeleton className="size-full" />}>
                    <TourismMap spots={spots} />
                  </Suspense>
                )}
              </div>
            </Group>
          </div>
        </Container>
      </SampleScope>
    </>
  )
}
