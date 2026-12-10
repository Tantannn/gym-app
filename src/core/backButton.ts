import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useEffect, useEffectEvent } from 'react'

// The only owner of Android's back button. Open layers (sheet, picker, workout, day editor) push a
// handler; back runs the newest one, so it closes what is on top. Nothing open: browser-style history
// back (previous tab or page), and at the start of history the app goes to the background (state kept).
type Entry = { readonly run: () => void }
const stack: Entry[] = []

/**
 * Back closes this layer while `enabled`. Order = mount order: a layer opened later wins.
 * The handler may change every render; it is not re-registered (that would reorder the stack).
 */
export const useBackHandler = (onBack: () => void, enabled = true): void => {
  const run = useEffectEvent(onBack)
  useEffect(() => {
    if (!enabled) return
    const entry: Entry = { run: () => run() }
    stack.push(entry)
    return () => {
      const i = stack.lastIndexOf(entry)
      if (i >= 0) stack.splice(i, 1)
    }
  }, [enabled])
}

/** Call once at startup. Registering a listener turns off Capacitor's default (close the app). */
export const initBackButton = (): void => {
  if (!Capacitor.isNativePlatform()) return
  void App.addListener('backButton', ({ canGoBack }) => {
    const top = stack.at(-1)
    if (top) return top.run()
    if (canGoBack) return window.history.back()
    void App.minimizeApp()
  })
}
