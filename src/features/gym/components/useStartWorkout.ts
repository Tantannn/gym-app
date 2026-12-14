import { askConfirm } from '@/ui'
import { ensureNotificationPermission } from '../alerts/notifications'
import { getActiveSession, setActiveSession } from '../session/activeSessionStore'
import { startSession, type SessionSource } from '../session/sessionLogic'

export type StartResult = 'started' | 'kept'

/** Starts a workout, asking first when one is already running. Navigation stays with the caller. */
export const useStartWorkout = (uid: string) => {
  const startWorkout = async (source: SessionSource | null): Promise<StartResult> => {
    const keepCurrent =
      getActiveSession(uid) !== null &&
      !(await askConfirm({
        title: 'Workout in progress',
        message: 'Discard it and start a new one?',
        confirmLabel: 'Discard and Start New',
        cancelLabel: 'Keep Current Workout',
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
