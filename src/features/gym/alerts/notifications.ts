import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { t } from '@/core/i18n'
import { REMINDER_CHANNEL, REST_CHANNEL, RETIRED_CHANNEL_IDS, type AlertPrefs } from './alertLogic'

// Android system notifications: they fire with the screen off or the app closed.
// On the web (dev server) every call is a no-op; restTimer vibrates in-page instead.
export const nativeAlerts = Capacitor.isNativePlatform()

const IDS = { rest: 1001, finishReminder: 1002 } as const
/** In res/raw, made by scripts/gen-rest-sound.mjs: a short two-note chime, like a message tone. */
const REST_SOUND = 'rest_chime.wav'
const HIGH = 4 // heads-up banner

// Calls run one after another, so a quick Skip after +15s can't be overtaken by the older schedule.
let queue: Promise<void> = Promise.resolve()
const enqueue = (job: () => Promise<void>): void => {
  queue = queue.then(job).catch((err: unknown) => console.error('[alerts]', err))
}

let channels: Promise<void> | null = null
const ensureChannels = (): Promise<void> => {
  channels ??= Promise.all([
    LocalNotifications.createChannel({ id: REST_CHANNEL.id, name: REST_CHANNEL.name, importance: HIGH, visibility: 1, vibration: false, sound: REST_SOUND }),
    LocalNotifications.createChannel({
      id: REMINDER_CHANNEL.id,
      name: REMINDER_CHANNEL.name,
      importance: HIGH,
      visibility: 1,
      vibration: REMINDER_CHANNEL.vibration,
    }),
    ...RETIRED_CHANNEL_IDS.map((id) => LocalNotifications.deleteChannel({ id })),
  ]).then(() => undefined)
  return channels
}

const clear = async (id: number) => {
  await LocalNotifications.cancel({ notifications: [{ id }] })
  await LocalNotifications.removeDeliveredNotificationsById({ ids: [id] })
}

const scheduleOne = async (n: LocalNotificationSchema) => {
  await ensureChannels()
  await LocalNotifications.schedule({ notifications: [n] })
}

export type NotificationAccess = 'granted' | 'denied' | 'ask' | 'unsupported'

/** Without it no alert or workout notification shows: surfaced in the alert settings. */
export const notificationAccess = async (): Promise<NotificationAccess> => {
  if (!nativeAlerts) return 'unsupported'
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'granted') return 'granted'
  return display === 'denied' ? 'denied' : 'ask'
}

/** Asks for the Android 13+ notification permission once; later calls return the stored answer. */
export const ensureNotificationPermission = async (): Promise<boolean> => {
  if (!nativeAlerts) return false
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'granted') return true
  if (display === 'denied') return false
  return (await LocalNotifications.requestPermissions()).display === 'granted'
}

type RestAlert = {
  readonly exerciseName: string
  readonly endsAt: number
  /** e.g. "Squat (Barbell) · Set 2/3"; omitted when every set is ticked. */
  readonly upNext?: string
}

/**
 * Replaces any pending rest alert: the chime, so only with sound on (vibration is native, see alertLogic).
 * Exact alarm: on time even in Doze (USE_EXACT_ALARM in the manifest).
 */
export const scheduleRestEnd = (rest: RestAlert, prefs: Pick<AlertPrefs, 'restSound'>): void => {
  if (!nativeAlerts) return
  enqueue(async () => {
    await clear(IDS.rest)
    if (!prefs.restSound || rest.endsAt <= Date.now()) return
    await scheduleOne({
      id: IDS.rest,
      title: t('settings.alarm.restTitle'),
      body: rest.upNext ? t('settings.alarm.restNext', { next: rest.upNext }) : t('settings.alarm.restAfter', { name: rest.exerciseName }),
      channelId: REST_CHANNEL.id,
      schedule: { at: new Date(rest.endsAt), allowWhileIdle: true },
      autoCancel: true,
    })
  })
}

/** Rest skipped or closed: drop the pending alert and the banner if it already fired. */
export const clearRestEnd = (): void => {
  if (nativeAlerts) enqueue(() => clear(IDS.rest))
}

/**
 * null cancels. Exact: an inexact alarm can arrive hours late in Doze, after the workout's
 * duration is already wrong. `idleLabel` e.g. "1h", for the text.
 */
export const scheduleFinishReminder = (at: number | null, workoutName = '', idleLabel = ''): void => {
  if (!nativeAlerts) return
  enqueue(async () => {
    await clear(IDS.finishReminder)
    if (at === null) return
    await scheduleOne({
      id: IDS.finishReminder,
      title: t('settings.alarm.finishTitle'),
      body: t('settings.alarm.finishBody', {
        name: workoutName || t('settings.alarm.yourWorkout'),
        idle: idleLabel || t('settings.alarm.aWhile'),
      }),
      channelId: REMINDER_CHANNEL.id,
      schedule: { at: new Date(at), allowWhileIdle: true },
      autoCancel: true,
    })
  })
}
