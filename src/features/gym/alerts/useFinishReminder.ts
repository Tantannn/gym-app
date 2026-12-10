import { useEffect, useRef } from 'react'
import type { ActiveSession } from '../types'
import { finishReminderAt, formatReminderDelay, needsReschedule } from './alertLogic'
import { useAlertPrefs } from './alertPrefs'
import { scheduleFinishReminder } from './notifications'

/**
 * Keeps one "Still training?" alarm N hours after the last change to the running workout.
 * Every session edit is a new object, so it counts as activity; finishing/discarding (null) cancels.
 */
export const useFinishReminder = (session: ActiveSession | null): void => {
  const { finishReminderHours } = useAlertPrefs()
  const scheduledAt = useRef<number | null | undefined>(undefined)

  useEffect(() => {
    const next = session ? finishReminderAt(Date.now(), finishReminderHours) : null
    if (!needsReschedule(scheduledAt.current, next)) return
    scheduledAt.current = next
    scheduleFinishReminder(next, session?.name, formatReminderDelay(finishReminderHours))
  }, [session, finishReminderHours])
}
