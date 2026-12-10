// Pure rules for rest-end alerts and the "forgot to finish" reminder. No Capacitor here.

export type AlertPrefs = {
  readonly restSound: boolean
  readonly restVibrate: boolean
  /** Hours without any change before "still training?" fires. 0 = off. */
  readonly finishReminderHours: number
}

export const FINISH_REMINDER_HOURS = [0, 0.5, 1, 2, 3] as const

export const DEFAULT_ALERT_PREFS: AlertPrefs = { restSound: true, restVibrate: true, finishReminderHours: 1 }

/** "30m", "1h"; 0 = "Off". */
export const formatReminderDelay = (hours: number): string => {
  if (hours === 0) return 'Off'
  return hours < 1 ? `${Math.round(hours * 60)}m` : `${hours}h`
}

/**
 * Android fixes sound/vibration per channel when it is created, so each combination is its own channel.
 * Bump the `_vN` suffix to change a channel: Android ignores edits to an existing one.
 */
export const REST_CHANNELS = {
  soundVibrate: { id: 'rest_sound_vibrate_v2', name: 'Rest timer', silent: false, vibration: true },
  sound: { id: 'rest_sound_v2', name: 'Rest timer (sound only)', silent: false, vibration: false },
  vibrate: { id: 'rest_vibrate_v1', name: 'Rest timer (vibrate only)', silent: true, vibration: true },
} as const

/** Replaced channels: deleted on start so Android settings don't list them twice. */
export const RETIRED_CHANNEL_IDS = ['rest_sound_vibrate_v1', 'rest_sound_v1'] as const

export type RestChannelKey = keyof typeof REST_CHANNELS

export const REMINDER_CHANNEL = { id: 'reminders_v1', name: 'Workout reminders', silent: false, vibration: true } as const

/** Which channel a rest alert uses; null = both off, so nothing is scheduled. */
export const restChannelFor = (prefs: Pick<AlertPrefs, 'restSound' | 'restVibrate'>): RestChannelKey | null => {
  if (prefs.restSound && prefs.restVibrate) return 'soundVibrate'
  if (prefs.restSound) return 'sound'
  if (prefs.restVibrate) return 'vibrate'
  return null
}

const HOUR_MS = 3_600_000

/** When the finish reminder should fire after the last change, or null when turned off. */
export const finishReminderAt = (lastChangeMs: number, hours: number): number | null =>
  hours > 0 ? lastChangeMs + hours * HOUR_MS : null

/** Skip native calls when the reminder would move by less than this (every set edit counts as activity). */
export const RESCHEDULE_MIN_MS = 60_000

/** `scheduledAt` undefined = unknown (fresh app start: an old alarm may still be pending), so always sync. */
export const needsReschedule = (scheduledAt: number | null | undefined, nextAt: number | null): boolean => {
  if (scheduledAt === undefined) return true
  if (scheduledAt === null || nextAt === null) return scheduledAt !== nextAt
  return Math.abs(nextAt - scheduledAt) >= RESCHEDULE_MIN_MS
}
