import { forgetSyncMarkers } from '@/core/firestore/deltaSync'
import { useTranslation } from '@/core/i18n'
import { askConfirm, Button } from '@/ui'
import { BackupButtons } from './backup/BackupButtons'

/** Rows for a SettingsGroup: backup file, and the escape hatch for delta sync: re-download everything once, e.g. if something deleted elsewhere still shows. */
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
    <>
      <div className="p-4 text-sm">
        <BackupButtons />
      </div>
      <div className="space-y-3 p-4 text-sm">
        <p className="text-muted">{t('settings.dataSync.hint')}</p>
        <Button onClick={() => void resync()} className="w-full">
          {t('settings.dataSync.button')}
        </Button>
      </div>
    </>
  )
}
