import { X } from 'lucide-react'
import { useTranslation } from '@/core/i18n'
import { Pressable } from '@/ui'
import { dismissUpdate, useDismissedUpdate } from './dismissedUpdate'
import { useUpdateAvailable } from './useUpdateAvailable'

/** "New version available" strip. The X hides it for that version for good; Profile still lists the update. */
export const UpdateBanner = () => {
  const { t } = useTranslation()
  const release = useUpdateAvailable()
  const dismissed = useDismissedUpdate()

  if (!release || dismissed === release.version) return null

  return (
    <div role="status" className="flex items-center gap-2 bg-accent/15 px-4 py-2 text-sm text-accent">
      <span className="min-w-0 flex-1">{t('app.update.message', { version: release.version })}</span>
      <a href={release.url} target="_blank" rel="noreferrer" className="shrink-0 font-semibold underline">
        {t('app.update.download')}
      </a>
      <Pressable aria-label={t('app.update.dismiss')} onClick={() => dismissUpdate(release.version)} className="shrink-0 p-1">
        <X className="size-4" aria-hidden />
      </Pressable>
    </div>
  )
}
