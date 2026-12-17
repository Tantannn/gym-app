import { useSyncExternalStore } from 'react'
import { z } from 'zod'

// Device-local, like weight prefs: which exercises ask for reps in reserve after each tick.
const KEY = 'gymRirExercises'

const load = (): readonly string[] => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? z.array(z.string()).parse(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

let current = load()
const listeners = new Set<() => void>()

export const toggleRir = (exerciseId: string): void => {
  current = current.includes(exerciseId) ? current.filter((id) => id !== exerciseId) : [...current, exerciseId]
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    /* non-critical */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useRirExercises = (): readonly string[] => useSyncExternalStore(subscribe, () => current)
