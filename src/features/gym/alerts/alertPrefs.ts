import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { ALARM_SOUNDS, DEFAULT_ALERT_PREFS, FINISH_REMINDER_HOURS, type AlertPrefs } from './alertLogic'

// Device-local, like the weight prefs: alerts belong to this phone, not the account.
const KEY = 'gymAlertPrefs'

const prefsSchema = z.object({
  restSound: z.boolean().catch(DEFAULT_ALERT_PREFS.restSound),
  alarmSound: z.enum(ALARM_SOUNDS).catch(DEFAULT_ALERT_PREFS.alarmSound),
  restVibrate: z.boolean().catch(DEFAULT_ALERT_PREFS.restVibrate),
  finishReminderHours: z
    .number()
    .refine((h) => FINISH_REMINDER_HOURS.some((o) => o === h))
    .catch(DEFAULT_ALERT_PREFS.finishReminderHours),
})

const load = (): AlertPrefs => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? prefsSchema.parse(JSON.parse(raw)) : DEFAULT_ALERT_PREFS
  } catch {
    return DEFAULT_ALERT_PREFS
  }
}

let current = load()
const listeners = new Set<() => void>()

export const setAlertPrefs = (patch: Partial<AlertPrefs>): void => {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    /* non-critical */
  }
  listeners.forEach((l) => l())
}

/** Non-reactive read, for event handlers. */
export const getAlertPrefs = (): AlertPrefs => current

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useAlertPrefs = (): AlertPrefs => useSyncExternalStore(subscribe, () => current)
