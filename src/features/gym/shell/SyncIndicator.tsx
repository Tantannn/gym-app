import { CloudCheck, CloudOff, LoaderCircle, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { forceSync, useSyncState, type ForceSyncResult, type SyncState } from '@/core/firestore/syncStatus'
import { useTranslation } from '@/core/i18n'

// text/label are translation keys.
const STATE = {
  synced: { Icon: CloudCheck, text: null, label: 'app.sync.syncedLabel', tone: 'text-muted' },
  syncing: { Icon: LoaderCircle, text: 'app.sync.syncing', label: 'app.sync.syncingLabel', tone: 'text-muted' },
  offline: { Icon: CloudOff, text: 'app.sync.offline', label: 'app.sync.offlineLabel', tone: 'text-muted' },
  offlinePending: { Icon: CloudOff, text: 'app.sync.pending', label: 'app.sync.pendingLabel', tone: 'text-gold' },
} as const satisfies Record<SyncState, { Icon: LucideIcon; text: string | null; label: string; tone: string }>

const RESULT = {
  synced: 'app.sync.synced',
  offline: 'app.sync.stillOffline',
  timeout: 'app.sync.timeout',
} as const satisfies Record<ForceSyncResult, string>

const RESULT_MS = 2500

/** Title-row status: quiet when synced, visible when uploading or offline. Tap to sync now. */
export const SyncIndicator = () => {
  const { t } = useTranslation()
  const state = useSyncState()

  const [result, setResult] = useState<ForceSyncResult | null>(null)

  const { Icon, text, label, tone } = STATE[state]

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), RESULT_MS)
    return () => clearTimeout(timer)
  }, [result])

  const syncNow = async () => {
    setResult(null)
    setResult(await forceSync())
  }

  const shownKey = result ? RESULT[result] : text
  const shown = shownKey && t(shownKey)
  return (
    <button
      type="button"
      onClick={() => void syncNow()}
      aria-label={t('app.sync.syncNow', { label: t(label) })}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent ${shown ? 'bg-surface' : ''} ${tone}`}
    >
      <Icon className={`size-5 ${state === 'syncing' ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden />
      {shown && (
        <span role="status" className="whitespace-nowrap">
          {shown}
        </span>
      )}
    </button>
  )
}
