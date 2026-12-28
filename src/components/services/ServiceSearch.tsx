import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useSearch } from '@/hooks/useSearch'

/** Search box for the Services banner. Opens the site search with what was typed. */
export function ServiceSearch() {
  const { t } = useTranslation()
  const { openSearch } = useSearch()
  const [query, setQuery] = useState('')

  return (
    <form
      role="search"
      className="mt-6 max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault()
        openSearch(query)
      }}
    >
      <label htmlFor="service-search" className="mb-2 block font-semibold">
        {t('services.searchLabel')}
      </label>
      <div className="flex gap-2 rounded-lg bg-bg p-2 shadow-md">
        <input
          id="service-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('services.searchPlaceholder')}
          className="block min-h-12 w-full min-w-0 rounded-md bg-bg px-3 text-base text-text placeholder:text-muted"
        />
        <Button type="submit" variant="accent" className="min-h-12">
          <Search aria-hidden className="size-5" />
          <span className="max-sm:sr-only">{t('header.search')}</span>
        </Button>
      </div>
    </form>
  )
}
