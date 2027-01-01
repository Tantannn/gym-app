import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { t } from '@/core/i18n'
import { REMINDER_CHANNEL, RETIRED_CHANNEL_IDS, SOUND_CHANNELS, type AlarmSound, type AlertPrefs } from './alertLogic'

// Android system notifications: they fire with the screen off or the app closed.
// On the web (dev server) every call is a no-op; restTimer vibrates in-page instead.
export const nativeAlerts = Capacitor.isNativePlatform()

const IDS = { rest: 1001, finishReminder: 1002, timer: 1003 } as const
const HIGH = 4 // heads-up banner

// Calls run one after another, so a quick Skip after +15s can't be overtaken by the older schedule.
let queue: Promise<void> = Promise.resolve()
const enqueue = (job: () => Promise<void>): void => {
  queue = queue.then(job).catch((err: unknown) => console.error('[alerts]', err))
}

let channels: Promise<void> | null = null
const ensureChannels = (): Promise<void> => {
  channels ??= Promise.all([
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

const soundChannels = new Map<AlarmSound, Promise<void>>()
/** Created when first used, so Android's settings list only the sounds you picked. */
const ensureSoundChannel = (sound: AlarmSound): Promise<void> => {
  const existing = soundChannels.get(sound)
  if (existing) return existing
  const { id, name, file } = SOUND_CHANNELS[sound]
  const created = LocalNotifications.createChannel({ id, name, importance: HIGH, visibility: 1, vibration: false, sound: file })
  soundChannels.set(sound, created)
  return created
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

type SoundPrefs = Pick<AlertPrefs, 'restSound' | 'alarmSound'>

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
export const scheduleRestEnd = (rest: RestAlert, prefs: SoundPrefs): void => {
  if (!nativeAlerts) return
  enqueue(async () => {
    await clear(IDS.rest)
    if (!prefs.restSound || rest.endsAt <= Date.now()) return
    await ensureSoundChannel(prefs.alarmSound)
    await scheduleOne({
      id: IDS.rest,
      title: t('settings.alarm.restTitle'),
      body: rest.upNext ? t('settings.alarm.restNext', { next: rest.upNext }) : t('settings.alarm.restAfter', { name: rest.exerciseName }),
      channelId: SOUND_CHANNELS[prefs.alarmSound].id,
      schedule: { at: new Date(rest.endsAt), allowWhileIdle: true },
      autoCancel: true,
    })
  })
}

/** Rest skipped or closed: drop the pending alert and the banner if it already fired. */
export const clearRestEnd = (): void => {
  if (nativeAlerts) enqueue(() => clear(IDS.rest))
}

/** The timer you start by hand. Unlike the rest alert it also rings with the app open. */
export const scheduleTimerEnd = (endsAt: number, prefs: SoundPrefs): void => {
  if (!nativeAlerts) return
  enqueue(async () => {
    await clear(IDS.timer)
    if (!prefs.restSound || endsAt <= Date.now()) return
    await ensureSoundChannel(prefs.alarmSound)
    await scheduleOne({
      id: IDS.timer,
      title: t('settings.alarm.timerTitle'),
      body: t('settings.alarm.timerBody'),
      channelId: SOUND_CHANNELS[prefs.alarmSound].id,
      schedule: { at: new Date(endsAt), allowWhileIdle: true },
      autoCancel: true,
    })
  })
}

export const clearTimerEnd = (): void => {
  if (nativeAlerts) enqueue(() => clear(IDS.timer))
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
