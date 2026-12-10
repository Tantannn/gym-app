import type { CustomExercise, ExerciseRef, WorkoutSet } from '../types'
import type { BodyRegion } from './bodyRegions'
import { resolveExerciseMedia, type ExerciseMedia } from './exerciseMedia'

type ExerciseWithSets = ExerciseRef & { readonly sets: readonly WorkoutSet[] }

/** Every muscle a group of exercises works, as one body-map input: primary wins over secondary. */
export const combinedMedia = (exercises: readonly ExerciseRef[], customs: readonly CustomExercise[]): ExerciseMedia => {
  const primary = new Set<BodyRegion>()
  const secondary = new Set<BodyRegion>()
  for (const e of exercises) {
    const m = resolveExerciseMedia(e, customs)
    m.primary.forEach((r) => primary.add(r))
    m.secondary.forEach((r) => secondary.add(r))
  }
  return { photo: null, primary: [...primary], secondary: [...secondary].filter((r) => !primary.has(r)) }
}

export type MuscleShare = { readonly region: BodyRegion; readonly sets: number; readonly share: number }

const SECONDARY_WEIGHT = 0.5

/**
 * Where the work went: each set counts 1 for its exercise's primary muscles and ½ for secondary ones.
 * Shares sum to 1; largest first.
 */
export const muscleDistribution = (exercises: readonly ExerciseWithSets[], customs: readonly CustomExercise[]): MuscleShare[] => {
  const sets = new Map<BodyRegion, number>()
  const add = (r: BodyRegion, n: number) => sets.set(r, (sets.get(r) ?? 0) + n)
  for (const e of exercises) {
    const n = e.sets.length
    if (n === 0) continue
    const m = resolveExerciseMedia(e, customs)
    m.primary.forEach((r) => add(r, n))
    m.secondary.forEach((r) => add(r, n * SECONDARY_WEIGHT))
  }
  const total = [...sets.values()].reduce((a, b) => a + b, 0)
  return [...sets]
    .map(([region, n]) => ({ region, sets: n, share: total ? n / total : 0 }))
    .sort((a, b) => b.share - a.share)
}
