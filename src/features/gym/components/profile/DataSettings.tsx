import { APP_VERSION_LABEL } from '@/core/appVersion'
import { forgetSyncMarkers } from '@/core/firestore/deltaSync'
import { askConfirm } from '@/ui'

/** Escape hatch for delta sync: re-download everything once, e.g. if something deleted elsewhere still shows. */
export const DataSettings = () => {
  const resync = async () => {
    const ok = await askConfirm({
      title: 'Re-download all data?',
      message: 'Everything is fetched from the server once more. Use this if this phone shows something that was changed elsewhere.',
      confirmLabel: 'Re-download',
    })
    if (!ok) return
    forgetSyncMarkers()
    window.location.reload()
  }

  return (
    <div className="space-y-2 text-sm">
      <p className="text-muted">
        Your data lives on this phone. Only changes are sent to or fetched from the server.
      </p>
      <button type="button" onClick={() => void resync()} className="h-11 w-full rounded-lg bg-surface-2 font-medium text-accent">
        Re-download all data
      </button>
      <p className="text-center text-xs text-muted">Version {APP_VERSION_LABEL}</p>
    </div>
  )
}
