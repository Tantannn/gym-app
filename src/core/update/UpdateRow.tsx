import { useTranslation } from '@/core/i18n'
import { useUpdateAvailable } from './useUpdateAvailable'

/** Settings and login: always visible while behind, even after the banner was dismissed. */
export const UpdateRow = () => {
  const { t } = useTranslation()
  const release = useUpdateAvailable()

  if (!release) return null

  return (
    <div className="flex items-center gap-2 rounded-lg bg-accent/15 px-3 py-2 text-accent">
      <span className="min-w-0 flex-1">{t('app.update.message', { version: release.version })}</span>
      <a href={release.url} target="_blank" rel="noreferrer" className="shrink-0 font-semibold underline">
        {t('app.update.download')}
      </a>
    </div>
  )
}
