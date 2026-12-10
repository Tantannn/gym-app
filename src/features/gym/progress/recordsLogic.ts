import { matchesExercise } from '../exercises/exerciseLogic'
import type { ExerciseRef, Workout, WorkoutSet } from '../types'
import { exerciseSeries, METRIC_INFO, type ExerciseMetric, type MetricKind } from './progressLogic'
import type { Track } from './trackLogic'

/** One workout's sets of this exercise (several entries of it in one workout are merged). */
export type ExerciseSession = {
  readonly workoutId: string
  readonly workoutName: string
  readonly startedAt: string
  readonly sets: readonly WorkoutSet[]
}

/** Workouts that logged this exercise, in the order given (callers pass newest-first). */
export const exerciseHistory = (workouts: readonly Workout[], ref: ExerciseRef): ExerciseSession[] =>
  workouts.flatMap((w) => {
    const sets = w.exercises.filter((e) => matchesExercise(e, ref)).flatMap((e) => e.sets)
    return sets.length ? [{ workoutId: w.id, workoutName: w.name, startedAt: w.startedAt, sets }] : []
  })

/** Which records make sense depends on what the exercise tracks. */
const RECORDS_FOR = {
  weightReps: [
    { metric: 'topKg', label: 'Heaviest weight' },
    { metric: 'e1rmKg', label: 'Best est. 1RM' },
    { metric: 'setVolumeKg', label: 'Best set volume' },
    { metric: 'volumeKg', label: 'Best session volume' },
    { metric: 'maxReps', label: 'Most reps' },
  ],
  reps: [
    { metric: 'maxReps', label: 'Most reps (set)' },
    { metric: 'totalReps', label: 'Most reps (session)' },
  ],
  duration: [
    { metric: 'longestSec', label: 'Longest set' },
    { metric: 'totalSec', label: 'Longest session' },
  ],
  distanceDuration: [
    { metric: 'distanceM', label: 'Longest distance' },
    { metric: 'totalSec', label: 'Longest session' },
  ],
} as const satisfies Record<Track, readonly { metric: ExerciseMetric; label: string }[]>

export type PersonalRecord = {
  readonly label: string
  readonly kind: MetricKind
  readonly value: number
  /** When it was first reached (epoch ms). */
  readonly time: number
}

/** All-time bests; records never reached (value 0) are left out. */
export const personalRecords = (workouts: readonly Workout[], ref: ExerciseRef, track: Track): PersonalRecord[] =>
  RECORDS_FOR[track].flatMap(({ metric, label }) => {
    const best = exerciseSeries(workouts, ref, metric).reduce<{ time: number; value: number } | null>(
      (top, p) => (!top || p.value > top.value ? p : top),
      null,
    )
    return best ? [{ label, kind: METRIC_INFO[metric].kind, value: best.value, time: best.time }] : []
  })
