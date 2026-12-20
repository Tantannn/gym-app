import { useEffect, useRef } from 'react'
import { useLanguage } from '@/core/i18n'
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
  const language = useLanguage()
  const scheduledAt = useRef<number | null | undefined>(undefined)
  const scheduledIn = useRef(language)

  useEffect(() => {
    // A language switch isn't activity: re-send the pending alarm at the same time, with the new text.
    if (scheduledIn.current !== language) {
      scheduledIn.current = language
      if (typeof scheduledAt.current === 'number') {
        scheduleFinishReminder(scheduledAt.current, session?.name, formatReminderDelay(finishReminderHours))
        return
      }
    }
    const next = session ? finishReminderAt(Date.now(), finishReminderHours) : null
    if (!needsReschedule(scheduledAt.current, next)) return
    scheduledAt.current = next
    scheduleFinishReminder(next, session?.name, formatReminderDelay(finishReminderHours))
  }, [session, finishReminderHours, language])
}
