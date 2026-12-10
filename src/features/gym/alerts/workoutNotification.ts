import { registerPlugin, type PluginListenerHandle } from '@capacitor/core'
import { nativeAlerts } from './notifications'
import type { NoticeActionId, WorkoutNotice } from './workoutNotice'

// App-local native plugin: android/app/src/main/java/com/nmtan/gym/WorkoutNotificationPlugin.java
type WorkoutNotificationPlugin = {
  update(notice: WorkoutNotice): Promise<void>
  clear(): Promise<void>
  addListener(event: 'action', listener: (e: { readonly id: NoticeActionId }) => void): Promise<PluginListenerHandle>
}

const plugin = registerPlugin<WorkoutNotificationPlugin>('WorkoutNotification')

const report = (err: unknown) => console.error('[workout notification]', err)

/** Shows or replaces the ongoing notification. No-op on the web. */
export const showWorkoutNotification = (notice: WorkoutNotice): void => {
  if (nativeAlerts) plugin.update(notice).catch(report)
}

export const clearWorkoutNotification = (): void => {
  if (nativeAlerts) plugin.clear().catch(report)
}

/** A notification button was tapped. Returns the unsubscribe. */
export const onNoticeAction = (listener: (id: NoticeActionId) => void): (() => void) => {
  if (!nativeAlerts) return () => {}
  const handle = plugin.addListener('action', (e) => listener(e.id))
  return () => {
    void handle.then((h) => h.remove())
  }
}
