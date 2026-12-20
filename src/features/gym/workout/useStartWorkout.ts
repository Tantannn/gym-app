import { useTranslation } from '@/core/i18n'
import { askConfirm } from '@/ui'
import { ensureNotificationPermission } from '../alerts/notifications'
import { getActiveSession, setActiveSession } from './activeSessionStore'
import { startSession, type SessionSource } from './sessionLogic'

export type StartResult = 'started' | 'kept'

/** Starts a workout, asking first when one is already running. Navigation stays with the caller. */
export const useStartWorkout = (uid: string) => {
  const { t } = useTranslation()

  const startWorkout = async (source: SessionSource | null): Promise<StartResult> => {
    const keepCurrent =
      getActiveSession(uid) !== null &&
      !(await askConfirm({
        title: t('routines.start.inProgressTitle'),
        message: t('routines.start.inProgressMessage'),
        confirmLabel: t('routines.start.discardAndStart'),
        cancelLabel: t('routines.start.keepCurrent'),
        tone: 'danger',
      }))
    if (keepCurrent) return 'kept'
    // Ask now, before the first rest alert needs it (Android 13+ prompt, once).
    void ensureNotificationPermission()
    setActiveSession(uid, startSession(source))
    return 'started'
  }

  return startWorkout
}
