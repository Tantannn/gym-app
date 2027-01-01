import { useSyncExternalStore } from 'react'
import { holidayOn, type Holiday } from './holidayLogic'

// Device-local, like light/dark. Only the on/off choice is saved; which holiday it is comes from the date.
const KEY = 'holidayThemes'

const readEnabled = (): boolean => {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

let enabled = readEnabled()
/** Picked in settings to try it out. Never saved: a restart goes back to the date. */
let preview: Holiday | null = null
let active: Holiday | null = null
const listeners = new Set<() => void>()

/** Recomputes today's holiday and puts it on <html>, where index.css swaps the accent colour. */
const refresh = () => {
  active = preview ?? (enabled ? holidayOn(new Date()) : null)
  if (active) document.documentElement.dataset.holiday = active
  else delete document.documentElement.dataset.holiday
  listeners.forEach((l) => l())
}

refresh()
// The app can stay open in the background for days: check the date again when it comes back.
document.addEventListener('visibilitychange', refresh)

export const setHolidayThemes = (on: boolean): void => {
  enabled = on
  preview = null
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* non-critical */
  }
  refresh()
}

export const previewHoliday = (holiday: Holiday | null): void => {
  preview = holiday
  refresh()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useHolidayThemesOn = (): boolean => useSyncExternalStore(subscribe, () => enabled)
export const useHolidayPreview = (): Holiday | null => useSyncExternalStore(subscribe, () => preview)
/** The holiday to show: the previewed one, else today's; null when there is none or themes are off. */
export const useHoliday = (): Holiday | null => useSyncExternalStore(subscribe, () => active)
