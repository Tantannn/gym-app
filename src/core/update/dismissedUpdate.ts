import { useSyncExternalStore } from 'react'

// Device-local: "don't remind me about this version". A newer release shows the banner again.
const KEY = 'dismissedUpdateVersion'

const load = (): string | null => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

let current = load()
const listeners = new Set<() => void>()

export const dismissUpdate = (version: string): void => {
  current = version
  try {
    localStorage.setItem(KEY, version)
  } catch {
    /* non-critical */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useDismissedUpdate = (): string | null => useSyncExternalStore(subscribe, () => current)
