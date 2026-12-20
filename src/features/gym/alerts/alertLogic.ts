// Pure rules for rest-end alerts and the "forgot to finish" reminder. No Capacitor here.
import { t } from '@/core/i18n'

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
  if (hours === 0) return t('settings.alert.off')
  return hours < 1 ? `${Math.round(hours * 60)}m` : `${hours}h`
}

/**
 * Android fixes sound/vibration per channel when it is created, so each combination is its own channel.
 * Bump the `_vN` suffix to change a channel: Android ignores edits to an existing one.
 */
// Sound only: the rest-over vibration is done natively by the workout notification
// (WorkoutNotificationPlugin), which some phones (HyperOS) honour where channel vibration is ignored.
export const REST_CHANNEL = { id: 'rest_sound_v3', name: 'Rest timer' } as const

/** Replaced channels: deleted on start so Android settings don't list them twice. */
export const RETIRED_CHANNEL_IDS = ['rest_sound_vibrate_v1', 'rest_sound_v1', 'rest_sound_vibrate_v2', 'rest_sound_v2', 'rest_vibrate_v1'] as const

export const REMINDER_CHANNEL = { id: 'reminders_v1', name: 'Workout reminders', silent: false, vibration: true } as const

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
