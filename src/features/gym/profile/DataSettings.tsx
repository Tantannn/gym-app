import { APP_VERSION_LABEL } from '@/core/appVersion'
import { forgetSyncMarkers } from '@/core/firestore/deltaSync'
import { useTranslation } from '@/core/i18n'
import { UpdateRow } from '@/core/update/UpdateRow'
import { askConfirm, Button } from '@/ui'
import { BackupButtons } from './backup/BackupButtons'

/** App update, backup file, and the escape hatch for delta sync: re-download everything once, e.g. if something deleted elsewhere still shows. */
export const DataSettings = () => {
  const { t } = useTranslation()

  const resync = async () => {
    const ok = await askConfirm({
      title: t('settings.dataSync.confirmTitle'),
      message: t('settings.dataSync.confirmMessage'),
      confirmLabel: t('settings.dataSync.confirm'),
    })
    if (!ok) return
    forgetSyncMarkers()
    window.location.reload()
  }

  return (
    <div className="space-y-2 text-sm">
      <UpdateRow />
      <BackupButtons />
      <p className="text-muted">
        {t('settings.dataSync.hint')}
      </p>
      <Button onClick={() => void resync()} className="w-full">
        {t('settings.dataSync.button')}
      </Button>
      <p className="text-center text-xs text-muted">{t('settings.dataSync.version', { version: APP_VERSION_LABEL })}</p>
    </div>
  )
}
