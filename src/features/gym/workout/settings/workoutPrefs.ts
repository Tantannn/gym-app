import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { DEFAULT_REST_SEC, MAX_REST_SEC } from '../../types'

// Device-local, like the alert and weight prefs.
const KEY = 'gymWorkoutPrefs'

export type WorkoutPrefs = {
  /** Rest of exercises added from now on; each one can still be changed on its card. */
  readonly defaultRestSec: number
  readonly keepAwake: boolean
  readonly plateCalculator: boolean
  /** The banner when a ticked set is a record; the medal on the set stays either way. */
  readonly prAlert: boolean
}

const DEFAULTS: WorkoutPrefs = { defaultRestSec: DEFAULT_REST_SEC, keepAwake: false, plateCalculator: true, prAlert: true }

const prefsSchema = z.object({
  defaultRestSec: z.number().int().min(0).max(MAX_REST_SEC).catch(DEFAULTS.defaultRestSec),
  keepAwake: z.boolean().catch(DEFAULTS.keepAwake),
  plateCalculator: z.boolean().catch(DEFAULTS.plateCalculator),
  prAlert: z.boolean().catch(DEFAULTS.prAlert),
})

const load = (): WorkoutPrefs => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? prefsSchema.parse(JSON.parse(raw)) : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

let current = load()
const listeners = new Set<() => void>()

export const setWorkoutPrefs = (patch: Partial<WorkoutPrefs>): void => {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    /* non-critical */
  }
  listeners.forEach((l) => l())
}

/** Non-reactive read, for event handlers. */
export const getWorkoutPrefs = (): WorkoutPrefs => current

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useWorkoutPrefs = (): WorkoutPrefs => useSyncExternalStore(subscribe, () => current)
