import { Languages } from 'lucide-react'
import { LANGUAGES, setLanguage, useLanguage, useTranslation, type Language } from '@/core/i18n'

const CODES = Object.keys(LANGUAGES) as Language[] // keys of a const object: safe
const isCode = (v: string): v is Language => CODES.some((c) => c === v)

/** Menu row with the app language. Native select: the phone's own picker, keyboard and screen reader for free. */
export const LanguageSelect = ({ className }: { readonly className: string }) => {
  const { t } = useTranslation()
  const current = useLanguage()

  return (
    <label className={className}>
      <Languages className="size-5" aria-hidden />
      <span className="flex-1">{t('app.language')}</span>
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
