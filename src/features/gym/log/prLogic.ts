import { matchesExercise, normalizeExerciseName } from '../exercise/exerciseLogic'
import { isWarmup, workingSets, type ExerciseRef, type Workout, type WorkoutSet } from '../types'
import { estimate1rm, type MetricKind } from './progressLogic'
import { trackFor, type Track } from './trackLogic'

/** What a "record" means depends on what the exercise tracks. Label: `progress.pr.<track>`. */
export const PR_INFO = {
  weightReps: { kind: 'weight' },
  reps: { kind: 'count' },
  duration: { kind: 'time' },
  distanceDuration: { kind: 'distance' },
} as const satisfies Record<Track, { kind: MetricKind }>

/** The one number a set is ranked by for its track (0 = nothing logged). */
export const setScore = (s: WorkoutSet, track: Track): number => {
  switch (track) {
    case 'weightReps':
      return s.weightKg && s.reps ? estimate1rm(s.weightKg, s.reps) : 0
    case 'reps':
      return s.reps ?? 0
    case 'duration':
      return s.durationSec ?? 0
    case 'distanceDuration':
      return s.distanceM ?? 0
  }
}

/** Working sets of this exercise across `workouts`, in the order given. */
const setsOfExercise = (workouts: readonly Workout[], ref: ExerciseRef): WorkoutSet[] =>
  workouts.flatMap((w) => w.exercises.filter((e) => matchesExercise(e, ref)).flatMap((e) => workingSets(e.sets)))

/** Best score for this exercise across finished workouts; null when never logged. */
export const bestScore = (workouts: readonly Workout[], ref: ExerciseRef): number | null => {
  const track = trackFor(ref.exerciseId)
  const best = setsOfExercise(workouts, ref).reduce((top, s) => Math.max(top, setScore(s, track)), 0)
  return best > 0 ? best : null
}

export type PrSet = { readonly setId: string; readonly value: number }

/**
 * The one ticked set that beats the previous best (highest score, first on ties).
 * No history means no PR: the first-ever session would otherwise flag every exercise.
 */
export const findPrSet = (sets: readonly WorkoutSet[], previousBest: number | null, track: Track): PrSet | null => {
  if (previousBest === null) return null
  let top: PrSet | null = null
  for (const s of sets) {
    if (!s.isDone || isWarmup(s)) continue
    const value = setScore(s, track)
    if (value > previousBest && (!top || value > top.value)) top = { setId: s.id, value }
  }
  return top
}

/** PR set of this exercise against `history` (pass only workouts that came before). */
export const prSetFor = (history: readonly Workout[], exercise: ExerciseRef & { readonly sets: readonly WorkoutSet[] }) =>
  findPrSet(exercise.sets, bestScore(history, exercise), trackFor(exercise.exerciseId))

/** Sets in `workout` that were records on that day: they beat every earlier workout. */
export const prSetIdsIn = (workouts: readonly Workout[], workout: Workout): ReadonlySet<string> => {
  const earlier = workouts.filter((w) => w.startedAt < workout.startedAt)
  const ids = new Set<string>()
  for (const e of workout.exercises) {
    const pr = prSetFor(earlier, e)
    if (pr) ids.add(pr.setId)
  }
  return ids
}

export type PrEvent = {
  readonly exercise: ExerciseRef
  readonly track: Track
  readonly setId: string
  readonly previous: number
  readonly value: number
  readonly startedAt: string
}

type Bests = Readonly<Record<Track, number>>
const NO_BESTS: Bests = { weightReps: 0, reps: 0, duration: 0, distanceDuration: 0 }

const raised = (b: Bests, s: WorkoutSet): Bests => ({
  weightReps: Math.max(b.weightReps, setScore(s, 'weightReps')),
  reps: Math.max(b.reps, setScore(s, 'reps')),
  duration: Math.max(b.duration, setScore(s, 'duration')),
  distanceDuration: Math.max(b.distanceDuration, setScore(s, 'distanceDuration')),
})

/**
 * Every PR in history, oldest first: same rules as prSetIdsIn, but one pass with running bests instead of
 * rescanning all earlier workouts per workout. Keys mirror matchesExercise (id, else name).
 */
export const prEvents = (workouts: readonly Workout[]): PrEvent[] => {
  const bests = new Map<string, Bests>()
  const bestOf = (key: string, track: Track) => bests.get(key)?.[track] ?? 0
  const events: PrEvent[] = []
  for (const w of [...workouts].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
    for (const e of w.exercises) {
      const track = trackFor(e.exerciseId)
      const name = normalizeExerciseName(e.name)
      const previous = e.exerciseId
        ? Math.max(bestOf(`id:${e.exerciseId}`, track), bestOf(`noId:${name}`, track))
        : bestOf(`name:${name}`, track)
      const pr = findPrSet(e.sets, previous > 0 ? previous : null, track)
      if (pr) events.push({ exercise: e, track, setId: pr.setId, previous, value: pr.value, startedAt: w.startedAt })
    }
    // After the whole workout: a PR only has to beat earlier workouts.
    for (const e of w.exercises) {
      const name = normalizeExerciseName(e.name)
      for (const key of [`name:${name}`, e.exerciseId ? `id:${e.exerciseId}` : `noId:${name}`])
        bests.set(key, workingSets(e.sets).reduce(raised, bests.get(key) ?? NO_BESTS))
    }
  }
  return events
}

/** The set holding the all-time record: the earliest one to reach the best (a later tie didn't beat it). */
export const recordSetId = (workouts: readonly Workout[], ref: ExerciseRef): string | null => {
  const best = bestScore(workouts, ref)
  if (best === null) return null
  const track = trackFor(ref.exerciseId)
  const oldestFirst = [...workouts].sort((a, b) => a.startedAt.localeCompare(b.startedAt))
  return setsOfExercise(oldestFirst, ref).find((s) => setScore(s, track) === best)?.id ?? null
}
