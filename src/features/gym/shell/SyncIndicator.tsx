import { CloudCheck, CloudOff, LoaderCircle, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { forceSync, useSyncState, type ForceSyncResult, type SyncState } from '@/core/firestore/syncStatus'

const STATE = {
  synced: { Icon: CloudCheck, text: null, label: 'All changes saved online', tone: 'text-muted' },
  syncing: { Icon: LoaderCircle, text: 'Syncing…', label: 'Uploading changes', tone: 'text-muted' },
  offline: { Icon: CloudOff, text: 'Offline', label: 'Offline. Everything is saved on this phone', tone: 'text-muted' },
  offlinePending: {
    Icon: CloudOff,
    text: 'Not uploaded yet',
    label: "Offline. New changes are saved on this phone and upload when you're back online",
    tone: 'text-gold',
  },
} as const satisfies Record<SyncState, { Icon: LucideIcon; text: string | null; label: string; tone: string }>

const RESULT = {
  synced: 'Synced',
  offline: 'Still offline',
  timeout: 'Taking longer than usual',
} as const satisfies Record<ForceSyncResult, string>

const RESULT_MS = 2500

/** Title-row status: quiet when synced, visible when uploading or offline. Tap to sync now. */
export const SyncIndicator = () => {
  const state = useSyncState()

  const [result, setResult] = useState<ForceSyncResult | null>(null)

  const { Icon, text, label, tone } = STATE[state]

  useEffect(() => {
    if (!result) return
    const t = setTimeout(() => setResult(null), RESULT_MS)
    return () => clearTimeout(t)
  }, [result])

  const syncNow = async () => {
    setResult(null)
    setResult(await forceSync())
  }

  const shown = result ? RESULT[result] : text
  return (
    <button
      type="button"
      onClick={() => void syncNow()}
      aria-label={`${label}. Sync now`}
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
