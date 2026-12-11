import { workingSets, type CustomExercise, type ExerciseRef, type WorkoutSet } from '../types'
import { MUSCLE_GROUPS, REGION_GROUP, type BodyRegion, type MuscleGroup } from './bodyRegions'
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
    const n = workingSets(e.sets).length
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

/** Weekly sets per muscle where each shade starts; ~10–20/week is the common hypertrophy range. */
export const HEAT_STEPS = [1, 5, 10, 15, 20] as const
export const HEAT_LEVELS = HEAT_STEPS.length

/**
 * Body-map shade per trained muscle, 1..HEAT_LEVELS, from its sets per week over the period, so a light
 * week looks light. Periods under a week aren't scaled up. Untrained muscles are absent.
 */
export const heatLevels = (shares: readonly MuscleShare[], weeks: number): ReadonlyMap<BodyRegion, number> => {
  const span = Math.max(1, weeks)
  return new Map(
    shares
      .filter((s) => s.sets > 0)
      .map((s) => [s.region, Math.max(1, HEAT_STEPS.filter((step) => s.sets / span >= step).length)]),
  )
}

export type GroupSets = { readonly group: MuscleGroup; readonly sets: number }

/** Every muscle group in fixed order with its (weighted) set count; 0 = not trained. */
export const groupSets = (shares: readonly MuscleShare[]): GroupSets[] =>
  MUSCLE_GROUPS.map((group) => ({
    group,
    sets: shares.filter((s) => REGION_GROUP[s.region] === group).reduce((a, s) => a + s.sets, 0),
  }))
