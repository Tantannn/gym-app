import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { DEFAULT_BAR_KG, perSideAfterAdding, type WeightPrefs } from './weightLogic'

// Device-local preference (like theme), shared by the gym header and every set row.
const KEY = 'gymWeightPrefs'

const prefsSchema = z.object({
  unit: z.enum(['kg', 'lb']).catch('kg'),
  barKg: z.number().min(0).max(100).catch(DEFAULT_BAR_KG),
  perSide: z.record(z.string(), z.boolean()).catch({}),
  perSideForNew: z.boolean().catch(false),
  // Added later: default so older saved prefs still parse.
  barKgByExercise: z.record(z.string(), z.number().min(0).max(100)).catch({}),
  platesOff: z.object({ kg: z.array(z.number()), lb: z.array(z.number()) }).catch({ kg: [], lb: [] }),
})

const DEFAULTS: WeightPrefs = {
  unit: 'kg',
  barKg: DEFAULT_BAR_KG,
  perSide: {},
  perSideForNew: false,
  barKgByExercise: {},
  platesOff: { kg: [], lb: [] },
}

const load = (): WeightPrefs => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? prefsSchema.parse(JSON.parse(raw)) : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

let current = load()
const listeners = new Set<() => void>()

export const setWeightPrefs = (patch: Partial<WeightPrefs>): void => {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    /* non-critical */
  }
  listeners.forEach((l) => l())
}

/** Also remembered as the choice for exercises added later. */
export const togglePerSide = (exerciseId: string, isPerSide: boolean): void =>
  setWeightPrefs({ perSide: { ...current.perSide, [exerciseId]: !isPerSide }, perSideForNew: !isPerSide })

/** One exercise's bar; null = follow the default again. */
export const setExerciseBar = (exerciseId: string, barKg: number | null): void => {
  const rest = Object.fromEntries(Object.entries(current.barKgByExercise).filter(([id]) => id !== exerciseId))
  setWeightPrefs({ barKgByExercise: barKg === null ? rest : { ...rest, [exerciseId]: barKg } })
}

/** Call when exercises are added to a workout or day. */
export const applyPerSideToNew = (exerciseIds: readonly string[]): void => {
  const perSide = perSideAfterAdding(current, exerciseIds)
  if (perSide) setWeightPrefs({ perSide })
}

/** Switch one plate denomination on/off for the current unit. */
export const togglePlate = (plate: number): void => {
  const off = current.platesOff[current.unit]
  const next = off.includes(plate) ? off.filter((p) => p !== plate) : [...off, plate]
  setWeightPrefs({ platesOff: { ...current.platesOff, [current.unit]: next } })
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useWeightPrefs = (): WeightPrefs => useSyncExternalStore(subscribe, () => current)
