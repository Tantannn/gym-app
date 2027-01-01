import { Capacitor, registerPlugin } from '@capacitor/core'
import { useEffect } from 'react'

// App-local native plugin: android/app/src/main/java/com/nmtan/gym/KeepAwakePlugin.java
const plugin = registerPlugin<{ set(options: { readonly on: boolean }): Promise<void> }>('KeepAwake')

const report = (err: unknown) => console.warn('[keep awake]', err)

const holdNative = () => {
  plugin.set({ on: true }).catch(report)
  return () => void plugin.set({ on: false }).catch(report)
}

/** The browser drops the lock whenever the page is hidden, so it is asked for again on return. */
const holdWeb = () => {
  if (!('wakeLock' in navigator)) return () => {}
  let released = false
  let lock: WakeLockSentinel | null = null
  const acquire = async () => {
    if (document.visibilityState !== 'visible') return
    const next = await navigator.wakeLock.request('screen')
    if (released) await next.release()
    else lock = next
  }
  const sync = () => void acquire().catch(report)
  sync()
  document.addEventListener('visibilitychange', sync)
  return () => {
    released = true
    document.removeEventListener('visibilitychange', sync)
    void lock?.release().catch(report)
  }
}

/** Keeps the screen on while `active` and the app is in front. */
export const useKeepAwake = (active: boolean): void => {
  useEffect(() => {
    if (!active) return
    return Capacitor.isNativePlatform() ? holdNative() : holdWeb()
  }, [active])
}
