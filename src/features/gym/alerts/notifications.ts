import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { REMINDER_CHANNEL, REST_CHANNELS, restChannelFor, type AlertPrefs } from './alertLogic'

// Android system notifications: they fire with the screen off or the app closed.
// On the web (dev server) every call is a no-op; RestBar vibrates in-page instead.
export const nativeAlerts = Capacitor.isNativePlatform()

const IDS = { rest: 1001, finishReminder: 1002 } as const
/** In res/raw: the "vibrate only" channel needs a sound that is silent (no sound = Android's default beep). */
const SILENT_SOUND = 'silence.wav'
const HIGH = 4 // heads-up banner

// Calls run one after another, so a quick Skip after +15s can't be overtaken by the older schedule.
let queue: Promise<void> = Promise.resolve()
const enqueue = (job: () => Promise<void>): void => {
  queue = queue.then(job).catch((err: unknown) => console.error('[alerts]', err))
}

let channels: Promise<void> | null = null
const ensureChannels = (): Promise<void> => {
  channels ??= Promise.all(
    [...Object.values(REST_CHANNELS), REMINDER_CHANNEL].map((c) =>
      LocalNotifications.createChannel({
        id: c.id,
        name: c.name,
        importance: HIGH,
        visibility: 1,
        vibration: c.vibration,
        ...(c.silent ? { sound: SILENT_SOUND } : {}),
      }),
    ),
  ).then(() => undefined)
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

/** Asks for the Android 13+ notification permission once; later calls return the stored answer. */
export const ensureNotificationPermission = async (): Promise<boolean> => {
  if (!nativeAlerts) return false
  const { display } = await LocalNotifications.checkPermissions()
  if (display === 'granted') return true
  if (display === 'denied') return false
  return (await LocalNotifications.requestPermissions()).display === 'granted'
}

type RestAlert = { readonly exerciseName: string; readonly endsAt: number }

/** Replaces any pending rest alert. Exact alarm: on time even in Doze (USE_EXACT_ALARM in the manifest). */
export const scheduleRestEnd = (rest: RestAlert, prefs: AlertPrefs): void => {
  if (!nativeAlerts) return
  const channel = restChannelFor(prefs)
  enqueue(async () => {
    await clear(IDS.rest)
    if (!channel || rest.endsAt <= Date.now()) return
    await scheduleOne({
      id: IDS.rest,
      title: 'Rest over',
      body: `Time for your next set: ${rest.exerciseName}`,
      channelId: REST_CHANNELS[channel].id,
      schedule: { at: new Date(rest.endsAt), allowWhileIdle: true },
      autoCancel: true,
    })
  })
}

/** Rest skipped or closed: drop the pending alert and the banner if it already fired. */
export const clearRestEnd = (): void => {
  if (nativeAlerts) enqueue(() => clear(IDS.rest))
}

/** null cancels. Inexact on purpose: a few minutes late is fine for "still training?". */
export const scheduleFinishReminder = (at: number | null): void => {
  if (!nativeAlerts) return
  enqueue(async () => {
    await clear(IDS.finishReminder)
    if (at === null) return
    await scheduleOne({
      id: IDS.finishReminder,
      title: 'Still training?',
      body: 'Your workout is still running. Finish it so it goes to your history.',
      channelId: REMINDER_CHANNEL.id,
      schedule: { at: new Date(at), allowWhileIdle: true },
      isExactNotification: false,
      autoCancel: true,
    })
  })
}
