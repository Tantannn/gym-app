import { Languages } from 'lucide-react'
import { LANGUAGES, setLanguage, useLanguage, useTranslation, type Language } from '@/core/i18n'
import { IconTile } from '@/ui'

const CODES = Object.keys(LANGUAGES) as Language[] // keys of a const object: safe
const isCode = (v: string): v is Language => CODES.some((c) => c === v)

/** Settings row with the app language. Native select: the phone's own picker, keyboard and screen reader for free. */
export const LanguageSelect = () => {
  const { t } = useTranslation()
  const current = useLanguage()

  return (
    <label className="flex min-h-14 items-center gap-3 px-4">
      <IconTile icon={Languages} tone="accent" />
      <span className="min-w-0 flex-1">{t('app.language')}</span>
      <select
        value={current}
        onChange={(e) => isCode(e.target.value) && setLanguage(e.target.value)}
        className="h-9 rounded-md bg-surface-2 px-2 text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {CODES.map((code) => (
          <option key={code} value={code} lang={code}>
            {LANGUAGES[code].flag} {LANGUAGES[code].name}
          </option>
        ))}
      </select>
    </label>
  )
}
