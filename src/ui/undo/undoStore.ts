import { useSyncExternalStore } from 'react'

export type UndoRequest = { readonly key: number; readonly message: string; readonly onUndo: () => void }

let current: UndoRequest | null = null
let nextKey = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Shows "message · Undo" for a few seconds; a newer one replaces it. onUndo must read the latest state. */
export const showUndo = (message: string, onUndo: () => void): void => {
  current = { key: ++nextKey, message, onUndo }
  emit()
}

/** With a key, only dismisses that request (a timer must not close a newer one). */
export const dismissUndo = (key?: number): void => {
  if (!current || (key !== undefined && current.key !== key)) return
  current = null
  emit()
}

/** Called by UndoHost. */
export const runUndo = (): void => {
  const request = current
  dismissUndo()
  request?.onUndo()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const useUndoRequest = (): UndoRequest | null => useSyncExternalStore(subscribe, () => current)
