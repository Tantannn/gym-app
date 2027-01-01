import i18next from 'i18next'
import { useSyncExternalStore } from 'react'
import { initReactI18next } from 'react-i18next'
import { formatNumber } from './formatNumber'
import { en } from './locales/en'
import { vi } from './locales/vi'

/** Add a language: a locale file typed `Translation` + one entry here. The Profile switch lists them all. */
export const LANGUAGES = {
  en: { name: 'English', flag: '🇬🇧' },
  vi: { name: 'Tiếng Việt', flag: '🇻🇳' },
} as const satisfies Record<string, { readonly name: string; readonly flag: string }>
export type Language = keyof typeof LANGUAGES

declare module 'i18next' {
  interface CustomTypeOptions {
    readonly defaultNS: 'translation'
    readonly resources: { readonly translation: typeof en }
  }
}

// Device-local, like the alert prefs.
const KEY = 'language'

const isLanguage = (v: string | null): v is Language => v !== null && Object.hasOwn(LANGUAGES, v)

const readInitial = (): Language => {
  try {
    const saved = localStorage.getItem(KEY)
    if (isLanguage(saved)) return saved
  } catch {
    /* storage unavailable: fall through to the phone's language */
  }
  // No DOM = unit tests in Node: always English, whatever the machine's locale.
  if (typeof document === 'undefined') return 'en'
  return navigator.language.toLowerCase().startsWith('vi') ? 'vi' : 'en'
}

// Logic modules call `t`, and their unit tests run in Node: no DOM there.
const setDocumentLang = (lng: Language) => {
  if (typeof document !== 'undefined') document.documentElement.lang = lng
}

const initial = readInitial()
setDocumentLang(initial)

// Resources are bundled, so init is synchronous: `t` works at import time, also outside React.
void i18next.use(initReactI18next).init({
  lng: initial,
  fallbackLng: 'en',
  resources: { en: { translation: en }, vi: { translation: vi } },
  interpolation: { escapeValue: false }, // React escapes
  initAsync: false,
})

// {{count, number}} in a translation: for counts that can pass 999. Plain {{year}} stays ungrouped.
i18next.services.formatter?.add('number', (value: unknown) => (typeof value === 'number' ? formatNumber(value) : String(value)))

export const t = i18next.t.bind(i18next)

export const setLanguage = (lng: Language): void => {
  void i18next.changeLanguage(lng)
  setDocumentLang(lng)
  try {
    localStorage.setItem(KEY, lng)
  } catch {
    /* non-critical */
  }
}

const subscribe = (l: () => void) => {
  i18next.on('languageChanged', l)
  return () => i18next.off('languageChanged', l)
}

export const useLanguage = (): Language => useSyncExternalStore(subscribe, () => (isLanguage(i18next.language) ? i18next.language : 'en'))
