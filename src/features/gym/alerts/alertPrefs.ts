import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { ALARM_SOUNDS, DEFAULT_ALERT_PREFS, FINISH_REMINDER_HOURS, type AlarmKind, type AlarmPrefs, type AlertPrefs } from './alertLogic'

// Device-local, like the weight prefs: alerts belong to this phone, not the account.
const KEY = 'gymAlertPrefs'

/** Up to 1.6.0 one flat set of values served both timers. */
const sharedAlarmSchema = z
  .object({
    restSound: z.boolean().catch(DEFAULT_ALERT_PREFS.rest.soundOn),
    alarmSound: z.enum(ALARM_SOUNDS).catch(DEFAULT_ALERT_PREFS.rest.sound),
    restVibrate: z.boolean().catch(DEFAULT_ALERT_PREFS.rest.vibrate),
  })
  .transform((p): AlarmPrefs => ({ soundOn: p.restSound, sound: p.alarmSound, vibrate: p.restVibrate }))

const alarmSchema = (fallback: AlarmPrefs) =>
  z
    .object({
      soundOn: z.boolean().catch(fallback.soundOn),
      sound: z.enum(ALARM_SOUNDS).catch(fallback.sound),
      vibrate: z.boolean().catch(fallback.vibrate),
    })
    .catch(fallback)

/** Stored values; what is missing or damaged falls back to the old shared values, then to the defaults. */
export const parseAlertPrefs = (raw: unknown): AlertPrefs => {
  const shared = sharedAlarmSchema.parse(raw)
  return z
    .object({
      rest: alarmSchema(shared),
      timer: alarmSchema(shared),
      finishReminderHours: z
        .number()
        .refine((h) => FINISH_REMINDER_HOURS.some((o) => o === h))
        .catch(DEFAULT_ALERT_PREFS.finishReminderHours),
    })
    .parse(raw)
}

const load = (): AlertPrefs => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? parseAlertPrefs(JSON.parse(raw)) : DEFAULT_ALERT_PREFS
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

export const setAlarmPrefs = (kind: AlarmKind, patch: Partial<AlarmPrefs>): void =>
  setAlertPrefs({ [kind]: { ...current[kind], ...patch } })

/** Non-reactive read, for event handlers. */
export const getAlertPrefs = (): AlertPrefs => current

export const subscribeAlertPrefs = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useAlertPrefs = (): AlertPrefs => useSyncExternalStore(subscribeAlertPrefs, () => current)
