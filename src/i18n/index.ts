import i18n, { type BackendModule } from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'

export const LANGUAGES = ['en', 'fil'] as const
const STORAGE_KEY = 'bt-lang'

function savedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage blocked (private mode etc.)
  }
}

const initial = savedLanguage() === 'fil' ? 'fil' : 'en'

/**
 * English is bundled because it is also the fallback. Filipino is a separate file, fetched only
 * by people who use it (and cached for offline use by the service worker).
 */
const loadLocale: BackendModule = {
  type: 'backend',
  init: () => {},
  read: (_lng, _ns, done) => {
    import('./locales/fil.json').then(
      (m) => done(null, m.default),
      (e: Error) => done(e, false),
    )
  },
}

/** Resolves when the saved language is loaded, so the first paint is already in it. */
export const i18nReady = i18n
  .use(initReactI18next)
  .use(loadLocale)
  .init({
    resources: { en: { translation: en } },
    partialBundledLanguages: true,
    lng: initial,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

document.documentElement.lang = initial

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
  try {
    localStorage.setItem(STORAGE_KEY, lng)
  } catch {
    // not persisted; still works for this visit
  }
})

export default i18n
