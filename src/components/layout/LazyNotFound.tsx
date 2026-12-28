import { lazy, Suspense } from 'react'

const NotFound = lazy(() => import('@/routes/NotFound'))

/** The 404 page for detail routes with an unknown slug, loaded only when it is needed. */
export default function LazyNotFound() {
  return (
    <Suspense fallback={null}>
      <NotFound />
    </Suspense>
  )
}
