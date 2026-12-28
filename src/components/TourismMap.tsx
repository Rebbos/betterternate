import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { TourismSpot } from '@/lib/schemas'
import { OSM_COPYRIGHT_URL } from '@/lib/site'

/** Leaflet + OpenStreetMap. Loaded lazily (own chunk) by the Tourism page. */
export default function TourismMap({ spots }: { spots: TourismSpot[] }) {
  const { t } = useTranslation()
  const el = useRef<HTMLDivElement>(null)
  const attribution = `&copy; <a href="${OSM_COPYRIGHT_URL}">OpenStreetMap</a> ${t('tourism.osmContributors')}`
  const zoomInTitle = t('tourism.zoomIn')
  const zoomOutTitle = t('tourism.zoomOut')

  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, { scrollWheelZoom: false, zoomControl: false })
    L.control.zoom({ position: 'bottomleft', zoomInTitle, zoomOutTitle }).addTo(map)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution,
    }).addTo(map)
    for (const s of spots) {
      // Text node, not an HTML string: Leaflet popups would otherwise render content as HTML.
      const label = document.createElement('strong')
      label.textContent = s.name
      // Token classes override Leaflet's colour attributes. The tiles are light in both themes,
      // so the marker uses the dark banner colour with a white ring, not `primary`.
      L.circleMarker([s.lat, s.lng], {
        radius: 11,
        weight: 3,
        fillOpacity: 1,
        className: 'fill-hero-bg stroke-hero-text',
      })
        .bindPopup(label, { closeButton: false }) // tapping the map closes it
        .addTo(map)
    }
    map.fitBounds(L.latLngBounds(spots.map((s) => [s.lat, s.lng])), {
      padding: [32, 32],
      maxZoom: 14,
    })
    return () => {
      map.remove()
    }
  }, [spots, attribution, zoomInTitle, zoomOutTitle])

  return (
    <div
      ref={el}
      // Leaflet draws 30px zoom buttons; grow them to the 44px tap target.
      className="size-full [&_.leaflet-bar_a]:flex! [&_.leaflet-bar_a]:size-tap! [&_.leaflet-bar_a]:items-center [&_.leaflet-bar_a]:justify-center"
    />
  )
}
