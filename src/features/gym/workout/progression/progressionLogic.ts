import { MAX_WEIGHT_KG, isWarmup, type WorkoutSet } from '../../types'
import { unitToKg, type WeightUnit } from '../../weight/weightLogic'
import { previousSet } from '../sessionLogic'

/** Smallest jump most gyms can load: a pair of 1.25 kg plates, or 2.5 lb plates. */
export const STEP: Record<WeightUnit, number> = { kg: 2.5, lb: 5 }
/** "Too easy": every set at last time's top weight ended with at least this many reps left. */
export const EASY_RIR = 2

const EPS = 1e-6

type Weighted = WorkoutSet & { readonly weightKg: number }
const isLoaded = (s: WorkoutSet): s is Weighted => s.isDone && !isWarmup(s) && s.kind !== 'drop' && s.weightKg !== null

/**
 * Judged on the sets at last time's heaviest weight only: straight sets all count, a top set + back-offs
 * counts just the top set (easy back-offs say nothing). Only "too easy" earns a step up; RIR 0 means
 * different things for strength and hypertrophy, so a low RIR suggests nothing rather than guessing.
 */
export const wasTooEasy = (lastSets: readonly WorkoutSet[] | null): boolean => {
  const loaded = (lastSets ?? []).filter(isLoaded)
  if (loaded.length === 0) return false
  const top = Math.max(...loaded.map((s) => s.weightKg))
  return loaded.filter((s) => s.weightKg >= top - EPS).every((s) => s.rir !== null && s.rir >= EASY_RIR)
}

export type WeightBump = { readonly setId: string; readonly weightKg: number }

/** New weight per unticked working set: last time's matching set plus one step. Empty = nothing to suggest. */
export const suggestBumps = (
  lastSets: readonly WorkoutSet[] | null,
  sets: readonly WorkoutSet[],
  unit: WeightUnit,
): WeightBump[] => {
  if (!wasTooEasy(lastSets)) return []
  const stepKg = unitToKg(STEP[unit], unit)
  return sets.flatMap((s, i) => {
    if (s.isDone || isWarmup(s)) return []
    const prev = previousSet(lastSets, sets, i)?.weightKg
    if (prev === null || prev === undefined) return []
    const weightKg = Math.min(MAX_WEIGHT_KG, prev + stepKg)
    return s.weightKg !== null && s.weightKg >= weightKg - EPS ? [] : [{ setId: s.id, weightKg }]
  })
}
